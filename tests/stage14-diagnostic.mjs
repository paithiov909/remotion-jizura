import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
// Opt-in issue reproduction. Differences are evidence, never a passing tolerance.
import assert from 'node:assert/strict';
import {build} from 'vite';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill} from '@remotion/renderer';
import {createServer} from 'node:http';
import {readFile, writeFile, mkdir, mkdtemp} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {pixelDifference} from './port-metrics.mjs';

const args = process.argv.slice(2);
if (args.some(a => !/^--(candidate|size|frames)=/.test(a))) throw new Error('Use --candidate=original|revised --size=1080|portrait --frames=36,180,224,240');
const option = (key, fallback) => args.find(a => a.startsWith(`--${key}=`))?.split('=')[1] ?? fallback;
const candidate = option('candidate', 'original'), size = option('size', '1080');
const frames = option('frames', '36,180,224,240').split(',').map(Number);
assert.ok(['original', 'revised'].includes(candidate)); assert.ok(['1080', 'portrait'].includes(size));
assert.ok(frames.length && frames.every(f => Number.isSafeInteger(f) && f >= 0 && f < 288));
const [id, width, height] = size === '1080' ? ['Diagnostic1080', 1920, 1080] : ['DiagnosticPortrait', 360, 640];
const repo = path.resolve(import.meta.dirname, '..'), publicDir = await prepareComparisonAssets();
const parent = path.join(repo, 'artifacts/remotion/stage15/diagnostics'); await mkdir(parent, {recursive: true});
const out = await mkdtemp(path.join(parent, 'run-')); console.log(`Diagnostic evidence: ${out}`);
const font = await readFile(path.join(publicDir, 'NotoSansJP.ttf'));
const hash = b => createHash('sha256').update(b).digest('hex');
assert.equal(hash(font), 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f');
const rgba = file => execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', file, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], {maxBuffer: 12 * 1024 * 1024});
const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome', chromiumOptions = {gl: 'swangle'};
let browser, server;
try {
  await build({configFile: false, root: repo, publicDir: false, logLevel: 'warn', define: {'process.env.NODE_ENV': '"development"'},
    build: {outDir: path.join(out, 'preview'), lib: {entry: path.join(repo, 'tests/diagnostics/stage14-browser.jsx'), formats: ['iife'], name: 'Diagnostic', fileName: () => 'test.js'}}});
  const source = await readFile(path.join(out, 'preview/test.js'));
  server = createServer((req, res) => {
    if (req.url === '/NotoSansJP.ttf') {res.setHeader('Content-Type', 'font/ttf'); res.end(font);}
    else if (req.url === '/test.js') {res.setHeader('Content-Type', 'text/javascript'); res.end(source);}
    else {res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><body><script src="/test.js"></script>');}
  });
  await new Promise((resolve, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', resolve);});
  browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  const page = await browser.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  page.on('pageerror', error => console.error(`Diagnostic preview: ${String(error)}`));
  await page.setViewport({width: 2200, height: 1500, deviceScaleFactor: 1});
  await page.goto({url: `http://127.0.0.1:${server.address().port}`, timeout: 30000});
  const mounted = await page.evaluate(async (n, w, h) => {
    for (let i = 0; typeof window.diagnosticMount !== 'function'; i++) {
      if (i >= 250) throw new Error('Diagnostic preview entry failed to initialize');
      await new Promise(resolve => setTimeout(resolve, 20));
    }
    return window.diagnosticMount(n, w, h);
  }, candidate, width, height);
  const inputProps = {input: mounted.input};
  await writeFile(path.join(out, 'props.json'), JSON.stringify(inputProps, null, 2) + '\n');
  const serveUrl = await bundle({entryPoint: path.join(repo, 'tests/diagnostics/stage14-entry.tsx'), outDir: path.join(out, 'bundle'), publicDir});
  const common = {serveUrl, browserExecutable, chromiumOptions, puppeteerInstance: browser, logLevel: 'error'};
  const composition = await selectComposition({...common, id, inputProps});
  assert.deepEqual(composition.props.input, mounted.input);
  const report = {scope: 'Issue reproduction: preview screenshot/export/repeated export and seek+4RAF; no effect-only fps or issue resolution',
    candidate, width, height, fps: 24, DPR: 1, pixelDensity: 1, gl: 'swangle', browser: mounted.browser, node: process.version,
    remotion: JSON.parse(await readFile(path.join(repo, 'node_modules/remotion/package.json'))).version,
    fontSHA256: hash(font), mountReadyMs: mounted.mountReadyMs, resolvedProps: composition.props, samples: []};
  for (const frame of frames) {
    const state = await page.evaluate(f => window.diagnosticSeek(f), frame);
    const preview = path.join(out, `preview-${frame}.png`), exported = path.join(out, `export-${frame}.png`), repeated = path.join(out, `repeat-${frame}.png`);
    const shot = await page._client().send('Page.captureScreenshot', {format: 'png', clip: state.clip});
    await writeFile(preview, Buffer.from(shot.value.data, 'base64'));
    const start = performance.now();
    await renderStill({...common, composition, inputProps, frame, imageFormat: 'png', output: exported});
    await renderStill({...common, composition, inputProps, frame, imageFormat: 'png', output: repeated});
    report.samples.push({frame, seekFourRAFMs: state.seekFourRAFMs, twoExportsMs: performance.now() - start,
      previewExport: pixelDifference(rgba(exported), rgba(preview)), exportRepeat: pixelDifference(rgba(repeated), rgba(exported)), inspection: state.inspection});
  }
  report.sources = await Promise.all(['tests/diagnostics/Stage14Diagnostic.tsx', 'tests/diagnostics/stage14-inputs.tsx', 'tests/diagnostics/stage14-browser.jsx', 'tests/stage14-diagnostic.mjs', 'examples/custom/effects.tsx'].map(async file => ({file, sha256: hash(await readFile(path.join(repo, file)))})));
  await writeFile(path.join(out, 'result.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(JSON.stringify(report.samples.map(({frame, previewExport, exportRepeat, seekFourRAFMs}) => ({frame, previewExport, exportRepeat, seekFourRAFMs}))));
} finally {
  if (browser) await browser.close({silent: true});
  if (server) await new Promise(resolve => server.close(resolve));
}
