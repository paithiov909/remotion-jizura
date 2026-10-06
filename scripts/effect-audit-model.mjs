// Development-only inventory support. Never imported by the published package.
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {stripTypeScriptTypes} from 'node:module';
import {parse} from 'acorn';
import path from 'node:path';
import {createEngine} from '../legacy/jizura/engine/index.ts';
import {annotations} from './legacy-catalog-rules.mjs';

export const repo = path.resolve(import.meta.dirname, '..');
export const auditDir = 'docs/remotion/effect-audits';
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
export const loadJSON = async file => JSON.parse(await readFile(path.resolve(repo, file), 'utf8'));
export async function filesUnder(dir) {
  const files = [];
  for (const entry of await readdir(path.join(repo, dir), {withFileTypes: true})) {
    const file = `${dir}/${entry.name}`;
    if (entry.isDirectory()) files.push(...await filesUnder(file));
    else files.push(file);
  }
  return files.sort();
}
export async function snapshotSources() {
  // Includes indirect helpers/callers and current capabilities, not just definitions.
  const files = execFileSync('git',['ls-files','-z','--','legacy/jizura','src'],{cwd:repo,encoding:'utf8'}).split('\0')
    .filter(file => /\.(?:ts|tsx|js|mjs)$/.test(file));
  files.push('legacy/jizura/tests/baseline/v1/registry.json', 'scripts/legacy-catalog-rules.mjs');
  return Object.fromEntries(await Promise.all(files.sort().map(async file => [file, sha256(await readFile(path.join(repo, file)))])));
}
const literal = node => node?.type === 'Literal' ? node.value : undefined;
const propertyKey = node => node.computed ? literal(node.key) : node.key?.name ?? literal(node.key);
function walk(node, ancestors, visit) {
  if (!node || typeof node !== 'object' || !node.type) return;
  visit(node, ancestors);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) for (const child of value) walk(child, [...ancestors, node], visit);
    else if (value?.type) walk(value, [...ancestors, node], visit);
  }
}
export async function legacyInventory() {
  const hadDocument = Object.hasOwn(globalThis, 'document'), oldDocument = globalThis.document;
  let measurements = 0;
  globalThis.document = {createElement: () => ({getContext: () => ({measureText() {measurements++; throw Error('Audit inventory must not measure');}})})};
  let engine;
  try { engine = createEngine('effect-audit-inventory'); }
  finally { if (hadDocument) globalThis.document = oldDocument; else delete globalThis.document; }
  const baseline = await loadJSON('legacy/jizura/tests/baseline/v1/registry.json');
  const rows = [];
  for (const group of engine.GROUP_KEYS) {
    const ordered = engine.order(group);
    const actual = ordered.map(id => {const def = engine.registry(group)[id]; return {id, name: def.name, pack: def.pack || 'core', special: !!def.special};});
    assert.deepEqual(actual, baseline.groups[group].map(({ae, ...row}) => row), `Registry/order drift: ${group}`);
    for (const [id, def] of Object.entries(engine.registry(group))) {
      const index = ordered.indexOf(id);
      assert.ok(index >= 0 || def.special, `Unordered ordinary entry: ${group}/${id}`);
      const key = `${group}/${id}`, annotation = annotations[key] ?? null;
      rows.push({key, group, id, index: index < 0 ? null : index, name: def.name, pack: def.pack || 'core', special: !!def.special,
        historicalAnnotation: annotation,
        implementation: {state: annotation?.disposition === 'ported' || annotation?.implementation === 'ported-stage13' ? 'ported' : 'not-ported',
          publicName: annotation?.publicName ?? null, evidence: annotation?.disposition === 'ported' || annotation?.implementation === 'ported-stage13' ? annotation.evidence : null}});
    }
  }
  assert.equal(measurements, 0);
  assert.equal(rows.filter(row => !row.special).length, 860);
  assert.deepEqual(rows.filter(row => row.special).map(row => row.key).sort(), ['layout/interlude', 'layout/title']);
  assert.equal(new Set(rows.map(row => row.key)).size, 862);
  return rows;
}
export async function locateDefinitions(rows) {
  const candidates = [];
  for (const file of (await filesUnder('legacy/jizura/effects')).filter(file => file.endsWith('.ts'))) {
    const text = await readFile(path.join(repo, file), 'utf8');
    const stripped = stripTypeScriptTypes(text);
    const ast = parse(stripped, {ecmaVersion: 'latest', sourceType: 'module', locations: true});
    const groups = Object.keys(sliceCounts), definitionGroups = new Map(), aliasGroups = new Map([['fx','fx'],['fxReg','fx'],['bgReg','bg'],['trReg','trans']]);
    walk(ast, [], (node, ancestors) => {
      if (node.type !== 'CallExpression' || !groups.includes(literal(node.arguments[0]))) return;
      const group = literal(node.arguments[0]);
      if (node.callee.type === 'MemberExpression' && ['registerBaselineAll','registerBaseline'].includes(propertyKey({key:node.callee.property,computed:node.callee.computed}))) {
        const defs = node.callee.property.name === 'registerBaselineAll' ? node.arguments[1]
          : node.arguments[2]?.type === 'MemberExpression' ? node.arguments[2].object : null;
        if (defs?.type === 'Identifier') definitionGroups.set(defs.name, group);
        const variable = [...ancestors].reverse().find(p => p.type === 'VariableDeclarator');
        if (variable?.id?.type === 'Identifier') aliasGroups.set(variable.id.name, group);
      }
    });
    walk(ast, [], (node, ancestors) => {
      if (node.type === 'AssignmentExpression' && node.left.type === 'MemberExpression' && node.right.type === 'CallExpression') {
        const id = propertyKey({key:node.left.property,computed:node.left.computed}), group = definitionGroups.get(node.left.object.name);
        const names = node.right.arguments.map(literal).filter(value => typeof value === 'string');
        for (const name of names) candidates.push({id, group, name, file, symbol: stripped.slice(node.left.start,node.left.end),
          line:node.loc.start.line, endLine:node.loc.end.line});
      }
      if (node.type !== 'ObjectExpression') return;
      const name = literal(node.properties.find(p => p.type === 'Property' && propertyKey(p) === 'name')?.value);
      if (typeof name !== 'string') return;
      const parent = ancestors.at(-1);
      let id, symbol, group;
      if (parent?.type === 'Property' && parent.value === node) {
        id = propertyKey(parent); symbol = id;
        const variable = [...ancestors].reverse().find(p => p.type === 'VariableDeclarator');
        group = definitionGroups.get(variable?.id?.name);
      }
      else if (parent?.type === 'AssignmentExpression' && parent.right === node && parent.left.type === 'MemberExpression') {
        id = propertyKey({key: parent.left.property, computed: parent.left.computed});
        group = definitionGroups.get(parent.left.object.name); symbol = stripped.slice(parent.left.start, parent.left.end);
      }
      else {
        const call = [...ancestors].reverse().find(p => p.type === 'CallExpression' && p.arguments.some(a => typeof literal(a) === 'string'));
        if (!call) return;
        const strings = call.arguments.map(literal).filter(v => typeof v === 'string');
        id = strings.at(-1);
        group = groups.includes(strings[0]) && strings.length > 1 ? strings[0] : aliasGroups.get(call.callee.name);
        symbol = id;
      }
      if (typeof id === 'string') candidates.push({id, name, group, file, symbol, line: node.loc.start.line, endLine: node.loc.end.line});
    });
  }
  return rows.map(row => {
    const matches = candidates.filter(c => c.id === row.id && c.name === row.name && c.group === row.group);
    assert.equal(matches.length, 1, `Definition location must be unique: ${row.key} (${matches.length})`);
    const {id, name, group, ...source} = matches[0];
    return {...row, source};
  });
}
export const sliceCounts = {layout: [46,46,46,46], enter: [42,42,41], hold: [26,26], exit: [37,36,36], decor: [44,43,43], treat: [31,31], bg: [33,33], cam: [36], fx: [35,34], trans: [27]};
export function assignSlices(rows) {
  const slices = [];
  for (const [group, counts] of Object.entries(sliceCounts)) {
    const groupRows = rows.filter(row => row.group === group && !row.special).sort((a,b) => a.index - b.index);
    let start = 0;
    for (const [i, count] of counts.entries()) {
      const id = `${group}-${String(i+1).padStart(2,'0')}`;
      slices.push({id, group, special: false, start, end: start+count-1, keys: groupRows.slice(start,start+count).map(row => row.key),
        result: `${auditDir}/results/${id}.json`, summary: `${auditDir}/results/${id}.md`});
      start += count;
    }
    assert.equal(start, groupRows.length, `Slice count drift: ${group}`);
  }
  slices.push({id: 'layout-special', group: 'layout', special: true, start: null, end: null,
    keys: ['layout/title','layout/interlude'], result: `${auditDir}/results/layout-special.json`, summary: `${auditDir}/results/layout-special.md`});
  return slices;
}
export function blankResult(manifest, manifestHash, slice) {
  return {schemaVersion: 1, manifestVersion: manifest.version, manifestHash, sourceRevision: manifest.sourceRevision, sliceId: slice.id,
    entries: slice.keys.map(key => ({key, progress: 'uninvestigated', classification: null, confidence: 'uninvestigated',
      implementation: manifest.effects.find(row => row.key === key).implementation,
      mainExpression: '', reason: '', sources: [], dependencies: [], missingCapabilities: [], remotion: null,
      alternatives: [], consolidationTargets: [], adaptations: [], comparisonFocus: [], uncertainties: [], nextActions: [], reconsiderWhen: null}))};
}
