import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';
// Focused task15 checks against the real Vite routes and Studio registration.
import assert from 'node:assert/strict';
import {createServer as createViteServer} from 'vite';
import {bundle} from '@remotion/bundler';
import {openBrowser, getCompositions} from '@remotion/renderer';
import {mkdir, writeFile} from 'node:fs/promises';
import path from 'node:path';

const repo = path.resolve(import.meta.dirname, '..'), out = path.join(repo, 'artifacts/remotion/stage15/routes');
await mkdir(out, {recursive: true});
const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
const chromiumOptions = {gl: 'swangle'};
const server = await createViteServer({configFile: path.join(repo, 'examples/player/vite.config.mjs'), server: {host: '127.0.0.1', port: 0}});
let browser;
try {
  await server.listen();
  browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  const page = await browser.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  await page.setViewport({width: 1280, height: 1000, deviceScaleFactor: 1});
  const errors = []; page.on('pageerror', error => errors.push(String(error)));
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const routes = [];
  for (const query of ['', '?review', '?review-loop', '?custom', '?image-effects&mode=standard', '?batch&candidate=mixed', '?catalog&effect=hold%2Fbreathe']) {
    await page.goto({url: base + '/' + query, timeout: 30000});
    await page.evaluate(async () => {
      for (let i = 0; i < 1500; i++) {
        if (document.querySelector('canvas[data-jizura-ready="true"]')) return;
        await new Promise(resolve => setTimeout(resolve, 20));
      }
      throw new Error('Player route preparation timeout');
    });
    const state = await page.evaluate(() => ({
      text: document.body.textContent,
      allReady: [...document.querySelectorAll('[data-jizura-ready]')].every(el => el.dataset.jizuraReady === 'true'),
      effects: [...document.querySelectorAll('[data-effect]')].map(el => el.dataset.effect),
      selected: document.querySelector('article h2')?.textContent,
      declaredFont: document.querySelector('canvas[data-jizura-ready]')?.dataset.jizuraReady,
    }));
    assert.ok(state.allReady, `Font preparation failed on ${query}`);
    for (const retired of ['設定を保存', '保存設定を読込', '元設定へ復元', '変更前後を比較', '統合比較案', '統合ループ範囲', 'target/reference']) assert.ok(!state.text.includes(retired), `Retired control remains: ${retired}`);
    if (query.startsWith('?catalog')) {assert.equal(state.effects.length, 17); assert.equal(state.selected, '呼吸 / breathe');}
    const file = `${routes.length}.png`;
    const shot = await page._client().send('Page.captureScreenshot', {format: 'png'});
    await writeFile(path.join(out, file), Buffer.from(shot.value.data, 'base64'));
    routes.push({query, allReady: state.allReady, effects: state.effects, selected: state.selected, file});
  }
  assert.deepEqual(errors, []);
  const serveUrl = await bundle({entryPoint: path.join(repo, 'examples/studio-entry.tsx'), outDir: path.join(out, 'bundle'), publicDir: await prepareComparisonAssets()});
  const compositions = await getCompositions(serveUrl, {browserExecutable, chromiumOptions, puppeteerInstance: browser, logLevel: 'error'});
  const ids = compositions.map(c => c.id);
  assert.ok(!ids.some(id => id.startsWith('ReviewLoop') || id.startsWith('Diagnostic')));
  for (const id of ['ReviewWorkbench', 'LyricsDemo', 'CustomEffects', 'ImageEffects', 'FirstEffectBatch']) assert.ok(ids.includes(id));
  await writeFile(path.join(out, 'result.json'), JSON.stringify({routes, compositions: ids, browser: await page.evaluate(() => navigator.userAgent), scope: 'Actual Vite Player routes and browser-evaluated Studio composition registration; no native Save operation'}, null, 2) + '\n');
  console.log(`Routes: ${routes.length} real pages ready; catalog17; retired controls/ReviewLoop absent; Studio${ids.length} compositions.`);
} finally {
  if (browser) await browser.close({silent: true});
  await server.close();
}
