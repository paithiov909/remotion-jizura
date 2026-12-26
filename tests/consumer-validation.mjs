import {installedVersion} from './dependency-versions.mjs';
import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
// Install an actual tarball in a directory outside the repository. No workspace
// symlinks, tsconfig paths or repository node_modules are used by this consumer.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFile, writeFile, mkdir, mkdtemp, cp, realpath, lstat, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
// The Remotion CLI brings this parser; it is only a test dependency.
import {parse} from '@babel/parser';
const args = process.argv.slice(2);
const frameArg = args.find(a => a.startsWith('--frames='));
for (const a of args) if (!['--list','--all','--prepare-render'].includes(a) && !a.startsWith('--frames=')) throw new Error(`Unknown option ${a}`);
if (args.includes('--list')) {console.log('Public tarball import/types: no arguments (no font/browser/report dependency).\nOpt-in LyricsDemo renders: --frames=3,19,... or --all; requires stage07/scene-result.json and fixed font.'); process.exit(0);}
if (frameArg && args.includes('--all')) throw new Error('Choose --frames or --all');
const renderFrames = frameArg ? [...new Set(frameArg.slice(9).split(',').map(Number))] : args.includes('--all') ? [3,19,20,39,40,59,60,61,80,110,119] : [];
if (frameArg && (!/^\d+(,\d+)*$/.test(frameArg.slice(9)) || renderFrames.some(f=>!Number.isSafeInteger(f)||f<0||f>=120))) throw new Error('Invalid LyricsDemo frame');
const started = performance.now();
const repo = path.resolve(import.meta.dirname, '..'), out = path.join(repo, 'artifacts/remotion/stage16/consumer');
const cache = process.env.JIZURA_NPM_CACHE ?? path.join(tmpdir(), 'jizura-remotion-npm-cache');
await mkdir(out, {recursive: true});
const packDir = path.join(out, 'pack'); await mkdir(packDir, {recursive: true});
const packed = JSON.parse(execFileSync('npm', ['pack', '--pack-destination', packDir, '--json', '--cache', cache], {cwd: repo, encoding: 'utf8'}));
// npm 11 returns an array, npm 12 keys the results by package name.
const results = Object.values(packed);
assert.equal(results.length, 1, 'Expected exactly one packed package');
const [pack] = results;
assert.equal(pack.name, 'remotion-jizura');
const files = pack.files.map(f => f.path);
for (const file of files) assert.ok(file === 'README.md' || file === 'LICENSE' || file === 'package.json' || /^dist\/.*\.(js|d\.ts)$/.test(file), `Unexpected packed file ${file}`);
const consumer = await mkdtemp(path.join(tmpdir(), 'jizura-stage16-consumer-'));
const manifest = {name: 'jizura-external-consumer', private: true, type: 'module', dependencies: {
  'remotion-jizura': `file:${path.join(packDir, pack.filename)}`, react: installedVersion('react'), 'react-dom': installedVersion('react-dom'), remotion: installedVersion('remotion'),
}, devDependencies: {'@remotion/player': installedVersion('remotion'), '@remotion/bundler': installedVersion('remotion'), '@remotion/renderer': installedVersion('remotion'),
  '@types/react': installedVersion('@types/react'), '@types/react-dom': installedVersion('@types/react-dom'), typescript: installedVersion('typescript')}};
