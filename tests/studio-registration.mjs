// Opt-in browser evaluation of the ordinary Studio composition registrations.
import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
import assert from 'node:assert/strict';
import {bundle} from '@remotion/bundler';
import {openBrowser, getCompositions} from '@remotion/renderer';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const repo = path.resolve(import.meta.dirname, '..');
const out = path.join(repo, 'artifacts/remotion/studio-registration');
await mkdir(out, {recursive: true});
const publicDir = await prepareComparisonAssets();
const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
const chromiumOptions = {gl: 'swangle'};
const serveUrl = await bundle({entryPoint: path.join(repo, 'examples/studio-entry.tsx'), outDir: path.join(out, 'bundle'), publicDir});
const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
try {
  const compositions = await getCompositions(serveUrl, {browserExecutable, chromiumOptions, puppeteerInstance: browser, logLevel: 'error'});
  const ids = compositions.map(c => c.id);
  assert.ok(!ids.some(id => id.startsWith('ReviewLoop') || id.startsWith('Diagnostic')));
  for (const id of ['ReviewWorkbench', 'LyricsDemo', 'CustomEffects', 'ImageEffects', 'FirstEffectBatch']) assert.ok(ids.includes(id), `Missing Studio composition: ${id}`);
  await writeFile(path.join(out, 'result.json'), JSON.stringify({compositions: ids, browserExecutable,
    scope: 'Browser-evaluated Studio registration only; no drawings or native Save operation'}, null, 2) + '\n');
  console.log(`Studio registration: ${ids.length} compositions; example fixtures present; ReviewLoop and Diagnostic absent.`);
} finally {await browser.close({silent: true});}
