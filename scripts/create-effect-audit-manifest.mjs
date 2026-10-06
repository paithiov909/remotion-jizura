// Produces a candidate in ignored artifacts. Adoption/versioning is a task19 decision.
import assert from 'node:assert/strict';
import {mkdir, writeFile, readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {repo, auditDir, sha256, snapshotSources, legacyInventory, locateDefinitions, assignSlices} from './effect-audit-model.mjs';
const args = process.argv.slice(2);
assert.ok(args.length === 1 && /^--output=.+$/.test(args[0]), 'Usage: node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/task19');
const out = path.resolve(repo,args[0].slice('--output='.length));
assert.ok(out.startsWith(path.join(repo,'artifacts/remotion')+path.sep), 'Candidate output must be under artifacts/remotion/');
const effects = await locateDefinitions(await legacyInventory());
const sourceRevision = execFileSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'}).trim();
const sourceFiles = await snapshotSources();
for (const [file, hash] of Object.entries(sourceFiles)) {
  assert.equal(sha256(execFileSync('git',['show',`${sourceRevision}:${file}`],{cwd:repo,maxBuffer:20*1024*1024})),hash,`Uncommitted source: ${file}`);
}
const manifest = {version:'legacy-effects-v1',schemaVersion:1,sourceRevision,
  scope:'860 ordinary ordered effects + layout/title and layout/interlude. Style/font excluded. No new A-D judgments.',
  registrySHA256:sha256(await readFile(path.join(repo,'legacy/jizura/tests/baseline/v1/registry.json'))),
  sourceFiles,slices:assignSlices(effects),effects};
// One record per line keeps the immutable 862-entry manifest reviewable.
const bytes = '{\n'+Object.entries(manifest).map(([key,value]) => {
  if (key === 'effects' || key === 'slices') return `  ${JSON.stringify(key)}: [\n`+value.map(row=>'    '+JSON.stringify(row)).join(',\n')+'\n  ]';
  return `  ${JSON.stringify(key)}: ${JSON.stringify(value,null,key==='sourceFiles'?2:undefined).replaceAll('\n','\n  ')}`;
}).join(',\n')+'\n}\n';
await mkdir(out,{recursive:true});
await writeFile(path.join(out,'manifest.json'),bytes);
await writeFile(path.join(out,'manifest.sha256'),sha256(bytes)+'\n');
console.log(JSON.stringify({candidate:path.relative(repo,out),version:manifest.version,sourceRevision,hash:sha256(bytes),ordinary:860,special:2,slices:manifest.slices.length,sourceFiles:Object.keys(sourceFiles).length,adoptAt:auditDir}));
