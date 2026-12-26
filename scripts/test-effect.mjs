// Opt-in Node equations/geometry/endpoint checks. Routine tests use a separate list.
import {spawnSync} from 'node:child_process';
const effects = ['center','pop','wipe','drift','breathe','kasumi','checkerStrip','mixed','slideLeft','shrink','scatter','jitter','brackets','rings','reticle','radar','starfield','seigaiha','pushIn','handheld','cropMarks','sliceGlitch','spin','fadeStagger','waveIn','wave','orbitSmall','dangle','offsetLines','glyphWave','boxRule','blur'];
const args = process.argv.slice(2);
const effectArg = args.find(a => a.startsWith('--effect='));
const batchArg = args.find(a => a.startsWith('--batch='));
for (const a of args) if (!['--list','--all','--harness','--reference'].includes(a) && !a.startsWith('--effect=') && !a.startsWith('--batch=')) throw new Error(`Unknown option ${a}`);
if (args.includes('--list') || !args.length) {
  console.log('Node equations/geometry/parameter endpoints (no browser):\n'+effects.join('\n')+'\n--reference: retained parser/seed comparisons\n--harness: port gates/case integrity\nUse --effect=ID[,ID], --batch=initial|stage13|native, or --all. Build first.');
  process.exit(0);
}
if ([!!effectArg,!!batchArg,args.includes('--all'),args.includes('--harness'),args.includes('--reference')].filter(Boolean).length !== 1) throw new Error('Choose exactly one target selector');
const batches = {initial:effects.slice(0,7),stage13:effects.slice(7,12),native:['sliceGlitch']};
const selected = args.includes('--all') ? effects : effectArg ? [...new Set(effectArg.slice(9).split(','))] : batchArg ? batches[batchArg.slice(8)] : [];
if (!selected || selected.some(id => !effects.includes(id))) throw new Error('Unknown effect/batch; use --list');
const start = performance.now();
function run(files, pattern, effect) {
  const result = spawnSync(process.execPath, ['--test','--test-isolation=none', ...(pattern ? ['--test-name-pattern='+pattern] : []), ...files.map(f=>'tests/'+f+'.test.mjs')],
    {stdio:'inherit', env:{...process.env, JIZURA_TEST_EFFECT:effect ?? ''}});
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
for (const id of selected.filter(id => ['spin','fadeStagger','waveIn'].includes(id))) run(['motion-enter-individual'], id, id);
for (const id of selected.filter(id => ['wave','orbitSmall','dangle'].includes(id))) run(['motion-hold-individual'], id, id);
const formula = {center:'center ', pop:'pop formulas', drift:'drift formulas|fragment polygons', mixed:'mixed measures', slideLeft:'slideLeft matches', scatter:'scatter matches', shrink:'shrink modifies', jitter:'jitter matches'};
for (const id of selected) {
  console.log(`Individual Node target: ${id}`);
  run(['catalog-individual'],null,id);
  if (id === 'pushIn') run(['frame'],id,id);
  if (id === 'handheld') run(['camera'],id,id);
  if (['rings','reticle','radar','starfield','seigaiha','cropMarks'].includes(id)) run(['circular-decor-individual'],id,id);
  if (!['offsetLines','glyphWave','boxRule','blur'].includes(id)) run(['shared-definitions'],null,id);
  if (['mixed', 'kasumi', 'brackets'].includes(id)) run(['pilot-definitions'],null,id);
  if (formula[id]) run([['mixed','slideLeft','shrink','scatter','jitter'].includes(id)?'batch-individual':'effects-individual'],formula[id],id);
  if (id === 'sliceGlitch') run(['image-effects-individual'],null,id);
}
if (selected.some(id => ['offsetLines','glyphWave','boxRule','blur'].includes(id))) run(['development-catalog'],null,selected.filter(id => ['offsetLines','glyphWave','boxRule','blur'].includes(id)).join(','));
if (args.includes('--reference') || args.includes('--all')) run(['text-individual','scene-plan-individual']);
if (args.includes('--harness') || args.includes('--all')) run(['port']);
console.log(`Individual Node targets: ${selected.join(',') || args.join(',')}; ${((performance.now()-start)/1000).toFixed(2)}s`);
