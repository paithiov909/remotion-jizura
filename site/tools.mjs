import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile, writeFile, mkdir, readdir, rm, cp, access} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {build, createServer} from 'vite';
import {demos, config, font, assetStem, routes} from './manifest.mjs';
import {messagesFor, inventory, checkTranslations} from './i18n-core.mjs';
import {localized, localizedDemo} from './localize.mjs';
import {rights, demoNotes} from './messages.mjs';
import {demoSource} from './source.mjs';
import {prepareComparisonAssets} from '../scripts/prepare-assets.mjs';

export const repo = path.resolve(import.meta.dirname, '..');
export const cache = path.join(repo, '.cache/catalog-site');
export const output = path.join(repo, 'artifacts/remotion/catalog-site');
const publicDir = path.join(cache, 'public');
export const fontHash = 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const externals = ['react', 'react/jsx-runtime', 'react-dom/server', 'remotion', 'remotion-jizura', '@remotion/player', '@remotion/effects/blur'];
const escapeHtml = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function basePath(value = '/remotion-jizura/') {
  if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(value)) throw new Error('Base must be / or a trailing-slash path such as /remotion-jizura/');
  return value;
}
async function sourceFiles(dir) {
  const items = await readdir(dir, {withFileTypes: true});
  return (await Promise.all(items.map(item => item.isDirectory() ? sourceFiles(path.join(dir, item.name)) : path.join(dir, item.name)))).flat();
}
export async function loadMetadata() {
  await mkdir(cache, {recursive: true});
  await build({configFile: false, logLevel: 'warn', publicDir: false,
    build: {outDir: path.join(cache, 'metadata'), emptyOutDir: true,
      lib: {entry: path.join(repo, 'site/metadata.ts'), formats: ['es'], fileName: () => 'metadata.mjs'},
      rolldownOptions: {external: externals}}});
  const {metadata} = await import(pathToFileURL(path.join(cache, 'metadata/metadata.mjs')).href + `?v=${Date.now()}`);
  return metadata;
}
export async function readTranslations() {
  return JSON.parse(await readFile(path.join(repo, 'site/locales/ja.json'), 'utf8'));
}
export async function translationCheck(metadata = undefined) {
  const messages = messagesFor(metadata ?? await loadMetadata(), demos);
  const count = checkTranslations(messages, await readTranslations());
  console.log(`Site translations: ${count} current required messages.`);
  return messages;
}
export async function extractTranslations(metadata = undefined) {
  const messages = messagesFor(metadata ?? await loadMetadata(), demos);
  const file = path.join(cache, 'i18n-messages.json');
  await writeFile(file, JSON.stringify(inventory(messages, await readTranslations()), null, 2) + '\n');
  console.log(`Site messages: ${Object.keys(messages).length} entries at ${file}. Translations were not changed.`);
  return file;
}
export async function prepare(dev = false) {
  const metadata = await loadMetadata();
  await translationCheck(metadata);
  const customSource = await readFile(path.join(repo, 'examples/custom/effects.tsx'), 'utf8');
  const inputs = [...await sourceFiles(path.join(repo, 'src')), 'site/source.mjs', 'examples/custom/effects.tsx', 'package-lock.json'].map(file => path.resolve(repo, file)).sort();
  const fingerprints = await Promise.all(inputs.map(async file => [path.relative(repo, file), digest(await readFile(file))]));
  const sourceFingerprint = digest(JSON.stringify(fingerprints));
  const sourceRevision = execFileSync('git', ['rev-parse', 'HEAD'], {cwd: repo, encoding: 'utf8'}).trim();
  const version = JSON.parse(await readFile(path.join(repo, 'package.json'), 'utf8')).version;
  const entries = demos.map(demo => {
    const facts = metadata.find(entry => `${entry.group}/${entry.id}` === demo.key);
    assert.ok(facts, `Missing metadata: ${demo.key}`);
    const stem = assetStem(demo.key);
    return {...localizedDemo(demo, facts), rights: localized('demos/rights', rights),
      ...(demoNotes[demo.key] ? {note: localized(`demos/${demo.key}/note`, demoNotes[demo.key])} : {}), code: demoSource(demo, customSource), module: `${demo.mode}--${stem}.tsx`,
      poster: `media/${stem}.png`, ...(demo.mode === 'video' ? {movie: `media/${stem}.mp4`} : {})};
  });
  assert.equal(new Set(entries.map(d => d.key)).size, entries.length);
  for (const demo of entries) {
    assert.ok(Number.isSafeInteger(demo.frame) && demo.frame >= 0 && demo.frame < config.durationInFrames);
    assert.ok(demo.metadata.provenance.sources.length, `Missing source links: ${demo.key}`);
    validateDemoInputs(demo);
    for (const source of demo.metadata.provenance.sources) if (!source.startsWith('https://')) await access(source.startsWith('@') ? fileURLToPath(import.meta.resolve(source)) : path.join(repo, source));
  }
  const data = {...(dev ? {dev} : {}), version, sourceRevision, sourceFingerprint, demos: entries};
  const modules = path.join(cache, 'demos');
  await rm(modules, {recursive: true, force: true}); await mkdir(modules, {recursive: true});
  for (const demo of entries) await writeFile(path.join(modules, demo.module), demo.code);
  const renderEntry = ["import {Composition, registerRoot} from 'remotion';",
    ...entries.map((demo, index) => `import {Demo as Demo${index}} from './demos/${demo.module}';`),
    'const Root = () => <>',
    ...entries.map((demo, index) => `<Composition id="${assetStem(demo.key).replaceAll('.', '-') }" component={Demo${index}} width={640} height={360} fps={24} durationInFrames={96} defaultProps={{}} />`),
    '</>;', 'registerRoot(Root);', ''].join('\n');
  await writeFile(path.join(cache, 'render-entry.tsx'), renderEntry);
  await writeFile(path.join(cache, 'data.json'), JSON.stringify(data));
  return data;
}
export function validateDemoInputs(demo) {
  assert.equal(demo.key, `${demo.group}/${demo.id}`);
  assert.ok(['player', 'video'].includes(demo.mode), `Invalid media mode: ${demo.key}`);
  assert.ok(typeof demo.input.text === 'string' && demo.input.text.trim(), `Missing demo text: ${demo.key}`);
  for (const seed of [demo.input.seed, demo.input.effectSeed]) assert.ok(Number.isSafeInteger(seed) && seed >= 0 && seed <= 0xffffffff, `Invalid demo seed: ${demo.key}`);
  assert.deepEqual(demo.input.params, demo.params);
  for (const [key, value] of Object.entries(demo.params)) {
    const field = demo.metadata.parameters[key];
    assert.ok(field, `Unknown demo parameter: ${demo.key}/${key}`);
    const valid = field.type === 'number' ? typeof value === 'number' && Number.isFinite(value) &&
      (field.bounds === 'editor' || (value >= field.min && value <= field.max && (!field.exclusiveMax || value < field.max))) &&
      (!field.integer || Number.isSafeInteger(value)) : field.type === 'boolean' ? typeof value === 'boolean' : field.values.includes(value);
    assert.ok(valid, `Invalid demo input: ${demo.key}/${key}`);
  }
  for (const [key, field] of Object.entries(demo.metadata.parameters))
    if (field.required) assert.ok(Object.hasOwn(demo.params, key), `Missing demo input: ${demo.key}/${key}`);
}
export const fingerprint = (data, demo) => digest(JSON.stringify({source: data.sourceFingerprint, config, input: demo.input, frame: demo.frame,
  code: demo.code, mode: demo.mode, fontHash, encoding: {codec: 'h264', pixelFormat: 'yuv420p', crf: 20, audio: false, colorSpace: demo.movie ? 'bt709' : undefined, imageFormat: demo.movie ? 'png' : undefined}}));