if (!renderFrames.length && !args.includes('--prepare-render')) for (const name of ['@remotion/player','@remotion/bundler','@remotion/renderer']) delete manifest.devDependencies[name];
await writeFile(path.join(consumer, 'package.json'), JSON.stringify(manifest, null, 2));
const install = execFileSync('npm', ['install', '--cache', cache, '--prefer-offline', '--fetch-retries=0', '--fetch-timeout=15000', '--no-audit', '--no-fund'], {cwd: consumer, encoding: 'utf8'});
await writeFile(path.join(out, 'consumer-install.log'), install);
const installed = path.join(consumer, 'node_modules/remotion-jizura');
assert.equal((await lstat(installed)).isSymbolicLink(), false);
assert.ok((await realpath(installed)).startsWith(consumer + path.sep));
const installedManifest = JSON.parse(await readFile(path.join(installed, 'package.json'), 'utf8'));
assert.deepEqual(Object.keys(installedManifest.exports), ['.']);
assert.equal(installedManifest.dependencies, undefined);
// All emitted imports stay inside the packed dist/ or declared peer modules.
let importsChecked = 0;
for (const file of await readdir(path.join(installed, 'dist'), {recursive: true})) {
  if (!/\.(js|ts)$/.test(file)) continue;
  const full = path.join(installed, 'dist', file), source = await readFile(full, 'utf8');
  const specifiers = [];
  const visit = node => {
    if (!node || typeof node !== 'object') return;
    if (['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration'].includes(node.type) && node.source?.type === 'StringLiteral') specifiers.push(node.source.value);
    if (node.type === 'CallExpression' && node.callee.type === 'Import' && node.arguments[0]?.type === 'StringLiteral') specifiers.push(node.arguments[0].value);
    if (node.type === 'TSImportType' && node.argument.type === 'StringLiteral') specifiers.push(node.argument.value);
    for (const child of Object.values(node)) {
      if (Array.isArray(child)) child.forEach(visit);
      else if (child?.type) visit(child);
    }
  };
  visit(parse(source, {sourceType: 'module', plugins: ['typescript']}));
  for (const specifier of specifiers) {
    importsChecked++;
    if (specifier.startsWith('.')) {
      const target = path.resolve(path.dirname(full), specifier);
      assert.ok(target.startsWith(path.join(installed, 'dist') + path.sep), `Import escapes package: ${file}`);
      // Type-only imports of generated JS point at the matching .d.ts.
      await lstat(target);
    } else assert.ok(['react', 'react/jsx-runtime', 'remotion'].includes(specifier), `Undeclared dependency ${specifier}`);
  }
}
await cp(path.join(repo, 'examples/lyrics.tsx'), path.join(consumer, 'lyrics.tsx'));
await writeFile(path.join(consumer, 'entry.tsx'), `import {Composition, registerRoot} from 'remotion';
import {LyricsDemo} from './lyrics.tsx';
registerRoot(() => <Composition id="LyricsDemo" component={LyricsDemo} defaultProps={{seed:20260922,cutSeed:1234}} width={640} height={360} fps={24} durationInFrames={120} />);
`);
await writeFile(path.join(consumer, 'types.tsx'), `import {JizuraCut, JizuraScene, center, pop, wipe, drift, breathe, kasumi, checkerStrip, parseLines, type JizuraSceneProps, type JizuraCutProps} from 'remotion-jizura';
const cuts: JizuraCutProps[] = parseLines('*希望*の朝だ').map(text => ({text}));
const props: JizuraSceneProps = {durationInFrames:60};
export const Example = () => <JizuraScene {...props}>{cuts.map((cut,index) => <JizuraCut key={index} {...cut} layout={center()} enter={pop()} exit={drift()} hold={breathe()} decor={[kasumi(),checkerStrip()]} />)}</JizuraScene>;
wipe({seed:0});
// @ts-expect-error Internal plans are not public exports.
import {prepareScene} from 'remotion-jizura';
// @ts-expect-error Exports prohibit deep internal imports.
import {prepareScene as internal} from 'remotion-jizura/dist/core/scene-plan.js';
// @ts-expect-error Initial API rejects unknown effects.
const bad: JizuraCutProps = {text:'朝', enter:'unknown'};
`);
await writeFile(path.join(consumer, 'tsconfig.json'), JSON.stringify({compilerOptions: {target: 'ES2021', module: 'NodeNext', moduleResolution: 'NodeNext', jsx: 'react-jsx', strict: true, noEmit: true, allowImportingTsExtensions: true, skipLibCheck: true}, include: ['*.tsx']}, null, 2));
for (const file of ['custom-types.tsx','image-effects-types.tsx','catalog-types.tsx','batch-types.tsx']) await cp(path.join(repo, 'tests', file), path.join(consumer, file));
await writeFile(path.join(consumer, 'public-types.tsx'), (await readFile(path.join(repo,'tests/public-types.tsx'),'utf8')).replaceAll("'../src/index.js'", "'remotion-jizura'"));
execFileSync(path.join(consumer, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.json'], {cwd: consumer, stdio: 'pipe'});
await writeFile(path.join(consumer, 'public-import.mjs'), `import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import * as api from 'remotion-jizura';
assert.deepEqual(Object.keys(api).sort(), ['JizuraScene','JizuraCut','JizuraError','defineLayoutEffect','defineMotionEffect','defineDecorEffect','resolveScene', 'sliceGlitch', 'getEffectCatalog', 'searchEffects','parseLines','center','pop','wipe','drift','breathe','kasumi','checkerStrip','mixed','slideLeft','shrink','scatter','jitter','brackets','rings','reticle','radar','starfield','seigaiha','pushIn','handheld','cropMarks','drawBackground','evaluateCamera','spin','fadeStagger','waveIn','wave','orbitSmall','dangle'].sort());
await assert.rejects(import('remotion-jizura/dist/core/scene-plan.js'), e=>e.code==='ERR_PACKAGE_PATH_NOT_EXPORTED');
const catalog=api.getEffectCatalog();
assert.equal(catalog.length,28); assert.equal(catalog.filter(e=>e.autoSelect).length,7);
assert.ok(api.searchEffects({group:'hold',id:'breathe',origin:'builtin'}).some(e=>e.id==='breathe'));
assert.equal(catalog.find(e=>e.group==='image').id,'io.jizura.sliceGlitch');
for(const entry of catalog) for(const field of ['tags','moods','movements','uses','suitability','visual']) assert.equal(field in entry,false);
assert.throws(()=>api.searchEffects({uses:['old']}),/Unknown catalog query field/);
await writeFile(new URL('./catalog-result.json',import.meta.url),JSON.stringify(catalog,null,2));
`);
execFileSync(process.execPath, ['public-import.mjs'], {cwd: consumer, stdio: 'pipe'});
const boundary = {consumer, tarball: path.join(packDir, pack.filename), files, fileCount: files.length, importsChecked,
  installedPath: await realpath(installed), workspaceLink: false, typecheck: true, publicEntry: true, deepImportsRejected: true,
  dependencies: manifest, frames: [], elapsedSeconds: (performance.now()-started)/1000};
await writeFile(path.join(out, 'consumer-result.json'), JSON.stringify(boundary, null, 2));
if (!renderFrames.length) {console.log(JSON.stringify({consumer,fileCount:files.length,importsChecked,typecheck:true,deepImportsRejected:true,frames:0,elapsedSeconds:boundary.elapsedSeconds})); process.exit(0);}
const publicDir = path.join(consumer, 'public'); await mkdir(publicDir);
const assetsDir = await prepareComparisonAssets();
for (const file of ['NotoSansJP.ttf', 'OFL.txt']) await cp(path.join(assetsDir, file), path.join(publicDir, file));
await writeFile(path.join(consumer, 'render.mjs'), `import {writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderStill} from '@remotion/renderer';
const browserExecutable=process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
const serveUrl=await bundle({entryPoint:new URL('./entry.tsx',import.meta.url).pathname,outDir:new URL('./bundle',import.meta.url).pathname,publicDir:new URL('./public',import.meta.url).pathname});
const composition=await selectComposition({serveUrl,id:'LyricsDemo',browserExecutable});
const result=[];
for(const frame of ${JSON.stringify(renderFrames)}) {
  const output=new URL('./frame-'+frame+'.png',import.meta.url).pathname;
  await renderStill({serveUrl,composition,browserExecutable,frame,output,imageFormat:'png',logLevel:'error'});
  const pixels=execFileSync('ffmpeg',['-v','error','-i',output,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:2*1024*1024});
  result.push({frame,rgbaSHA256:createHash('sha256').update(pixels).digest('hex')});
}
await writeFile(new URL('./render-result.json',import.meta.url),JSON.stringify(result,null,2));
`);
const renderLog = execFileSync(process.execPath, ['render.mjs'], {cwd: consumer, encoding: 'utf8', maxBuffer: 4 * 1024 * 1024});
await writeFile(path.join(out, 'consumer-render.log'), renderLog);
const result = JSON.parse(await readFile(path.join(consumer, 'render-result.json'), 'utf8'));
const expected = JSON.parse(await readFile(path.join(repo, 'artifacts/remotion/stage07/scene-result.json'), 'utf8')).exports.rgbaSHA256;
for (const frame of result) assert.equal(frame.rgbaSHA256, expected[frame.frame], `External consumer differs at ${frame.frame}`);
const report = {consumer, tarball: path.join(packDir, pack.filename), files, fileCount: files.length, importsChecked,
  installedPath: await realpath(installed), workspaceLink: false, typecheck: true, publicEntry: true, deepImportsRejected: true,
  dependencies: manifest, frames: result, differentPixels: 0, elapsedSeconds: (performance.now()-started)/1000};
await writeFile(path.join(out, 'consumer-result.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({consumer, fileCount: files.length, importsChecked, typecheck: true, frames: result.length, differentPixels: 0}));
