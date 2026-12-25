import assert from 'node:assert/strict';
import {readFile, writeFile, mkdir, stat, readdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {sourceHref} from './links.mjs';
import {openBrowser} from '@remotion/renderer';
import {demos, routes} from './manifest.mjs';
import {search, pageNumber} from './search.mjs';
import {output, fingerprint, selection, basePath, validateMedia} from './tools.mjs';

const reportDir = path.join(output, '../catalog-site-tests');
const built = JSON.parse(await readFile(path.join(output, 'build.json'), 'utf8'));
const base = built.base;
assert.deepEqual(built.demos.map(demo => demo.key), demos.map(demo => demo.key));
assert.equal(search(built.demos, {q: 'ＰＯＰ'}).length, 1);
assert.equal(search(built.demos, {q: '中央配置'}).length, 1);
assert.equal(search(built.demos, {q: 'glyph wave', origin: 'caller-example'}).length, 1);
for (const group of ['enter', 'hold']) {
  assert.deepEqual(search(built.demos, {group, origin: 'builtin'}).map(d => d.key),
    demos.filter(d => d.group === group && !d.id.startsWith('example.')).map(d => d.key));
}
assert.equal(search(built.demos, {q: 'no-such-motion'}).length, 0);
assert.equal(pageNumber('0', built.demos.length), 1); assert.equal(pageNumber('99', built.demos.length), Math.max(1, Math.ceil(built.demos.length / 12))); assert.equal(pageNumber('NaN', built.demos.length), 1);
assert.throws(() => selection(['--key=unknown'])); assert.throws(() => selection([])); assert.throws(() => basePath('https://other/'));
await assert.rejects(validateMedia({...built, sourceFingerprint: 'different-source'}), /stale media/);
await assert.rejects(validateMedia({...built, demos: [{...built.demos[0], poster: 'media/nonexistent-test.png'}]}), /Missing media/);
for (const demo of built.demos) {
  assert.equal(built.media[demo.key].fingerprint, fingerprint(built, demo));
  assert.notEqual(fingerprint(built, {...demo, frame: demo.frame + 1}), built.media[demo.key].fingerprint, 'Changed representative frame must invalidate media');
  for (const asset of [demo.poster, demo.movie].filter(Boolean)) {
    const bytes = await readFile(path.join(output, asset));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), built.media[demo.key].assets[asset], `Built media hash mismatch: ${asset}`);
  }
  const poster = await readFile(path.join(output, demo.poster));
  assert.equal(poster.readUInt32BE(16), 640); assert.equal(poster.readUInt32BE(20), 360);
  if (demo.movie) {
    const streams = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', path.join(output, demo.movie)], {encoding: 'utf8'})).streams;
    assert.equal(streams.length, 1); assert.equal(streams[0].codec_name, 'h264'); assert.equal(streams[0].pix_fmt, 'yuv420p');
    assert.deepEqual([streams[0].width, streams[0].height, streams[0].r_frame_rate, streams[0].nb_frames], [640, 360, '24/1', '96']);
    execFileSync('ffmpeg', ['-v', 'error', '-threads', '1', '-i', path.join(output, demo.movie), '-f', 'null', '-']);
  }
}
const mime = {'.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.mp4': 'video/mp4', '.ttf': 'font/ttf', '.txt': 'text/plain', '.json': 'application/json', '.svg': 'image/svg+xml'};
let failure = '';
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (!url.pathname.startsWith(base) || (failure && url.pathname.endsWith(failure))) {res.writeHead(404).end(); return;}
    const relative = decodeURIComponent(url.pathname.slice(base.length));
    let file = path.resolve(output, relative || '.');
    if (!file.startsWith(output + path.sep) && file !== output) {res.writeHead(403).end(); return;}
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    const bytes = await readFile(file);
    res.setHeader('Content-Type', mime[path.extname(file)] ?? 'application/octet-stream');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'no-store');
    if (req.headers.range) {
      const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range);
      if (!match) {res.writeHead(416).end(); return;}
      const start = Number(match[1]), end = Math.min(bytes.length - 1, match[2] ? Number(match[2]) : bytes.length - 1);
      if (start > end) {res.writeHead(416).end(); return;}
      res.writeHead(206, {'Content-Range': `bytes ${start}-${end}/${bytes.length}`, 'Content-Length': end - start + 1}).end(bytes.subarray(start, end + 1));
    } else res.writeHead(200, {'Content-Length': bytes.length}).end(bytes);
  } catch {res.writeHead(404).end();}
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const host = `http://127.0.0.1:${server.address().port}`;
await mkdir(reportDir, {recursive: true});
let browser;
const report = {base, sourceRevision: built.sourceRevision, staticPages: 0, checkedLinks: 0, previews: [], bilingualPages: [], failures: [],
  browsers: {chrome: null, otherEngine: 'Not exercised by this runner; Firefox/WebKit playback remains unverified.'}};
