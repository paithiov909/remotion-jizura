import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
// Fixed drawing/media only. Replaces the retired stage08 editing UI checks.
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {openBrowser, selectComposition, renderStill, renderMedia} from '@remotion/renderer';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import path from 'node:path';

const names = ['center', 'pop', 'wipe', 'drift', 'breathe', 'kasumi', 'checkerStrip', 'combined', 'edited'];
const args = process.argv.slice(2);
if (args.some(a => a !== '--stills-only' && !a.startsWith('--candidate='))) throw new Error('Use --candidate=ID[,ID] and/or --stills-only');
const selected = args.find(a => a.startsWith('--candidate='))?.slice(12).split(',') ?? names;
assert.ok(selected.length && selected.every(n => names.includes(n)), 'Unknown fixed drawing candidate');
const repo = path.resolve(import.meta.dirname, '..'), out = path.join(repo, 'artifacts/remotion/stage08');
const publicDir = await prepareComparisonAssets();
const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
const fontSHA256 = createHash('sha256').update(await readFile(path.join(publicDir, 'NotoSansJP.ttf'))).digest('hex');
assert.equal(fontSHA256, 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f');
await mkdir(out, {recursive: true});
const serveUrl = await bundle({entryPoint: path.join(repo, 'examples/studio-entry.tsx'), outDir: path.join(out, 'samples-bundle'), publicDir});
const browser = await openBrowser('chrome', {browserExecutable});
try {
  const common = {serveUrl, browserExecutable, puppeteerInstance: browser, logLevel: 'error'};
  const report = {scope: 'Fixed drawing exports; no review UI, source saving, or approval', fontSHA256, candidates: []};
  for (const candidate of selected) {
    const inputProps = {candidate};
    const composition = await selectComposition({...common, id: 'ReviewWorkbench', inputProps});
    const options = {...common, composition, inputProps};
    const frame = candidate === 'drift' ? 52 : candidate === 'pop' || candidate === 'wipe' ? 6 : 24;
    await renderStill({...options, frame, output: path.join(out, `sample-${candidate}-${frame}.png`), imageFormat: 'png'});
    let movie = null;
    if (!args.includes('--stills-only')) {
      const file = path.join(out, `${candidate}.mp4`);
      await renderMedia({...options, outputLocation: file, frameRange: [0, 59], concurrency: 1, codec: 'h264', crf: 1, pixelFormat: 'yuv444p'});
      const metadata = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate,nb_frames', '-of', 'json', file], {encoding: 'utf8'})).streams[0];
      assert.deepEqual([metadata.width, metadata.height, metadata.r_frame_rate, metadata.nb_frames], [640, 360, '24/1', '60']);
      execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', file, '-f', 'null', '-']);
      movie = {file: path.basename(file), ...metadata, concurrency: 1, fullyDecoded: true, lossless: false};
    }
    report.candidates.push({candidate, inputProps, frame, movie});
  }
  await writeFile(path.join(out, 'catalog-samples-result.json'), JSON.stringify(report, null, 2) + '\n');
  console.log(`Fixed drawing samples: ${selected.join(', ')}; movies=${!args.includes('--stills-only')}`);
} finally {await browser.close({silent: true});}
