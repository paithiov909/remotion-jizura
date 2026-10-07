import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
const targetIds = ['baseline', 'edited'];
const args = process.argv.slice(2);
const caseArg = args.find(a=>a.startsWith('--case='));
for (const a of args) if (!['--list','--all'].includes(a) && !a.startsWith('--case=')) throw new Error(`Unknown option ${a}`);
if (!args.length || args.includes('--list')) {console.log('Individual consumer rendering; requires fixed font and matching workspace report where used. --case=ID[,ID] or --all\n'+targetIds.join('\n')); process.exit(0);}
if (!!caseArg === args.includes('--all')) throw new Error('Choose --case or --all');
const selected = caseArg ? [...new Set(caseArg.slice(7).split(','))] : targetIds;
if (selected.some(id=>!targetIds.includes(id))) throw new Error('Unknown consumer case');
console.log('Selected consumer cases: '+selected.join(','));
// Public boundary first, then render only selected caller variants. No stage07 renders.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile, writeFile, cp, mkdir} from 'node:fs/promises';
import path from 'node:path';
const repo = path.resolve(import.meta.dirname, '..'), out = path.join(repo, 'artifacts/remotion/stage09');
await mkdir(out, {recursive: true});
const log = execFileSync(process.execPath, [path.join(import.meta.dirname, 'consumer-validation.mjs'),'--prepare-render'], {cwd: repo, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024});
await writeFile(path.join(out, 'legacy-consumer.log'), log);
const legacy = JSON.parse(await readFile(path.join(repo, 'artifacts/remotion/stage16/consumer/consumer-result.json'), 'utf8'));
const {consumer} = legacy;
await mkdir(path.join(consumer,'public'),{recursive:true});
const assetsDir = await prepareComparisonAssets();
for (const file of ['NotoSansJP.ttf','OFL.txt']) await cp(path.join(assetsDir, file),path.join(consumer,'public',file));
for (const file of ['effects.tsx', 'CustomEffects.tsx']) await cp(path.join(repo, 'examples/custom', file), path.join(consumer, file));
await cp(path.join(repo, 'tests/custom-types.tsx'), path.join(consumer, 'custom-types.tsx'));
await writeFile(path.join(consumer, 'custom-entry.tsx'), `import {Composition,registerRoot} from 'remotion';
import {CustomEffects} from './CustomEffects.tsx';
registerRoot(()=><Composition id="CustomEffects" component={CustomEffects} defaultProps={{amplitude:12}} width={640} height={360} fps={24} durationInFrames={120}/>);
`);
execFileSync(path.join(consumer, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], {cwd: consumer, stdio: 'pipe'});
await writeFile(path.join(consumer, 'custom-render.mjs'), `import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFile} from 'node:fs/promises';
const browserExecutable=process.env.JIZURA_BROWSER??'/usr/bin/google-chrome';
const serveUrl=await bundle({entryPoint:new URL('./custom-entry.tsx',import.meta.url).pathname,outDir:new URL('./custom-bundle',import.meta.url).pathname,publicDir:new URL('./public',import.meta.url).pathname});
const results=[];
for(const [variant,amplitude] of [['baseline',12],['edited',32]].filter(([id])=>${JSON.stringify(selected)}.includes(id))) {
 const inputProps={amplitude}; const composition=await selectComposition({serveUrl,id:'CustomEffects',browserExecutable,inputProps});
 for(const frame of [0,6,12,24,43,52,59,60,84,112,119]) {
  const output=new URL('./custom-'+variant+'-'+frame+'.png',import.meta.url).pathname;
  await renderStill({serveUrl,composition,browserExecutable,inputProps,frame,output,imageFormat:'png',logLevel:'error'});
  const pixels=execFileSync('ffmpeg',['-v','error','-i',output,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:2*1024*1024});
  results.push({variant,frame,rgbaSHA256:createHash('sha256').update(pixels).digest('hex')});
 }
}
await writeFile(new URL('./custom-render-result.json',import.meta.url),JSON.stringify(results,null,2));
`);
const renderLog = execFileSync(process.execPath, ['custom-render.mjs'], {cwd: consumer, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024});
await writeFile(path.join(out, 'custom-consumer-render.log'), renderLog);
const frames = JSON.parse(await readFile(path.join(consumer, 'custom-render-result.json'), 'utf8'));
const expected = JSON.parse(await readFile(path.join(out, 'custom-result.json'), 'utf8')).exports;
for (const frame of frames) assert.equal(frame.rgbaSHA256, expected.find(f => f.variant === frame.variant && f.frame === frame.frame).rgbaSHA256);
await writeFile(path.join(out, 'custom-consumer-result.json'), JSON.stringify({consumer, tarball: legacy.tarball,
  typecheck: true, workspaceLink: false, deepImportsRejected: legacy.deepImportsRejected, importsChecked: legacy.importsChecked,
  legacyFrames: legacy.frames.length, frames, differentPixels: 0}, null, 2));
console.log(JSON.stringify({consumer, typecheck: true, legacyFrames: legacy.frames.length, customFrames: frames.length, differentPixels: 0}));
