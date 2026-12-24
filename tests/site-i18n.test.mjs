import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile, mkdir, rm} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {build} from 'vite';
import {messagesFor, inventory, checkTranslations, sourceHash} from '../site/i18n-core.mjs';
import {localized, localizedDemo} from '../site/localize.mjs';
import {demos, routes} from '../site/manifest.mjs';
import {search, pageNumber} from '../site/search.mjs';
import {sourceHref} from '../site/links.mjs';
import {loadMetadata, extractTranslations, prepare, validateDemoInputs, basePath, cache, repo} from '../site/tools.mjs';

const metadata = await loadMetadata();
const translationFile = path.join(repo, 'site/locales/ja.json');
const translations = JSON.parse(await readFile(translationFile, 'utf8'));
const messages = messagesFor(metadata, demos);
const stamp = source => Object.fromEntries(Object.entries(source).map(([key, text]) => [key, {text: `訳 ${text}`, sourceHash: sourceHash(text)}]));

test('blur lists every installed implementation, including the default backend', async () => {
  // Load after Vite initializes NODE_ENV so JSX and React DOM use the same build.
  const {blur} = await import('@remotion/effects/blur');
  const {definition} = blur({radius: 1});
  const entry = metadata.find(item => item.id === definition.type);
  const listed = entry.backend.split(' / ');
  assert.ok(listed.includes(definition.backend));
  assert.deepEqual(listed.sort(), Object.keys(definition.implementations ?? {[definition.backend]: true}).sort());
});

