import assert from 'node:assert/strict';
import {readFile, readdir, writeFile, mkdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {repo, auditDir, sha256, loadJSON, snapshotSources, legacyInventory, locateDefinitions, assignSlices, blankResult} from './effect-audit-model.mjs';

// Enforces exactly the JSON Schema vocabulary used in result.schema.json.
export function validateSchema(value, schema, where = 'result') {
  const fail = reason => {throw Error(`${where}: ${reason}`);};
  if (schema.anyOf) {
    if (!schema.anyOf.some(s => {try {validateSchema(value,s,where); return true;} catch {return false;}})) fail('no anyOf branch matched');
    return;
  }
  if (schema.const !== undefined && value !== schema.const) fail('invalid constant');
  if (schema.enum && !schema.enum.includes(value)) fail('invalid enum');
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value;
  if (schema.type) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!allowed.includes(type) && !(type === 'number' && Number.isSafeInteger(value) && allowed.includes('integer'))) fail(`expected ${allowed.join('/')}`);
  }
  if (type === 'string') {
    if (schema.minLength && value.trim().length < schema.minLength) fail('empty string');
    if (schema.pattern && !new RegExp(schema.pattern).test(value)) fail('invalid pattern');
  }
  if (type === 'number' && schema.minimum !== undefined && value < schema.minimum) fail('below minimum');
  if (type === 'array') {
    if (schema.minItems && value.length < schema.minItems) fail('too few items');
    if (schema.uniqueItems && new Set(value.map(v => JSON.stringify(v))).size !== value.length) fail('duplicate items');
    for (const [i,v] of value.entries()) validateSchema(v,schema.items,`${where}[${i}]`);
  }
  if (type === 'object') {
    for (const key of schema.required ?? []) if (!Object.hasOwn(value,key)) fail(`missing ${key}`);
    for (const [key,v] of Object.entries(value)) {
      if (!Object.hasOwn(schema.properties,key)) {if (schema.additionalProperties === false) fail(`unknown field ${key}`);}
      else validateSchema(v,schema.properties[key],`${where}.${key}`);
    }
  }
}
export function validateManifest(manifest, currentRows, currentSources) {
  assert.equal(manifest.version,'legacy-effects-v1','Unknown manifest version');
  assert.equal(manifest.schemaVersion,1);
  assert.match(manifest.sourceRevision,/^[0-9a-f]{40}$/);
  assert.deepEqual(manifest.sourceFiles,currentSources,'Stale source snapshot: do not rewrite the manifest; coordinate a new version');
  assert.equal(manifest.registrySHA256,currentSources['legacy/jizura/tests/baseline/v1/registry.json']);
  assert.deepEqual(manifest.effects,currentRows,'Missing/duplicate/unknown effect, metadata, annotation, or definition-location drift');
  assert.deepEqual(manifest.slices,assignSlices(currentRows),'Slice membership/output drift');
  const keys = manifest.slices.flatMap(slice => slice.keys);
  assert.equal(keys.length,862);
  assert.equal(new Set(keys).size,862,'Duplicate assignment');
  assert.equal(manifest.effects.filter(row => row.implementation.state === 'ported').length,12);
}
export function validateResult(result, context, {sliceId = result.sliceId, requireComplete = false} = {}) {
  const {manifest, manifestHash, schema, sourceTexts} = context;
  validateSchema(result,schema);
  const slice = manifest.slices.find(s => s.id === sliceId);
  assert.ok(slice,`Unknown slice: ${sliceId}`);
  assert.equal(result.sliceId,sliceId,'Wrong slice');
  assert.equal(result.manifestVersion,manifest.version,'Stale manifest version');
  assert.equal(result.manifestHash,manifestHash,'Stale manifest hash');
  assert.equal(result.sourceRevision,manifest.sourceRevision,'Stale result revision');
  assert.deepEqual(result.entries.map(entry => entry.key),slice.keys,'Missing/duplicate/unknown/out-of-order target ID');
  for (const row of result.entries) {
    const expected = manifest.effects.find(e => e.key === row.key), prefix = row.key;
    assert.deepEqual(row.implementation,expected.implementation,`${prefix}: implementation history changed`);
    for (const key of row.consolidationTargets) assert.ok(manifest.effects.some(e => e.key === key) && key !== row.key,`${prefix}: unknown/self consolidation target ${key}`);
    for (const ref of row.sources) {
      assert.ok(Object.hasOwn(manifest.sourceFiles,ref.file),`${prefix}: unknown source ${ref.file}`);
      const lines = sourceTexts[ref.file]?.split('\n');
      assert.ok(lines && ref.line <= ref.endLine && ref.endLine <= lines.length,`${prefix}: invalid source range`);
      assert.ok(lines.slice(ref.line-1,ref.endLine).join('\n').includes(ref.symbol),`${prefix}: source symbol missing from range`);
    }
    if (row.progress === 'uninvestigated') {
      assert.equal(row.classification,null,`${prefix}: uninvestigated has a classification`);
      assert.equal(row.confidence,'uninvestigated');
      assert.equal(row.remotion,null); assert.equal(row.reconsiderWhen,null);
      assert.ok(!requireComplete,`${prefix}: still uninvestigated`);
      continue;
    }
    assert.notEqual(row.confidence,'uninvestigated',`${prefix}: confidence required`);
    assert.ok(row.reason.trim() && row.nextActions.length && row.sources.length,`${prefix}: reason, sources and next actions required`);
    // A definition ref must point at this entry, not just some other same-group source.
    assert.ok(row.sources.some(ref => ref.role === 'definition' && ref.file === expected.source.file && ref.line <= expected.source.line && ref.endLine >= expected.source.endLine),`${prefix}: assigned definition citation required`);
    if (row.progress === 'insufficient') {
      assert.equal(row.classification,null,`${prefix}: insufficient must not be forced into A-D`);
      assert.ok(row.uncertainties.length,`${prefix}: missing information required`);
      assert.equal(row.remotion,null); assert.equal(row.reconsiderWhen,null);
      continue;
    }
    assert.ok(['A','B','C','D'].includes(row.classification),`${prefix}: assessed requires A-D`);
    assert.ok(row.mainExpression.trim() && row.comparisonFocus.length,`${prefix}: expression and comparison focus required`);
    for (const role of ['caller','capability']) assert.ok(row.sources.some(ref => ref.role === role),`${prefix}: ${role} evidence required`);
    assert.ok(row.sources.some(ref => ['callback','builtin-dispatcher'].includes(ref.role)),`${prefix}: callback/dispatcher evidence required`);
    if (row.classification === 'A') assert.equal(row.missingCapabilities.length,0,`${prefix}: A cannot require shared extensions`);
    if (row.classification === 'B') assert.ok(row.missingCapabilities.length && row.dependencies.length,`${prefix}: B requires specific missing capabilities and dependencies`);
    if (row.classification === 'C') assert.ok(row.remotion,`${prefix}: C requires an extension/standard method, reason and connection conditions`);
    else assert.equal(row.remotion,null,`${prefix}: candidate method belongs to C; use alternatives for other classes`);
    if (row.classification === 'D') assert.ok(row.reconsiderWhen,`${prefix}: D requires reconsideration condition`);
    else assert.equal(row.reconsiderWhen,null);
  }
  return {sliceId, entries:result.entries.length, progress:count(result.entries,'progress'), classifications:count(result.entries,'classification')};
}
function count(rows, field) {
  return Object.fromEntries([...new Set(rows.map(row => row[field] ?? 'undecided'))].map(value => [value,rows.filter(row => (row[field] ?? 'undecided') === value).length]));
}
export async function loadContext() {
  const bytes = await readFile(path.join(repo,auditDir,'manifest.json'));
  const manifestHash = sha256(bytes);
  assert.equal(manifestHash,(await readFile(path.join(repo,auditDir,'manifest.sha256'),'utf8')).trim(),'Manifest hash changed');
  const manifest = JSON.parse(bytes);
  // Source content is pinned, HEAD need only contain the original revision.
  execFileSync('git',['merge-base','--is-ancestor',manifest.sourceRevision,'HEAD'],{cwd:repo,stdio:'pipe'});
  const currentSources = await snapshotSources();
  validateManifest(manifest,await locateDefinitions(await legacyInventory()),currentSources);
  const schema = await loadJSON(`${auditDir}/result.schema.json`);
  const sourceTexts = Object.fromEntries(await Promise.all(Object.keys(manifest.sourceFiles).map(async file => [file,await readFile(path.join(repo,file),'utf8')])));
  return {manifest,manifestHash,schema,sourceTexts};
}
async function main() {
  const opts = {};
  for (const arg of process.argv.slice(2)) {
    const match = arg.match(/^--(slice|result|init|output)=(.+)$/);
    if (match) {assert.ok(!Object.hasOwn(opts,match[1]),`Repeated ${match[1]}`); opts[match[1]]=match[2];}
    else {assert.equal(arg,'--require-complete',`Unknown argument: ${arg}`); assert.ok(!opts.complete,'Repeated require-complete'); opts.complete=true;}
  }
  assert.ok(!opts.output || opts.init,'--output requires --init');
  assert.ok(!opts.result || opts.slice,'--result requires --slice');
  assert.ok(!opts.init || opts.output && !opts.result && !opts.slice && !opts.complete,'--init requires --output and cannot combine with validation selectors');
  const context = await loadContext(), {manifest,manifestHash} = context;
  if (opts.init) {
    const slice = manifest.slices.find(s => s.id === opts.init); assert.ok(slice,`Unknown slice: ${opts.init}`);
    const result = blankResult(manifest,manifestHash,slice);
    validateResult(result,context);
    const out = path.resolve(repo,opts.output);
    assert.ok(out === path.join(repo,slice.result) || out.startsWith(path.join(repo,'artifacts/remotion')+path.sep),'Draft output must be the assigned result path or under artifacts/remotion/');
    await mkdir(path.dirname(out),{recursive:true});
    await writeFile(out,JSON.stringify(result,null,2)+'\n',{flag:'wx'});
    console.log(JSON.stringify({draft:opts.output,slice:slice.id,entries:result.entries.length,progress:'uninvestigated'}));
    return;
  }
  if (opts.slice) assert.ok(manifest.slices.some(s => s.id === opts.slice),`Unknown slice: ${opts.slice}`);
  const knownFiles = new Set(manifest.slices.flatMap(s=>[path.basename(s.result),path.basename(s.summary)]));
  const files = await readdir(path.join(repo,auditDir,'results')).catch(error => {if (error.code === 'ENOENT') return []; throw error;});
  for (const file of files) assert.ok(file === 'README.md' || knownFiles.has(file),`Unknown result file: ${file}`);
  const summaries = [], missing = [];
  for (const slice of manifest.slices.filter(s => !opts.slice || s.id === opts.slice)) {
    const file = opts.result ?? slice.result;
    let result;
    try {result = await loadJSON(file);} catch (error) {if (error.code !== 'ENOENT' || opts.result) throw error; missing.push(slice.id); continue;}
    summaries.push(validateResult(result,context,{sliceId:slice.id,requireComplete:!!opts.complete}));
    if (opts.complete && !opts.result) assert.ok((await readFile(path.join(repo,slice.summary),'utf8')).trim(),`${slice.id}: summary missing`);
  }
  assert.ok(!opts.complete || !missing.length,`Missing results: ${missing.join(',')}`);
  console.log(JSON.stringify({manifestVersion:manifest.version,manifestHash,sourceRevision:manifest.sourceRevision,
    assigned:manifest.effects.length,ordinary:860,special:2,slices:manifest.slices.length,results:summaries,missing,
    status:summaries.length === manifest.slices.length && !missing.length ? 'all-results-present (inspect progress)' : 'partial; missing results are uninvestigated',
    evidence:'Registry/AST/schema/source-content checks only; no font measurement, planning or drawing.'}));
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => {console.error(`Effect audit validation failed: ${error.message}`); process.exitCode=1;});
}