try {
  const links = new Set();
  for (const route of [{path: ''}, ...routes()]) {
    const response = await fetch(host + base + route.path); assert.equal(response.status, 200);
    const html = await response.text();
    assert.ok(!html.includes('/catalog-media') && !html.includes('/home/paithiov909') && !html.includes('localhost'));
    if (route.locale) assert.ok(html.includes(`lang="${route.locale}"`));
    for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
      const raw = match[1].replaceAll('&amp;', '&');
      if (raw.startsWith('http') || raw.startsWith('#')) continue;
      const url = new URL(raw, host + base + route.path); if (url.origin === host) links.add(url.href);
    }
    report.staticPages++;
  }
  for (const url of links) {assert.equal((await fetch(url)).status, 200, `Broken static link: ${url}`); report.checkedLinks++;}
  browser = await openBrowser('chrome', {browserExecutable: process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome'});
  const page = await browser.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  await page.setViewport({width: 1280, height: 1000, deviceScaleFactor: 1});
  report.browsers.chrome = await page.evaluate(() => navigator.userAgent);
  async function waitFor(predicate, label, timeout = 20000, ...args) {
    const until = Date.now() + timeout;
    while (true) {
      try {if (await page.evaluate(predicate, ...args)) return;} catch (error) {if (!/Execution context was destroyed|Cannot find context/.test(error.message)) throw error;}
      if (Date.now() > until) {
        const shot = await page._client().send('Page.captureScreenshot', {format: 'png'});
        await writeFile(path.join(reportDir, 'failure.png'), Buffer.from(shot.value.data, 'base64'));
        throw new Error(`Timed out: ${label}: ${await page.evaluate(() => JSON.stringify({controls: document.querySelector('.player-controls')?.innerText, value: document.querySelector('.player-controls input')?.value, alert: document.querySelector('[role=alert]')?.textContent, visibility: document.visibilityState}))}`);
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
  async function goto(route) {
    await page.goto({url: host + base + route, timeout: 30000});
    await waitFor(() => document.documentElement.dataset.siteReady === 'true', 'interactive site shell');
  }
  async function initialNetwork() {
    await new Promise(resolve => setTimeout(resolve, 250));
    const resources = await page.evaluate(() => performance.getEntriesByType('resource').map(item => item.name));
    assert.ok(resources.every(url => !/\.ttf|\.mp4|\/(?:player-|(?:layout|enter|hold|exit|decor|image)--)[^/]*\.js/.test(url)), `Premature demo load: ${resources}`);
  }
  const homeCode = await readFile(new URL('./HomeScene.tsx', import.meta.url), 'utf8');
  for (const locale of ['ja', 'en']) {
    await goto(`${locale}/`); await initialNetwork();
    const home = await page.evaluate(() => ({
      header: [...document.querySelectorAll('.site-header nav a')].map(link => link.textContent),
      eyebrows: [...document.querySelectorAll('.hero .eyebrow, .scene-overview .eyebrow')].map(item => item.textContent),
      remotion: document.querySelector('.hero-description a').href,
      eyebrowLink: !!document.querySelector('.hero .eyebrow a'),
      readme: document.querySelector('.alpha-note a').href,
      start: document.querySelector('.hero-actions > a:last-child').getAttribute('href'),
      section: !!document.querySelector('#scene-and-cut'),
      code: document.querySelector('.home-example code.language-tsx').textContent,
      colored: document.querySelectorAll('.home-example .token').length,
      oldPhrase: document.documentElement.innerHTML.includes('歌詞モーション'),
      categoryText: document.querySelector('.category-section > p').textContent,
    }));
    assert.deepEqual(home.header, ['Overview', 'Motions', 'API reference', locale === 'ja' ? 'English' : 'Japanese']);
    assert.deepEqual(home.eyebrows, ['LYRIC MOTION FOR REMOTION', 'SCENE & CUT']);
    assert.equal(home.remotion, 'https://www.remotion.dev/');
    assert.equal(home.eyebrowLink, false);
    assert.equal(home.readme, 'https://github.com/paithiov909/remotion-jizura/blob/main/README.md');
    assert.equal(home.start, '#scene-and-cut'); assert.ok(home.section);
    assert.equal(home.code, homeCode); assert.ok(home.colored > 20); assert.equal(home.oldPhrase, false);
    assert.ok(!home.categoryText.includes('From layout to image processing.') && !home.categoryText.includes('配置から画像処理まで。'));
    await page.evaluate(() => document.querySelector('.home-example .play-button').click());
    await waitFor(() => !!document.querySelector('.home-example canvas[data-jizura-ready=true]'), 'home Player');
    await page.evaluate(() => document.querySelector('.home-example .player-controls button').click());
    const cutImages = [];
    for (const frame of [24, 72]) {
      await page.evaluate(frame => {
        const input = document.querySelector('.home-example .player-controls input');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, String(frame));
        input.dispatchEvent(new Event('input', {bubbles: true}));
      }, frame);
      await waitFor(frame => document.querySelector('.home-example .player-controls input')?.value === String(frame), `home Cut frame ${frame}`, 20000, frame);
      cutImages.push(await page.evaluate(() => {
        const canvas = document.querySelector('.home-example canvas');
        const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
        let changed = 0;
        for (let i = 0; i < pixels.length; i += 4)
          if (pixels[i] !== pixels[0] || pixels[i + 1] !== pixels[1] || pixels[i + 2] !== pixels[2]) changed++;
        return {changed, image: canvas.toDataURL()};
      }));
    }
    assert.ok(cutImages.every(cut => cut.changed > 100), 'Both home Cuts must draw visible content');
    assert.notEqual(cutImages[0].image, cutImages[1].image, 'Home Cuts must draw different content');
    await page.evaluate(() => document.querySelectorAll('.home-example .player-controls button')[1].click());
    await waitFor(() => Number(document.querySelector('.home-example .player-controls input')?.value) > 0, 'home replay');
    report.previews.push({locale, key: 'home/two-cuts', mode: 'player', initialLoadDeferred: true, playbackAndSeek: true});
  }
  await goto('ja/catalog/'); await initialNetwork();
  assert.equal(await page.evaluate(() => document.querySelectorAll('.motion-card').length), Math.min(12, built.demos.length));
  await goto('ja/catalog/?page=2'); assert.equal(await page.evaluate(() => document.querySelectorAll('.motion-card').length), Math.max(0, Math.min(12, built.demos.length - 12)));
  await goto('ja/catalog/?q=ＰＯＰ&group=enter&origin=builtin');
  assert.equal(await page.evaluate(() => document.querySelectorAll('.motion-card').length), 1);
  await page.evaluate(() => {
    const input = document.querySelector('input[name=q]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, 'no-such-motion');
    input.dispatchEvent(new Event('input', {bubbles: true}));
  });
  await waitFor(() => !!document.querySelector('.empty-results'), 'interactive search');
  assert.ok(await page.evaluate(() => document.querySelector('[data-locale-switch]').href.includes('q=no-such-motion')), 'Alternate language URL must preserve edits even when copied or opened in a new tab');
  await page.evaluate(() => document.querySelector('[data-locale-switch]').click());
  await waitFor(() => document.documentElement.lang === 'en', 'language switch');
  assert.ok(page.url().includes('q=no-such-motion') && page.url().includes('group=enter') && page.url().includes('origin=builtin'));
  for (const locale of ['ja', 'en']) for (const demo of built.demos) {
    console.log(`Checking ${locale}/${demo.key}`);
    await goto(`${locale}/catalog/${demo.key}/`); await initialNetwork();
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-live-demo]').length), 0);
    await page.evaluate(() => document.querySelector('.play-button').click());
    if (demo.mode === 'player') {
      await waitFor(() => !!document.querySelector('canvas[data-jizura-ready=true]') && !!document.querySelector('.player-controls'), demo.key);
      await page.evaluate(() => document.querySelector('.player-controls button').click());
      await page.evaluate(() => {
        const input = document.querySelector('.player-controls input');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '48');
        input.dispatchEvent(new Event('input', {bubbles: true}));
      });
      await waitFor(() => document.querySelector('.player-controls input')?.value === '48', 'seek');
      const pixels = await page.evaluate(() => {
        const canvas = document.querySelector('canvas'); const ctx = canvas.getContext('2d');
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let changed = 0; for (let i = 0; i < data.length; i += 4) if (data[i] !== data[0] || data[i + 1] !== data[1] || data[i + 2] !== data[2]) changed++;
        return changed;
      });
      assert.ok(pixels > 100, `Blank demo: ${demo.key}`);
      await page.evaluate(() => document.querySelectorAll('.player-controls button')[1].click());
      await waitFor(() => Number(document.querySelector('.player-controls input')?.value) > 0, 'replay');
    } else {
      await waitFor(() => document.querySelector('video')?.readyState >= 2 && document.querySelector('video').currentTime > 0, demo.key);
      await page.evaluate(() => {const video = document.querySelector('video'); video.pause(); video.currentTime = 2;});
      await waitFor(() => Math.abs(document.querySelector('video').currentTime - 2) < 0.1, 'video seek');
      const resources = await page.evaluate(() => performance.getEntriesByType('resource').map(item => item.name));
      assert.ok(resources.every(url => !/\.ttf|\/player-/.test(url)), 'Video route loaded a Player or font');
    }
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-live-demo]').length), 1);
    if (demo.mode === 'player') assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').filter(item => /\/player--[^/]*\.js/.test(item.name)).length), 1, 'Only the selected demo module should load');
    assert.equal(await page.evaluate(() => document.querySelectorAll('[role=alert]').length), 0);
    report.previews.push({locale, key: demo.key, mode: demo.mode, initialLoadDeferred: true, playbackAndSeek: true});
  }
  // Capture every bilingual home, catalog, and current detail page for agent review.
  // DOM correspondence is browser evidence. Screenshots require separate visual inspection.
  for (const route of routes().filter(item => ['home', 'catalog', 'detail'].includes(item.kind))) {
    await goto(route.path); await initialNetwork();
    await page.evaluate(async () => {
      document.querySelectorAll('img').forEach(image => {image.loading = 'eager';});
      await Promise.all([...document.images].map(image => image.decode()));
      await document.fonts.ready;
      window.scrollTo(0, 0);
    });
    const demo = built.demos.find(item => item.key === route.key);
    if (demo) {
      const actual = await page.evaluate(() => ({
        name: document.querySelector('h1').textContent,
        description: document.querySelector('.detail-heading > p:not(.eyebrow):not(.detail-badges)').textContent,
        requirements: [...document.querySelectorAll('.detail-columns section:first-child ul:first-of-type li')].map(item => item.textContent),
        limitations: [...document.querySelectorAll('.detail-columns section:first-child ul:nth-of-type(2) li')].map(item => item.textContent),
        note: document.querySelectorAll('.detail-columns section:first-child h2').length === 3 ? document.querySelector('.detail-columns section:first-child > p:last-of-type').textContent : null,
        inputs: JSON.parse(document.querySelector('.input-values').textContent),
        code: document.querySelector('.code-block code').textContent,
        parameters: [...document.querySelectorAll('tbody tr')].map(row => ({key: row.querySelector('code').textContent, description: row.querySelector('td p').textContent})),
        sources: [...document.querySelectorAll('.detail-section ul a')].map(link => link.href),
      }));
      assert.deepEqual(actual, {
        name: demo.name[route.locale], description: demo.description[route.locale],
        requirements: demo.conditions[route.locale], limitations: demo.constraints[route.locale],
        note: demo.note?.[route.locale] ?? null, inputs: demo.input, code: demo.code,
        parameters: Object.entries(demo.metadata.parameters).map(([key, value]) => ({key, description: value.description[route.locale]})),
        sources: demo.metadata.provenance.sources.map(source => sourceHref(source, built.sourceRevision)),
      }, route.path);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Desktop overflow: ${route.path}`);
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    const screenshot = await page._client().send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true, clip: {x: 0, y: 0, width: 1280, height, scale: 1}});
    const file = `${base === '/' ? 'root' : 'subpath'}-review-${route.path.replaceAll('/', '-')}.png`;
    await writeFile(path.join(reportDir, file), Buffer.from(screenshot.value.data, 'base64'));
    report.bilingualPages.push({path: route.path, screenshot: file, canonicalFields: !!demo});
  }
  // Recover from a real video HTTP error and from a real font fetch failure.
  for (const suffix of ['image--io.jizura.sliceGlitch.mp4', 'NotoSansJP.ttf']) {
    failure = suffix;
    await goto(suffix.endsWith('.mp4') ? 'en/catalog/image/io.jizura.sliceGlitch/' : 'ja/catalog/enter/pop/');
    await page.evaluate(() => document.querySelector('.play-button').click());
    await waitFor(() => !!document.querySelector('[role=alert]'), `failure fallback ${suffix}`);
    assert.equal(await page.evaluate(() => document.querySelectorAll('[data-live-demo]').length), 0);
    failure = '';
    await page.evaluate(() => document.querySelector('.play-button').click());
    await waitFor(() => !!document.querySelector('[data-live-demo]') && !document.querySelector('[role=alert]'), 'retry');
    if (suffix.endsWith('.ttf')) await waitFor(() => !!document.querySelector('canvas[data-jizura-ready=true]'), 'font retry');
    report.failures.push({suffix, posterRetained: true, retry: true});
  }
  const playerChunk = (await readdir(path.join(output, 'assets'))).find(file => /^player-[^-]/.test(file) && file.endsWith('.js'));
  assert.ok(playerChunk);
  failure = playerChunk;
  await goto('en/catalog/enter/pop/');
  await page.evaluate(() => document.querySelector('.play-button').click());
  await waitFor(() => !!document.querySelector('[role=alert]'), 'module failure');
  assert.equal(await page.evaluate(() => document.querySelectorAll('[data-live-demo]').length), 0);
  failure = '';
  await page.evaluate(() => document.querySelector('.play-button').click());
  await waitFor(() => document.documentElement.dataset.siteReady === 'true' && !document.querySelector('[role=alert]'), 'reload after module failure');
  await page.evaluate(() => document.querySelector('.play-button').click());
  await waitFor(() => !!document.querySelector('canvas[data-jizura-ready=true]'), 'module recovery');
  report.failures.push({suffix: playerChunk, posterRetained: true, recovery: 'reload'});
  await goto('en/catalog/decor/brackets/?q=brackets');
  await page.evaluate(() => document.querySelector('[data-locale-switch]').click());
  await waitFor(() => document.documentElement.lang === 'ja', 'detail language switch');
  assert.ok(page.url().includes('/ja/catalog/decor/brackets/?q=brackets'));
  await page.setViewport({width: 390, height: 844, deviceScaleFactor: 1});
  for (const route of ['ja/', 'en/catalog/', 'ja/catalog/enter/pop/']) {
    await goto(route);
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `Mobile overflow: ${route}`);
    const shot = await page._client().send('Page.captureScreenshot', {format: 'png', ...(route === 'ja/' ? {
      captureBeyondViewport: true,
      clip: {x: 0, y: 0, width: 390, height: await page.evaluate(() => document.documentElement.scrollHeight), scale: 1},
    } : {})});
    await writeFile(path.join(reportDir, `${base === '/' ? 'root' : 'subpath'}-${route.replaceAll('/', '-')}-mobile.png`), Buffer.from(shot.value.data, 'base64'));
  }
  await page.setViewport({width: 1280, height: 1000, deviceScaleFactor: 1}); await goto('ja/');
  await page.evaluate(() => window.scrollTo(0, 0));
  const shot = await page._client().send('Page.captureScreenshot', {format: 'png'});
  await writeFile(path.join(reportDir, `${base === '/' ? 'root' : 'subpath'}-home.png`), Buffer.from(shot.value.data, 'base64'));
  await goto('ja/catalog/enter/pop/');
  await page.evaluate(() => document.querySelector('.play-button').focus());
  assert.ok(await page.evaluate(() => document.activeElement.matches('.play-button') && getComputedStyle(document.activeElement).outlineStyle !== 'none'));
  await page._client().send('Input.dispatchKeyEvent', {type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r', unmodifiedText: '\r'});
  await page._client().send('Input.dispatchKeyEvent', {type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13});
  await waitFor(() => !!document.querySelector('canvas[data-jizura-ready=true]'), 'keyboard activation');
  await waitFor(() => Number(document.querySelector('.player-controls input')?.value) > 0, 'initial keyboard playback');
  await page.evaluate(() => {
    document.querySelector('.player-controls button').click();
    const input = document.querySelector('.player-controls input');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(input, '48');
    input.dispatchEvent(new Event('input', {bubbles: true})); input.focus();
  });
  await waitFor(() => document.querySelector('.player-controls input')?.value === '48' && document.querySelector('.player-controls button')?.textContent === '再生', 'keyboard seek setup');
  await page._client().send('Input.dispatchKeyEvent', {type: 'keyDown', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39});
  await page._client().send('Input.dispatchKeyEvent', {type: 'keyUp', key: 'ArrowRight', code: 'ArrowRight', windowsVirtualKeyCode: 39});
  await waitFor(() => document.querySelector('.player-controls input')?.value === '49', 'keyboard arrow seek');
  await writeFile(path.join(reportDir, `${base === '/' ? 'root' : 'subpath'}-result.json`), JSON.stringify(report, null, 2));
  console.log(`Site: ${report.staticPages} pages, ${report.checkedLinks} links, ${built.demos.filter(d => d.mode === 'player').length} Players + ${built.demos.filter(d => d.mode === 'video').length} videos, deferred requests, search/i18n, failure/retry, mobile and keyboard; base=${base}.`);
} finally {if (browser) await browser.close({silent: true}); await new Promise(resolve => server.close(resolve));}
