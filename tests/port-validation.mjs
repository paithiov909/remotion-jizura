import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
// Case-driven development harness. Never writes accepted baselines.
import assert from 'node:assert/strict';
import {build} from 'vite';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderFrames, renderMedia} from '@remotion/renderer';
import {createServer} from 'node:http';
import {readFile, mkdir, mkdtemp, writeFile, readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';
import {portCases, getPortCase, sceneDuration} from './port-cases.ts';
import {requirePixels, requireResolvedProps} from './port-metrics.mjs';

const flags = Object.fromEntries(process.argv.slice(2).map(arg => {
  const match = /^--(case|effect|batch|all|plan|compare-to|inject|list|stills-only|output)(?:=(.+))?$/.exec(arg);
  if (!match) throw new Error(`Unknown option ${arg}`);
  if (['case', 'effect', 'batch', 'compare-to', 'inject', 'output'].includes(match[1]) && !match[2]) throw new Error(`Missing value ${arg}`);
  if (['all','plan','list','stills-only'].includes(match[1]) && match[2]) throw new Error(`Unexpected value ${arg}`);
  return [match[1], match[2] ?? true];
}));
const effectPresets = {center: ['center'], pop: ['pop'], wipe: ['wipe'], drift: ['drift'], breathe: ['breathe'],
  kasumi: ['kasumi'], checkerStrip: ['checker'], mixed: ['mixed'], slideLeft: ['slideLeft'], shrink: ['shrink'], scatter: ['scatter'],
  wave: ['wave'], orbitSmall: ['orbitSmall'], dangle: ['dangle'],
  spin: ['spin'], fadeStagger: ['fadeStagger'], waveIn: ['waveIn'],
  rings: ['rings'], reticle: ['reticle'], radar: ['radar'], cropMarks: ['cropMarks'], handheld: ['handheld'], pushIn: ['pushIn'], starfield: ['starfield'], seigaiha: ['seigaiha'],
  jitter: ['jitter'], brackets: ['brackets','brackets-pop'], offsetLines: ['custom'], glyphWave: ['custom'], boxRule: ['custom']};
const effectsFor = spec => spec.kind === 'image'
  ? [...(spec.image.mode !== 'standard' ? ['sliceGlitch'] : []), ...(spec.image.mode !== 'glitch' ? ['blur'] : [])]
  : Object.entries(effectPresets).filter(([,presets]) => presets.includes(spec.preset)).map(([id]) => id);
// Historical batches are bounded; a new case never silently expands them.
const batchIds = {
  initial: ['center','pop','wipe','drift','breathe','kasumi','checker','combined','long-wide','multiline-tall','latin','one-frame','bounds-low','bounds-high','quantized'],
  caller: ['custom','custom-low','custom-high'],
  native: ['image-glitch','image-standard','image-combined','image-reverse','image-independent'],
  stage13: ['mixed','mixed-nine','mixed-ten','mixed-sixteen','mixed-portrait','mixed-low','mixed-high','slideLeft','slide-single','slide-multiline','batch-one-frame','shrink','jitter','jitter-high','jitter-zero','jitter-quantized','brackets','brackets-low','brackets-high','batch','mixed-breathe-shrink'],
};
if (flags.list || !Object.keys(flags).length) {
  console.log('Individual drawing/source comparisons; build first. Select --case=ID[,ID], --effect=ID[,ID], --batch=initial|stage13|caller|native, or --all.\n'+
    portCases.map(c => `${c.id}\t${c.kind}/${c.preset}\t${effectsFor(c).join(',') || 'case-only combination'}\t${c.reason}`).join('\n'));
  process.exit(0);
}
if (['case','effect','batch','all'].filter(k=>flags[k]).length !== 1) throw new Error('Choose exactly one target selector; use --list');
let selected;
if (flags.case) selected = [...new Set(flags.case.split(','))].map(getPortCase);
else if (flags.effect) {
  const ids = flags.effect.split(',');
  for (const id of ids) if (![...Object.keys(effectPresets),'sliceGlitch','blur'].includes(id)) throw new Error(`Unknown effect ${id}`);
  selected = portCases.filter(c=>effectsFor(c).some(id=>ids.includes(id)));
} else if (flags.batch) {const ids = batchIds[flags.batch]; if (!ids) throw new Error(`Unknown batch ${flags.batch}`); selected = ids.map(getPortCase);}
else selected = portCases;
if (!selected.length) throw new Error('No cases selected');
const started = performance.now();
console.log(`Selected drawing cases (${selected.length}): ${selected.map(c=>c.id).join(',')}`);
if (flags.plan) process.exit(0);
if (flags.inject && !['pixels', 'parameter', 'empty', 'stale-props'].includes(flags.inject)) throw new Error('Unknown injection');
const repo = path.resolve(import.meta.dirname, '..'), parent = flags.output ? path.resolve(flags.output) : path.join(repo, 'artifacts/remotion/stage12');
const publicDir = await prepareComparisonAssets();
const font = await readFile(path.join(publicDir, 'NotoSansJP.ttf'));
const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
const backends = {text: {gl: null}, image: {gl: 'swangle'}};
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const fontSHA256 = hash(font);
assert.equal(fontSHA256, 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f', 'Comparison font changed; do not silently adopt a new environment');
await mkdir(parent, {recursive: true});
const out = await mkdtemp(path.join(parent, 'run-'));
console.log(`Port evidence: ${out}`);
const json = (file, data) => writeFile(file, JSON.stringify(data, null, 2) + '\n');
const rgba = file => execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', file, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], {maxBuffer: 8 * 1024 * 1024});
const relative = file => path.relative(out, file);
const report = {status: 'running', selection: {flags, caseIds: selected.map(c=>c.id)}, injection: flags.inject ?? null, startedAt: new Date().toISOString(), cases: [],
  comparisonKinds: {legacy: 'informational, adapted retained source; equality is not required',
    repeat: 'same new implementation, raw exact; recorded comparison, no adoption gate', visual: 'different case conditions; no cross-condition pixel gate'},
  implementation: {status: 'running'}, catalogIntake: {status: 'not-requested'}, agentVisual: {status: 'uninspected'}};
const previous = flags['compare-to'] ? JSON.parse(await readFile(path.join(path.resolve(flags['compare-to']), 'result.json'), 'utf8')) : null;
let browser, server, page, stage = 'build';
try {
  await build({configFile: false, root: repo, publicDir: false, logLevel: 'warn', define: {'process.env.NODE_ENV': '"development"'},
    build: {outDir: path.join(out, 'preview'), emptyOutDir: true, lib: {entry: path.join(repo, 'tests/port-entry.jsx'), formats: ['iife'], name: 'PortValidation', fileName: () => 'test.js'}}});
  const source = await readFile(path.join(out, 'preview/test.js'));
  server = createServer((req, res) => {
    if (req.url === '/NotoSansJP.ttf') {res.setHeader('Content-Type', 'font/ttf'); res.end(font);}
    else if (req.url === '/test.js') {res.setHeader('Content-Type', 'text/javascript; charset=utf-8'); res.end(source);}
    else {res.setHeader('Content-Type', 'text/html; charset=utf-8'); res.end('<!doctype html><meta charset="utf-8"><style>body{margin:0}</style><body><script src="/test.js"></script>');}
  });
  await new Promise((resolve, reject) => {server.once('error', reject); server.listen(0, '127.0.0.1', resolve);});
  const errors = []; report.browserErrors = errors;
  let currentKind;
  async function ensurePreview(kind) {
    if (currentKind === kind) return;
    if (browser) await browser.close({silent: true});
    currentKind = kind;
    browser = await openBrowser('chrome', {browserExecutable, chromiumOptions: backends[kind]});
    page = await browser.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
    page.on('pageerror', error => errors.push(String(error)));
    await page.setViewport({width: 1280, height: 900, deviceScaleFactor: 2});
    stage = 'preview-initialize';
    await page.goto({url: `http://127.0.0.1:${server.address().port}`, timeout: 30000});
    await page.evaluate(async () => {
      for (let i = 0; i < 200; i++) {if (typeof window.runPortCase === 'function') return; await new Promise(r => setTimeout(r, 25));}
      throw new Error('Port preview entry did not initialize');
    });
  }
  await ensurePreview(selected[0].kind);
  const versions = {};
  for (const name of ['react', 'remotion', '@remotion/effects']) versions[name] = JSON.parse(await readFile(path.join(repo, 'node_modules', name, 'package.json'), 'utf8')).version;
  report.environment = {node: process.version, browser: await page.evaluate(() => navigator.userAgent), versions,
    platform: process.platform, arch: process.arch, fontSHA256, font: {family: 'Noto Sans JP', weight: 700, style: 'normal'},
    previewDPR: 2, pixelDensity: 1, backends, browserExecutable};
  report.sources = [];
  for (const file of ['port-cases.ts', 'port-model.tsx', 'port-entry.jsx', 'port-composition.tsx', 'port-metrics.mjs', 'port-validation.mjs', 'effect-reference.jsx', 'batch-gates.jsx']) {
    report.sources.push({file: `tests/${file}`, sha256: hash(await readFile(path.join(import.meta.dirname, file)))});
  }
  for (const file of ['src/canvas/center.ts', 'src/canvas/center-definition.ts', 'src/canvas/mixed-definition.ts', 'src/effects/definition.ts', 'src/effects/builtin-definitions.ts', 'src/effects/catalog-adapters.ts', 'src/effects/decor-definitions.ts', 'src/effects/motion-definitions.ts', 'src/effects/declarations.ts', 'src/core/frame.ts', 'src/catalog.ts', 'src/effects/slice-glitch.ts', 'src/canvas/mixed.ts', 'src/canvas/effect-frame.ts', 'src/effects/motion.ts', 'src/effects/motion-enter.ts', 'src/effects/motion-hold.ts', 'src/effects/decor.ts', 'src/effects/batch-schema.ts', 'legacy/jizura/effects/core/layouts.ts', 'legacy/jizura/effects/core/animation.ts', 'legacy/jizura/effects/core/decor.ts', 'legacy/jizura/effects/packs/enter.ts', 'legacy/jizura/effects/packs/exit.ts', 'legacy/jizura/effects/packs/exitB.ts']) report.sources.push({file, sha256: hash(await readFile(path.join(repo, file)))});
  if (previous) {
    assert.equal(previous.status, 'passed', 'Previous run incomplete');
    assert.deepEqual(previous.environment, report.environment, 'Regression environment differs; use visual assessment for different conditions');
  }
  stage = 'bundle';
  const serveUrl = await bundle({entryPoint: path.join(repo, 'tests/port-composition.tsx'), outDir: path.join(out, 'bundle'), publicDir});
  // Only one browser is active; text/default and image/swangle run sequentially.
  for (const spec of selected) {
    const caseStarted = performance.now();
    await ensurePreview(spec.kind);
    const common = {serveUrl, browserExecutable, chromiumOptions: backends[spec.kind], puppeteerInstance: browser, logLevel: 'error'};
    const select = async inputProps => {
      const composition = await selectComposition({...common, id: 'PortCase', inputProps});
      requireResolvedProps(composition, inputProps);
      const inputCase = getPortCase(inputProps.caseId);
      assert.deepEqual([composition.width, composition.height, composition.fps, composition.durationInFrames], [inputCase.width, inputCase.height, inputCase.fps, sceneDuration(inputCase) + 1]);
      return composition;
    };
    stage = `${spec.id}:browser`;
    const dir = path.join(out, spec.id); await mkdir(dir);
    await json(path.join(dir, 'case.json'), spec);
    const record = await page.evaluate((id, injection) => window.runPortCase(id, injection), spec.id, flags.inject);
    record.chromiumOptions = backends[spec.kind];
    if (previous) assert.deepEqual(previous.cases.find(c => c.id === spec.id)?.prepared, record.prepared, 'Regression resolved configuration differs');
    assert.deepEqual(errors, [], 'Unexpected browser errors');
    record.sourceComparisons.forEach(diff => {diff.acceptance = 'informational';});
    const captures = [...record.images, ...record.references.map(im => ({...im, reference: true}))];
    delete record.images; delete record.references;
    record.artifacts = [];
    for (const im of captures) {
      const name = `${im.reference ? 'legacy' : 'preview'}-${im.edit ? 'edit-' : ''}${im.frame}.png`, file = path.join(dir, name);
      await writeFile(file, Buffer.from(im.png.split(',')[1], 'base64'));
      record.artifacts.push({...im, png: undefined, file: relative(file)});
    }
    await json(path.join(dir, 'browser.json'), record);
    const inputProps = {caseId: spec.id, edit: false};
    await json(path.join(dir, 'input.json'), inputProps);
    const restoredInput = JSON.parse(await readFile(path.join(dir, 'input.json'), 'utf8'));
    const composition = await select(restoredInput), exports = [];
    const options = {...common, composition, inputProps: restoredInput, imageFormat: 'png'};
    const acquisition = spec.kind === 'image' || spec.background === null ? 'canvas-screenshot' : 'raw';
    stage = `${spec.id}:export`;
    for (const frame of record.frames) {
      const file = path.join(dir, `export-${frame}.png`);
      await renderStill({...options, frame, output: file});
      const actual = rgba(file), preview = rgba(path.join(dir, `preview-${frame}.png`));
      const diff = requirePixels(actual, preview, acquisition, `${spec.id}/${frame}`);
      exports.push({frame, file: relative(file), rgbaSHA256: hash(actual), acquisition, ...diff});
      if (previous) {
        const old = previous.cases.find(entry => entry.id === spec.id);
        assert.ok(old, `Missing previous case ${spec.id}`); assert.deepEqual(old.spec, spec, 'Regression input changed');
        const baseline = old.exports.find(entry => entry.frame === frame);
        assert.ok(baseline, `Missing previous frame ${frame}`);
        requirePixels(actual, rgba(path.join(path.resolve(flags['compare-to']), baseline.file)), 'raw', `repeat ${spec.id}/${frame}`);
      }
    }
    const editedInput = {...inputProps, edit: true}; await json(path.join(dir, 'edited-input.json'), editedInput);
    const editedComposition = await select(editedInput);
    // Negative gates exercise stale metadata and a REAL export with stale props.
    assert.throws(() => requireResolvedProps(composition, editedInput), /Stale Composition/);
    const staleFile = path.join(dir, 'stale-props-negative.png');
    await renderStill({...options, inputProps: editedInput, frame: record.anchor, output: staleFile});
    const editedPreview = rgba(path.join(dir, `preview-edit-${record.anchor}.png`));
    assert.throws(() => requirePixels(rgba(staleFile), editedPreview, acquisition, 'stale-props real PNG'), /Pixel mismatch/);
    if (flags.inject === 'stale-props') requireResolvedProps(composition, editedInput);
    const editedFile = path.join(dir, 'edited-export.png');
    await renderStill({...options, composition: editedComposition, inputProps: editedInput, frame: record.anchor, output: editedFile});
    const editedDiff = requirePixels(rgba(editedFile), editedPreview, acquisition, 'resolved edited PNG');
    assert.notEqual(hash(rgba(editedFile)), exports.find(entry => entry.frame === record.anchor).rgbaSHA256, 'Edited export stayed unchanged');
    const panels = [path.join(dir, `preview-${record.anchor}.png`),
      ...(spec.legacy ? [path.join(dir, `legacy-${record.anchor}.png`)] : []), path.join(dir, `export-${record.anchor}.png`), editedFile];
    const comparisonFile = path.join(dir, 'comparison.png');
    execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', ...panels.flatMap(file => ['-i', file]),
      '-filter_complex', `hstack=inputs=${panels.length}`, '-frames:v', '1', comparisonFile]);
    let parallel = null;
    if (spec.parallel) {
      stage = `${spec.id}:parallel`; const dirs = [];
      for (const concurrency of [1, 2]) {
        const outputDir = path.join(dir, `frames-${concurrency}`);
        await renderFrames({...options, outputDir, frameRange: [0, sceneDuration(spec)], concurrency});
        const files = (await readdir(outputDir)).filter(f => f.endsWith('.png')).sort();
        assert.equal(files.length, sceneDuration(spec) + 1); dirs.push(files.map(file => path.join(outputDir, file)));
      }
      for (let f = 0; f < dirs[0].length; f++) {
        requirePixels(rgba(dirs[0][f]), rgba(dirs[1][f]), 'raw', `parallel ${f}`);
        const expected = exports.find(entry => entry.frame === f);
        if (expected) requirePixels(rgba(dirs[0][f]), rgba(path.join(out, expected.file)), 'raw', `parallel anchor ${f}`);
      }
      parallel = {frames: dirs[0].length, concurrency: [1, 2], differentPixels: 0};
    }
    let video = null;
    if (spec.video && !flags['stills-only']) {
      stage = `${spec.id}:video`; const file = path.join(dir, 'review.mp4');
      await renderMedia({...common, composition, inputProps, outputLocation: file, frameRange: [0, sceneDuration(spec) - 1],
        concurrency: 1, codec: 'h264', crf: 1, pixelFormat: 'yuv444p'});
      const stream = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames,duration', '-of', 'json', file], {encoding: 'utf8'})).streams[0];
      assert.deepEqual([stream.width, stream.height, stream.r_frame_rate, Number(stream.nb_frames)], [spec.width, spec.height, `${spec.fps}/1`, sceneDuration(spec)]);
      const decoded = execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', file, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], {maxBuffer: spec.width * spec.height * 3 * sceneDuration(spec) + 1024 * 1024});
      assert.equal(decoded.length, spec.width * spec.height * 3 * sceneDuration(spec));
      const sampleFrames = record.frames.filter(f => f < sceneDuration(spec));
      const selection = sampleFrames.map(f => `eq(n\\,${f})`).join('+');
      execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', file, '-vf',
        `select=${selection},scale=320:-1,tile=${sampleFrames.length}x1`, '-frames:v', '1', path.join(dir, 'filmstrip.png')]);
      video = {file: relative(file), ...stream, concurrency: 1, fullyDecoded: true, lossless: false, pixelEqualityClaimed: false,
        sampleFrames, filmstrip: relative(path.join(dir, 'filmstrip.png')),
        alpha: spec.background === null ? 'H264 composites transparent pixels; inspect PNG alpha separately' : 'opaque case'};
    }
    report.cases.push({...record, elapsedSeconds: (performance.now()-caseStarted)/1000, exports, comparison: {file: relative(comparisonFile), panels: ['preview', ...(spec.legacy ? ['legacy'] : []), 'export', 'edited-export'], frame: record.anchor},
      edited: {inputProps: editedInput, file: relative(editedFile), ...editedDiff},
      negativeGates: {staleResolvedProps: true, staleRenderedPNG: true}, parallel, video,
      repeatComparison: previous ? {directory: path.resolve(flags['compare-to']), frames: exports.length, differentPixels: 0, status: 'technical comparison; baseline adoption is separate'} : null});
    await json(path.join(out, 'result.json'), report);
    console.log(`${spec.id}: ${exports.length} PNG, edit/restore/negative gates passed${parallel ? ', parallel 1/2 passed' : ''}${video ? ', video decoded' : ''}`);
  }
  const ordered = report.cases.find(c => c.id === 'image-combined'), reversed = report.cases.find(c => c.id === 'image-reverse');
  if (ordered && reversed) {
    assert.notEqual(ordered.exports.find(e => e.frame === ordered.anchor).rgbaSHA256,
      reversed.exports.find(e => e.frame === reversed.anchor).rgbaSHA256, 'Changing image effect order did not reach rendering');
    report.imageOrder = {cases: [ordered.id, reversed.id], frame: ordered.anchor, visiblyDifferentPixels: true};
  }
  report.status = 'passed'; report.completedAt = new Date().toISOString();
  report.elapsedSeconds = (performance.now() - started) / 1000;
  report.implementation.status = 'technical-passed';
  await json(path.join(out, 'result.json'), report);
  await json(path.join(out, 'handoff.json'), {technicalReport: 'result.json',
    implementation: {status: 'technical-passed', cases: selected.map(c=>c.id)},
    agentVisual: {status: 'uninspected', artifacts: [], findings: []},
    catalogIntake: {status: 'not-requested', batchId: null, entries: [], limitations: []},
    laterFeedback: {status: 'none', issues: []}});
  console.log(`Passed ${report.cases.length} selected cases in ${report.elapsedSeconds.toFixed(2)}s; catalog intake is separate: ${out}/handoff.json`);
} catch (error) {
  report.status = 'failed'; report.implementation.status = 'failed'; report.failure = {stage, message: String(error), stack: error.stack};
  if (page) {
    try {
      const diagnostic = await page.evaluate(() => window.portFailure);
      if (diagnostic) {
        for (const key of ['expected', 'actual']) {
          const file = path.join(out, `failure-${key}.png`);
          await writeFile(file, Buffer.from(diagnostic[key].split(',')[1], 'base64')); diagnostic[key] = relative(file);
        }
        report.failure.diagnostic = diagnostic;
      }
    } catch { /* Keep the original failure if the browser itself is unavailable. */ }
  }
  await json(path.join(out, 'result.json'), report); console.error(`FAILED ${stage}; inspect ${out}/result.json`); throw error;
} finally {
  if (browser) await browser.close({silent: true});
  if (server?.listening) await new Promise(resolve => server.close(resolve));
}