// Deliberate failure fixtures stay separate from current-site acceptance.
test('failure fixtures report every missing, empty, and stale message key', () => {
  const source = {'ui/missing': 'Missing', 'ui/empty': 'Empty', 'ui/stale': 'Stale'};
  const catalog = stamp(source); delete catalog['ui/missing']; catalog['ui/empty'].text = '  '; catalog['ui/stale'].sourceHash = 'old';
  assert.throws(() => checkTranslations(source, catalog), error => {
    assert.equal(error.message, 'missing: ui/missing\nempty: ui/empty\nstale: ui/stale'); return true;
  });
  assert.throws(() => localized('ui/missing', 'Missing', catalog), /Missing Japanese translation: ui\/missing/);
  assert.throws(() => localized('ui/empty', 'Empty', catalog), /Missing Japanese translation: ui\/empty/);
});
test('the exact UTF-8 English text controls freshness, including whitespace', () => {
  const source = {'ui/hello': 'Hello'};
  assert.equal(sourceHash('Hello'), '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969');
  for (const changed of ['hello', 'Hello ', 'Hello\n', 'こんにちは']) {
    assert.throws(() => checkTranslations({'ui/hello': changed}, stamp(source)), /stale: ui\/hello/);
  }
});
test('amount meanings have effect-specific translation keys and independent freshness', () => {
  const jitter = 'effects/hold/jitter/parameters/amount/description';
  const slice = 'effects/image/io.jizura.sliceGlitch/parameters/amount/description';
  assert.notEqual(messages[jitter], messages[slice]);
  assert.notEqual(translations[jitter].text, translations[slice].text);
  assert.throws(() => checkTranslations({...messages, [jitter]: messages[jitter] + ' Changed.'}, translations), error => {
    assert.equal(error.message, `stale: ${jitter}`); return true;
  });
});
test('unlisted untranslated implementations do not require translation or listing coverage', () => {
  for (const id of ['spin', 'fadeStagger', 'waveIn', 'wave', 'orbitSmall', 'dangle']) {
    const effect = metadata.find(entry => entry.id === id); assert.ok(effect);
    assert.equal(Object.keys(translations).some(key => key.startsWith(`effects/${effect.group}/${id}/`)), false);
  }
  const extra = {...metadata[0], id: 'unlisted', name: 'Untranslated', description: 'New source'};
  assert.deepEqual(messagesFor([...metadata, extra], demos), messages);
  assert.equal(checkTranslations(messagesFor([...metadata, extra], demos), translations), Object.keys(messages).length);
});
test('listing failures reject duplicate keys and missing implementations', () => {
  assert.throws(() => messagesFor(metadata, [...demos, demos[0]]), /Duplicate listing key/);
  assert.throws(() => messagesFor([], demos), /Missing implemented source/);
});
test('extraction reports changed English without modifying any translation bytes or hashes', async () => {
  const before = await readFile(translationFile);
  const changed = metadata.map((entry, index) => index ? entry : {...entry, description: entry.description + ' Changed.'});
  const file = await extractTranslations(changed);
  const result = JSON.parse(await readFile(file, 'utf8'));
  assert.equal(result.find(entry => entry.key === `effects/${metadata[0].group}/${metadata[0].id}/description`).status, 'stale');
  assert.deepEqual(await readFile(translationFile), before);
  assert.deepEqual(inventory(messages, translations).map(entry => entry.status), Object.keys(messages).map(() => 'current'));
});
test('current listed site has complete translations and shared structural facts', async () => {
  const data = await prepare();
  assert.deepEqual(data.demos.map(demo => demo.key), demos.map(demo => demo.key));
  for (const demo of data.demos) {
    const facts = metadata.find(entry => `${entry.group}/${entry.id}` === demo.key);
    assert.equal(demo.name.en, facts.name); assert.equal(demo.description.en, facts.description);
    assert.deepEqual(demo.conditions.en, facts.conditions); assert.deepEqual(demo.constraints.en, facts.constraints);
    for (const [key, parameter] of Object.entries(facts.parameters)) {
      const {description, ...structure} = demo.metadata.parameters[key];
      const {description: english, ...originalStructure} = parameter;
      assert.equal(description.en, english); assert.ok(description.ja.trim()); assert.deepEqual(structure, originalStructure);
    }
    assert.doesNotThrow(() => validateDemoInputs(demo));
    assert.deepEqual(demo.input, demos.find(entry => entry.key === demo.key).input);
    assert.ok(demo.code.includes('export const Demo'));
  }
  assert.equal(checkTranslations(messages, translations), Object.keys(messages).length);
  for (const [key, value] of Object.entries(translations)) assert.deepEqual(Object.keys(value), ['text', 'sourceHash'], key);
});
test('demo input failure fixtures reject incorrect types, input bounds, missing radius, and unknown fields', () => {
  const example = (key) => {
    const demo = demos.find(entry => entry.key === key);
    return localizedDemo(demo, metadata.find(entry => `${entry.group}/${entry.id}` === key));
  };
  const invalid = (key, params) => {const demo = example(key); return {...demo, params, input: {...demo.input, params}};};
  assert.throws(() => validateDemoInputs(invalid('hold/jitter', {amount: '1'})), /Invalid demo input/);
  assert.throws(() => validateDemoInputs(invalid('layout/mixed', {mode: 'missing'})), /Invalid demo input/);
  assert.throws(() => validateDemoInputs(invalid('image/io.jizura.sliceGlitch', {bands: 0})), /Invalid demo input/);
  assert.throws(() => validateDemoInputs(invalid('image/dev.remotion.effects.blur', {})), /Missing demo input/);
  assert.throws(() => validateDemoInputs(invalid('hold/jitter', {unknown: 1})), /Unknown demo parameter/);
  // Standard blur's editor bounds are not runtime input limits.
  assert.doesNotThrow(() => validateDemoInputs(invalid('image/dev.remotion.effects.blur', {radius: [-1, 101]})));
});
test('bilingual search keeps normalization, AND tokens, filters, order, and pagination', () => {
  const entries = demos.map(demo => localizedDemo(demo, metadata.find(entry => `${entry.group}/${entry.id}` === demo.key)));
  const keys = query => search(entries, query).map(entry => entry.key);
  assert.deepEqual(keys({q: 'ＰＯＰ'}), ['enter/pop']);
  assert.deepEqual(keys({q: '中央配置'}), ['layout/center']);
  assert.deepEqual(keys({q: 'glyph WAVE', origin: 'caller-example'}), ['hold/example.glyphWave']);
  assert.deepEqual(keys({q: 'ジッター displacement', group: 'hold', origin: 'builtin'}), ['hold/jitter']);
  assert.deepEqual(keys({q: 'ジッター no-such-token'}), []);
  assert.deepEqual(keys({group: 'enter', origin: 'builtin'}), demos.filter(demo => demo.group === 'enter').map(demo => demo.key));
  assert.deepEqual(keys({}), demos.map(demo => demo.key));
  assert.equal(pageNumber('0', entries.length), 1); assert.equal(pageNumber('NaN', entries.length), 1);
  assert.equal(pageNumber('999', entries.length), Math.ceil(entries.length / 12));
});
test('routes and source links support both URL bases without listing all implementations', () => {
  const expected = ['ja', 'en'].flatMap(locale => [
    `${locale}/`, `${locale}/catalog/`, ...['layout', 'enter', 'hold', 'exit', 'decor', 'image'].map(group => `${locale}/catalog/${group}/`),
    ...demos.map(demo => `${locale}/catalog/${demo.key}/`),
  ]);
  assert.deepEqual(routes().map(route => route.path), expected);
  for (const base of ['/', '/remotion-jizura/']) {
    assert.equal(basePath(base), base); assert.ok(routes().every(route => (base + route.path).startsWith(base)));
  }
  assert.equal(sourceHref('@remotion/effects/blur', 'commit'), 'https://www.remotion.dev/docs/effects/blur');
  assert.equal(sourceHref('src/catalog.ts', 'commit'), 'https://github.com/paithiov909/remotion-jizura/blob/commit/src/catalog.ts');
});
test('every listed route renders localized text and canonical facts without browser, media, or fonts', async () => {
  const data = await prepare();
  const directory = path.join(cache, 'i18n-test-server');
  await mkdir(directory, {recursive: true});
  try {
    await build({configFile: false, logLevel: 'silent', publicDir: false,
      build: {ssr: path.join(repo, 'site/prerender.tsx'), outDir: directory, emptyOutDir: true,
        rolldownOptions: {external: ['react', 'react/jsx-runtime', 'react-dom/server'], output: {entryFileNames: 'render.mjs'}}}});
    const {render} = await import(pathToFileURL(path.join(directory, 'render.mjs')).href);
    for (const base of ['/', '/remotion-jizura/']) for (const route of routes()) {
      const html = render(data, route, base);
      assert.ok(html.includes(`href="${base}${route.locale}/catalog/"`));
      assert.equal(html.includes('undefined'), false);
      if (route.kind === 'detail') {
        const demo = data.demos.find(entry => entry.key === route.key);
        assert.ok(html.includes(demo.name[route.locale]));
        assert.ok(html.includes(route.locale === 'ja' ? '利用条件' : 'Usage requirements'));
        assert.ok(html.includes(route.locale === 'ja' ? '表現の制約' : 'Limitations'));
        if (demo.key === 'hold/jitter') assert.ok(html.includes(route.locale === 'ja' ? '移動量の倍率。' : 'The displacement multiplier.'));
      }
    }
  } finally {await rm(directory, {recursive: true, force: true});}
});
