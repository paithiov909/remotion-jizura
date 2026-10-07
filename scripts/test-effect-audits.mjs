// Opt-in task19 tool checks; deliberately outside routine package regression.
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {loadContext,validateManifest,validateResult} from './validate-effect-audits.mjs';
import {blankResult,repo} from './effect-audit-model.mjs';
const context = await loadContext(), {manifest,manifestHash} = context;
let positive = 0, negative = 0;
const rejects = (value, mutate, pattern, check = v=>validateResult(v,context)) => {
  const copy = structuredClone(value); mutate(copy); assert.throws(()=>check(copy),pattern); negative++;
};
const drafts = manifest.slices.map(slice => blankResult(manifest,manifestHash,slice));
for (const draft of drafts) {validateResult(draft,context); positive++;}
const draft = drafts[0];
rejects(draft,v=>v.entries.pop(),/target ID/);
rejects(draft,v=>v.entries.push(v.entries[0]),/target ID/);
rejects(draft,v=>v.entries[0].key='layout/unknown',/target ID/);
rejects(draft,v=>v.sliceId='layout-unknown',/Unknown slice/);
rejects(draft,v=>v.sourceRevision='0'.repeat(40),/Stale result revision/);
rejects(draft,v=>v.manifestHash='0'.repeat(64),/Stale manifest hash/);
rejects(draft,v=>v.entries[0].classification='E',/invalid enum/);
rejects(draft,v=>v.entries[0].classification='D',/uninvestigated/);
rejects(draft,v=>v.entries[0].newField=true,/unknown field/);
assert.throws(()=>validateResult(draft,context,{requireComplete:true}),/uninvestigated/); negative++;
const assessed = structuredClone(draft), row = assessed.entries[0], expected = manifest.effects.find(e=>e.key===row.key);
// Synthetic shape/evidence fixtures, not authored classification decisions.
const ref = (role,file,symbol) => {
  const lines=context.sourceTexts[file].split('\n'), index=lines.findIndex(line=>line.includes(symbol)); assert.ok(index>=0);
  return {role,file,symbol,line:index+1,endLine:index+1};
};
Object.assign(row,{progress:'assessed',classification:'A',confidence:'medium',mainExpression:'Synthetic fixture only',reason:'Synthetic fixture only',
  sources:[{...expected.source,role:'definition'},ref('callback',expected.source.file,'render'),
    ref('caller','legacy/jizura/engine/renderer.ts','J.LAYOUTS'),ref('capability','src/custom-types.ts','TextPlacement')],
  nextActions:['Synthetic next action'],comparisonFocus:['Synthetic focus']});
validateResult(assessed,context); positive++;
rejects(assessed,v=>v.entries[0].sources=[],/sources/);
rejects(assessed,v=>v.entries[0].sources[0].file='../../etc/passwd',/unknown source/);
rejects(assessed,v=>v.entries[0].sources[0].endLine=999999,/invalid source range/);
rejects(assessed,v=>v.entries[0].sources[0].symbol='nonexistent-symbol',/symbol missing/);
rejects(assessed,v=>v.entries[0].sources=v.entries[0].sources.filter(s=>s.role!=='definition'),/definition citation/);
rejects(assessed,v=>v.entries[0].sources=v.entries[0].sources.filter(s=>s.role!=='caller'),/caller evidence/);
rejects(assessed,v=>v.entries[0].sources=v.entries[0].sources.filter(s=>s.role!=='capability'),/capability evidence/);
rejects(assessed,v=>v.entries[0].sources=v.entries[0].sources.filter(s=>s.role!=='callback'),/callback\/dispatcher/);
rejects(assessed,v=>v.entries[0].implementation.state='not-ported',/implementation history/);
rejects(assessed,v=>v.entries[0].classification='B',/B requires/);
rejects(assessed,v=>v.entries[0].classification='C',/C requires/);
rejects(assessed,v=>v.entries[0].classification='D',/D requires/);
rejects(assessed,v=>v.entries[0].consolidationTargets=['fx/nonexistent'],/consolidation target/);
rejects(assessed,v=>v.entries[0].missingCapabilities=['Missing hook'],/A cannot/);
const b=structuredClone(assessed); Object.assign(b.entries[0],{classification:'B',missingCapabilities:['Synthetic missing capability'],dependencies:['Synthetic dependency']}); validateResult(b,context); positive++;
const c=structuredClone(assessed); Object.assign(c.entries[0],{classification:'C',remotion:{method:'custom-effect',candidate:'Synthetic extension',reason:'Synthetic reason',conditions:{target:'text',alpha:'preserve',backend:'2d',timing:'local frames',inputs:'one image'}}}); validateResult(c,context); positive++;
rejects(c,v=>v.entries[0].remotion.conditions.inputs='',/anyOf/);
rejects(c,v=>v.entries[0].remotion.method='Sequence',/anyOf/);
const d=structuredClone(assessed); Object.assign(d.entries[0],{classification:'D',reconsiderWhen:'Synthetic reconsideration'}); validateResult(d,context); positive++;
const insufficient=structuredClone(assessed); Object.assign(insufficient.entries[0],{progress:'insufficient',classification:null,uncertainties:['Synthetic missing information']});validateResult(insufficient,context); positive++;
rejects(insufficient,v=>v.entries[0].uncertainties=[],/missing information/);
rejects(insufficient,v=>v.entries[0].classification='D',/insufficient/);
const checkManifest=m=>validateManifest(m,manifest.effects,manifest.sourceFiles);
rejects(manifest,v=>v.effects.pop(),/effect.*drift/,checkManifest);
rejects(manifest,v=>v.effects.push(v.effects[0]),/effect.*drift/,checkManifest);
rejects(manifest,v=>v.slices[0].keys[0]='layout/unknown',/membership/,checkManifest);
rejects(manifest,v=>v.sourceFiles['src/custom-types.ts']='0'.repeat(64),/Stale source/,checkManifest);
const cli=spawnSync(process.execPath,['scripts/validate-effect-audits.mjs','--slice=layout-unknown'],{cwd:repo,encoding:'utf8'}); assert.equal(cli.status,1);assert.match(cli.stderr,/Unknown slice/);negative++;
// Local ignored results may already contain all slices. Use an absent explicit
// result so this negative CLI check never depends on an operator's audit state.
const complete=spawnSync(process.execPath,['scripts/validate-effect-audits.mjs','--slice=layout-01',`--result=${path.join(tmpdir(),`missing-effect-audit-${randomUUID()}.json`)}`,'--require-complete'],{cwd:repo,encoding:'utf8'});assert.equal(complete.status,1);assert.match(complete.stderr,/ENOENT/);negative++;
console.log(JSON.stringify({positive,negative,scope:'inventory/schema/evidence guard checks; synthetic classifications only, no drawing'}));
