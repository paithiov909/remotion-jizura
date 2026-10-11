// Bounded external tarball drawing, independent of historical stage reports.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile, writeFile, mkdir, mkdtemp, cp} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
const ids = ['spin','fadeStagger','waveIn','wave','orbitSmall','dangle'];
const args = process.argv.slice(2), selector = args.find(a=>a.startsWith('--effect='));
for(const arg of args) if(arg!=='--list'&&!arg.startsWith('--effect=')) throw new Error(`Unknown option ${arg}`);
if(!args.length||args.includes('--list')) {console.log('Focused external tarball PNGs: --effect=ID[,ID]\n'+ids.join('\n'));process.exit(0);}
const selected = selector?.slice(9).split(',');
if(!selected?.length||selected.some(id=>!ids.includes(id))) throw new Error('Unknown effect; use --list');
const repo = path.resolve(import.meta.dirname,'..'), parent=path.join(repo,'artifacts/remotion/task26/consumer');
await mkdir(parent,{recursive:true});const out=await mkdtemp(path.join(parent,'run-'));
const boundaryLog=execFileSync(process.execPath,[path.join(import.meta.dirname,'consumer-validation.mjs'),'--prepare-render'],{cwd:repo,encoding:'utf8',maxBuffer:4*1024*1024});
await writeFile(path.join(out,'boundary.log'),boundaryLog);
const boundary=JSON.parse(await readFile(path.join(repo,'artifacts/remotion/stage16/consumer/consumer-result.json'),'utf8'));
const consumer=boundary.consumer, assets=await prepareComparisonAssets();
await mkdir(path.join(consumer,'public'),{recursive:true});
for(const file of ['NotoSansJP.ttf','OFL.txt']) await cp(path.join(assets,file),path.join(consumer,'public',file));
await cp(path.join(repo,'tests/motion-consumer-entry.tsx'),path.join(consumer,'motion-consumer-entry.tsx'));
execFileSync(path.join(consumer,'node_modules/.bin/tsc'),['-p','tsconfig.json'],{cwd:consumer,stdio:'pipe'});
// The external process resolves only the installed tarball and its dependencies.
await writeFile(path.join(consumer,'motion-render.mjs'), `
import {bundle} from '@remotion/bundler';
import {openBrowser,selectComposition,renderStill} from '@remotion/renderer';
import {writeFile} from 'node:fs/promises';
const browserExecutable=process.env.JIZURA_BROWSER??'/usr/bin/google-chrome';
const serveUrl=await bundle({entryPoint:new URL('./motion-consumer-entry.tsx',import.meta.url).pathname,publicDir:new URL('./public',import.meta.url).pathname});
const browser=await openBrowser('chrome',{browserExecutable,chromiumOptions:{gl:null}}),frames=[];
try{for(const effect of ${JSON.stringify(selected)}){
 const inputProps={effect},common={serveUrl,browserExecutable,puppeteerInstance:browser,chromiumOptions:{gl:null},logLevel:'error'};
 const composition=await selectComposition({...common,id:'MotionConsumer',inputProps});
 for(const frame of [1,10,40,90,97]){
  const output=new URL('./'+effect+'-'+frame+'.png',import.meta.url).pathname;
  await renderStill({...common,composition,inputProps,frame,output,imageFormat:'png'});
  frames.push({effect,frame,output});
 }
}}finally{await browser.close({silent:true});}
await writeFile(new URL('./motion-frames.json',import.meta.url),JSON.stringify(frames));
`);
const externalLog=execFileSync(process.execPath,['motion-render.mjs'],{cwd:consumer,encoding:'utf8',maxBuffer:4*1024*1024});
await writeFile(path.join(out,'external.log'),externalLog);
const frames=JSON.parse(await readFile(path.join(consumer,'motion-frames.json'),'utf8'));
const serveUrl=await bundle({entryPoint:path.join(repo,'tests/motion-consumer-entry.tsx'),publicDir:assets});
const browserExecutable=process.env.JIZURA_BROWSER??'/usr/bin/google-chrome';
const browser=await openBrowser('chrome',{browserExecutable,chromiumOptions:{gl:null}}),results=[];
const hash=file=>createHash('sha256').update(execFileSync('ffmpeg',['-v','error','-threads','1','-i',file,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:2*1024*1024})).digest('hex');
try{for(const effect of selected){
 const inputProps={effect},common={serveUrl,browserExecutable,puppeteerInstance:browser,chromiumOptions:{gl:null},logLevel:'error'};
 const composition=await selectComposition({...common,id:'MotionConsumer',inputProps});
 for(const frame of frames.filter(f=>f.effect===effect)){
  const output=path.join(out,`local-${effect}-${frame.frame}.png`),external=path.join(out,`external-${effect}-${frame.frame}.png`);
  await cp(frame.output,external);
  await renderStill({...common,composition,inputProps,frame:frame.frame,output,imageFormat:'png'});
  const rgbaSHA256=hash(output);assert.equal(rgbaSHA256,hash(external),`${effect}/${frame.frame} differs`);
  results.push({effect,frame:frame.frame,output,external,rgbaSHA256,differentPixels:0});
 }
}}finally{await browser.close({silent:true});}
await writeFile(path.join(out,'result.json'),JSON.stringify({status:'passed',selection:selected,tarball:boundary.tarball,consumer,workspaceLink:false,typecheck:true,frames:results,renderConcurrency:1},null,2));
console.log(`External tarball ${selected.join(',')}: ${results.length} exact PNGs; ${out}/result.json`);