async function readRecords() {
  try {return JSON.parse(await readFile(path.join(cache, 'media.json'), 'utf8'));}
  catch (error) {if (error.code !== 'ENOENT') throw error; return {};}
}
export async function validateMedia(data) {
  const records = await readRecords();
  for (const demo of data.demos) {
    const record = records[demo.key];
    assert.ok(record && record.fingerprint === fingerprint(data, demo), `Missing or stale media for ${demo.key}. Run npm run site:media -- --key=${demo.key}`);
    for (const name of [demo.poster, demo.movie].filter(Boolean)) {
      let bytes;
      try {bytes = await readFile(path.join(publicDir, name));} catch {throw new Error(`Missing media: ${name}. Run npm run site:media -- --key=${demo.key}`);}
      assert.equal(digest(bytes), record.assets[name], `Media hash mismatch: ${name}`);
    }
  }
  return Object.fromEntries(data.demos.map(({key}) => [key, records[key]]));
}
export function selection(args) {
  assert.equal(args.length, 1, 'Use exactly --all or --key=group/id,...');
  if (args[0] === '--all') return demos;
  assert.ok(args[0].startsWith('--key='), 'Use --all or --key=group/id,...');
  const keys = args[0].slice(6).split(',');
  assert.ok(keys.length && keys.every(key => demos.some(demo => demo.key === key)), 'Unknown or empty demo key');
  return demos.filter(demo => keys.includes(demo.key));
}
async function media(args) {
  // Reject selectors BEFORE preparing assets, compiling site code or launching Chrome.
  const selected = selection(args);
  const data = await prepare();
  const fontDir = await prepareComparisonAssets();
  await mkdir(path.join(publicDir, 'media'), {recursive: true});
  await cp(fontDir, path.join(publicDir, 'media'), {recursive: true});
  const records = await readRecords();
  const requested = data.demos.filter(demo => selected.some(item => item.key === demo.key));
  const pending = [];
  for (const demo of requested) {
    const record = records[demo.key];
    const current = record?.fingerprint === fingerprint(data, demo) && await Promise.all([demo.poster, demo.movie].filter(Boolean)
      .map(async name => {try {return digest(await readFile(path.join(publicDir, name))) === record.assets[name];} catch {return false;}})).then(values => values.every(Boolean));
    if (!current) pending.push(demo);
  }
  if (!pending.length) {console.log(`Site media: ${requested.length} current demos reused; no rendering.`); return;}
  const {bundle} = await import('@remotion/bundler');
  const {openBrowser, selectComposition, renderStill, renderMedia} = await import('@remotion/renderer');
  const serveUrl = await bundle({entryPoint: path.join(cache, 'render-entry.tsx'), outDir: path.join(cache, 'render-bundle'), publicDir: fontDir});
  const browserExecutable = process.env.JIZURA_BROWSER ?? '/usr/bin/google-chrome';
  const chromiumOptions = {gl: 'swangle'};
  const browser = await openBrowser('chrome', {browserExecutable, chromiumOptions});
  try {
    for (const demo of pending) {
      console.log(`Rendering ${demo.key}`);
      const common = {serveUrl, browserExecutable, chromiumOptions, puppeteerInstance: browser, concurrency: 1, logLevel: 'error'};
      const composition = await selectComposition({...common, id: assetStem(demo.key).replaceAll('.', '-')});
      await renderStill({...common, composition, frame: demo.frame, imageFormat: 'png', output: path.join(publicDir, demo.poster)});
      if (demo.movie) {
        await renderMedia({...common, composition, outputLocation: path.join(publicDir, demo.movie), codec: 'h264', crf: 20, pixelFormat: 'yuv420p', colorSpace: 'bt709', imageFormat: 'png', muted: true});
        execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(publicDir, demo.movie), '-f', 'null', '-']);
      }
      const assets = Object.fromEntries(await Promise.all([demo.poster, demo.movie].filter(Boolean).map(async name => [name, digest(await readFile(path.join(publicDir, name)))])));
      records[demo.key] = {fingerprint: fingerprint(data, demo), sourceRevision: data.sourceRevision,
        sourceFingerprint: data.sourceFingerprint, input: demo.input, font: {...font, sha256: fontHash}, ...config,
        representativeFrame: demo.frame, concurrency: 1, assets};
      await writeFile(path.join(cache, 'media.json'), JSON.stringify(records, null, 2));
    }
  } finally {await browser.close({silent: true});}
  console.log(`Site media: ${pending.length} demos rendered; ${requested.length - pending.length} reused.`);
}
async function pages(data, base) {
  const {copy, groupNames} = await import('./copy.ts');
  await build({configFile: false, logLevel: 'warn', publicDir: false,
    build: {ssr: path.join(repo, 'site/prerender.tsx'), outDir: path.join(cache, 'server'), emptyOutDir: true,
      rolldownOptions: {external: externals, output: {entryFileNames: 'prerender.mjs'}}}});
  const {render} = await import(pathToFileURL(path.join(cache, 'server/prerender.mjs')).href + `?v=${Date.now()}`);
  const pageRoot = path.join(cache, 'pages');
  await rm(pageRoot, {recursive: true, force: true}); await mkdir(pageRoot, {recursive: true});
  const inputs = {};
  for (const route of routes()) {
    const demo = data.demos.find(d => d.key === route.key);
    const title = `${demo ? demo.name[route.locale] : route.kind === 'home' ? copy[route.locale].siteTitle : route.group ? groupNames[route.locale][route.group] : copy[route.locale].catalog} · remotion-jizura`;
    const description = demo?.description[route.locale] ?? copy[route.locale].siteDescription;
    const file = path.join(pageRoot, route.path, 'index.html');
    await mkdir(path.dirname(file), {recursive: true});
    const entry = path.relative(path.dirname(file), path.join(repo, 'site/main.tsx')).split(path.sep).join('/');
    const settings = JSON.stringify({route, base}).replaceAll('<', '\\u003c');
    const html = `<!doctype html><html lang="${route.locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="theme-color" content="#fafbf7"><link rel="icon" href="${base}favicon.svg" type="image/svg+xml"><link rel="alternate" hreflang="ja" href="${base + route.path.replace(/^(ja|en)/, 'ja')}"><link rel="alternate" hreflang="en" href="${base + route.path.replace(/^(ja|en)/, 'en')}"></head><body><div id="root">${render(data, route, base)}</div><script id="site-settings" type="application/json">${settings}</script><script type="module" src="${entry}"></script></body></html>`;
    await writeFile(file, html); inputs[route.path] = file;
  }
  const landing = path.join(pageRoot, 'index.html');
  await writeFile(landing, `<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="refresh" content="0;url=${base}ja/"><title>remotion-jizura</title></head><body><a href="${base}ja/">remotion-jizura · ${copy.ja.japanese}</a> · <a href="${base}en/">${copy.en.english}</a></body></html>`);
  inputs.index = landing;
  return {root: pageRoot, inputs};
}
async function siteBuild(base, dev = false) {
  const data = await prepare(dev);
  const media = await validateMedia(data);
  const fontDir = await prepareComparisonAssets();
  // A warm media cache can contain demos that are no longer listed.
  const assets = path.join(cache, 'listed-assets');
  await rm(assets, {recursive: true, force: true});
  await cp(fontDir, path.join(assets, 'media'), {recursive: true});
  await cp(path.join(repo, 'site/favicon.svg'), path.join(assets, 'favicon.svg'));
  for (const demo of data.demos) {
    for (const name of [demo.poster, demo.movie].filter(Boolean))
      await cp(path.join(publicDir, name), path.join(assets, name));
  }
  const {root, inputs} = await pages(data, base);
  const options = {configFile: false, logLevel: 'warn', root, base, publicDir: assets, resolve: {alias: {'#site-data': path.join(cache, 'data.json')}},
    server: {host: '127.0.0.1', fs: {allow: [repo]}},
    build: {outDir: output, emptyOutDir: true, sourcemap: false, license: {fileName: 'dependencies.txt'}, rolldownOptions: {input: inputs}}};
  if (dev) {const server = await createServer(options); await server.listen(); server.printUrls(); return;}
  await build(options);
  await cp(path.join(repo, 'node_modules/vite/LICENSE.md'), path.join(output, 'LICENSE.vite.txt'));
  for (const name of ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'legacy/jizura/LICENSE']) {
    await cp(path.join(repo, name), path.join(output, name));
  }
  await writeFile(path.join(output, '.nojekyll'), '');
  await writeFile(path.join(output, 'build.json'), JSON.stringify({base, ...data, media}, null, 2));
  console.log(`Site build: ${Object.keys(inputs).length} static pages at ${output} (base=${base}).`);
}
async function main() {
  const [command, ...args] = process.argv.slice(2);
  if (command === 'i18n-extract') {assert.equal(args.length, 0); return extractTranslations();}
  if (command === 'i18n-check') {assert.equal(args.length, 0); return translationCheck();}
  if (command === 'media') return media(args);
  if (command === 'check') {
    assert.equal(args.length, 0); const data = await prepare();
    console.log(`Site structure: ${data.demos.length} bilingual entries, source/code/parameter coverage; no font fetch or rendering.`); return;
  }
  if (command === 'build' || command === 'dev') {
    assert.ok(args.length <= 1 && (!args.length || args[0].startsWith('--base=')), 'Use --base=/ or --base=/remotion-jizura/');
    return siteBuild(basePath(args[0]?.slice(7)), command === 'dev');
  }
  throw new Error('Use media, check, build or dev');
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) await main();
