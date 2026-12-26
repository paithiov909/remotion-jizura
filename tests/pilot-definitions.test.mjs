import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as api from '../dist/index.js';
import {CANDIDATES} from '../dist/effects/declarations.js';

// Captured from the unmodified commit before the shared-definition refactor.
// Literal results detect changes to discarded draws, weighted choices and seeds.
const original = JSON.parse(readFileSync(new URL('./fixtures/pilot-resolution.json', import.meta.url)));
const selected = process.env.JIZURA_TEST_EFFECT;
const pilots = ['mixed', 'kasumi', 'brackets'].filter(id => !selected || selected === id);
const resolve = (id, options) => {
  const effect = api[id](options);
  const cut = api.resolveScene({durationInFrames: 60}, original.config,
    [{text: '朝の空', seed: 1234, [effect.group]: effect.group === 'decor' ? [effect] : effect}]).cuts[0];
  return effect.group === 'decor' ? cut.decor[0] : cut.layout;
};
const errorAt = path => error => error instanceof api.JizuraError && error.code === 'E_EFFECT' && error.path === path;

test('pilot resolution retains original omitted and partial results at three uint32 seeds', () => {
  assert.equal(original.commit, '6a956a9ef50ab19c6a5471af62ce698578cd0873');
  for (const {id, options, expected} of original.cases.filter(c => pilots.includes(c.id))) {
    const actual = resolve(id, options);
    assert.deepEqual(actual, expected, `${id}/${options.seed}`);
    assert.deepEqual(Object.keys(actual.params), Object.keys(expected.params), 'Resolved parameter order');
  }
});

test('pilot overrides retain every omitted-input draw and accept explicit zero and false', () => {
  const overrides = {
    mixed: {mode: 'stair', rotAmp: 0, smallK: 1, accentIdx: 0},
    brackets: {pad: 0, stroke: 0.5, accent: false},
    kasumi: {n: 2, right: false, low: false, accent: false, corner: false, big: false,
      mode: 'index', from: 0, to: 999, v: 0, r: 0},
  };
  for (const id of pilots) for (const seed of [0, 1234, 4294967295]) {
    const omitted = original.cases.find(c => c.id === id && c.options.seed === seed && !c.options.params).expected;
    for (const params of [...Object.entries(overrides[id]).map(([key, value]) => ({[key]: value})), overrides[id]]) {
      const actual = resolve(id, {seed, params});
      assert.deepEqual(actual, {...omitted, params: {...omitted.params, ...params}, explicitParams: Object.keys(params)});
      assert.deepEqual(Object.keys(actual.params), Object.keys(omitted.params));
    }
    assert.deepEqual(resolve(id, {seed, params: {}}), omitted);
    const key = Object.keys(overrides[id])[0];
    assert.deepEqual(resolve(id, {seed, params: {[key]: undefined}}), omitted);
  }
});

test('pilot migration preserves derived effect/item seeds, decor slots and automatic selection order', () => {
  assert.deepEqual(CANDIDATES, {layout: ['center'], enter: ['pop', 'wipe'], exit: ['drift'], hold: ['breathe'], decor: ['kasumi', 'checkerStrip']});
  const cuts = [0, 1234, 4294967295].map(seed => ({text: '朝の空', seed, layout: api.mixed(),
    decor: [api.kasumi(), api.brackets(), api.kasumi()]}));
  const effects = cut => ({seed: cut.seed, layout: cut.layout, enter: cut.enter, exit: cut.exit, hold: cut.hold, decor: cut.decor});
  assert.deepEqual(api.resolveScene({durationInFrames: 180, seed: 0}, original.config, cuts).cuts.map(effects), original.derived);
  assert.deepEqual(api.resolveScene({durationInFrames: 180, seed: 0}, original.config,
    cuts.map(({text, seed}) => ({text, seed}))).cuts.map(effects), original.automatic);
  for (const decor of [cuts[0].decor, [...cuts[0].decor].reverse()]) {
    const actual = api.resolveScene({durationInFrames: 60}, original.config, [{...cuts[0], decor}]).cuts[0];
    assert.deepEqual(actual.layout, original.derived[0].layout);
    assert.deepEqual(actual.decor.map(e => e.id), decor.map(e => e.id));
  }
});

test('pilot declarations retain schema order or input order and the original non-enumerable field handling', () => {
  const inputs = {
    mixed: {accentIdx: 0, smallK: 1, rotAmp: 0, mode: 'stair'},
    brackets: {accent: false, stroke: 0.5, pad: 0},
    kasumi: {r: 0, right: false, n: 2},
  };
  const expectedOrder = {mixed: ['mode', 'rotAmp', 'smallK', 'accentIdx'], brackets: ['pad', 'stroke', 'accent'], kasumi: ['r', 'right', 'n']};
  for (const id of pilots) {
    assert.deepEqual(Object.keys(api[id]({params: inputs[id]}).params), expectedOrder[id]);
    assert.deepEqual(resolve(id, {seed: 0, params: inputs[id]}).explicitParams, expectedOrder[id]);
    const key = id === 'mixed' ? 'rotAmp' : id === 'brackets' ? 'pad' : 'n';
    const valid = Object.defineProperty({}, key, {value: id === 'kasumi' ? 2 : 0});
    assert.deepEqual(api[id]({params: valid}).params, id === 'kasumi' ? {} : {[key]: 0});
    const invalid = Object.defineProperty({}, key, {value: 'invalid'});
    if (id === 'kasumi') assert.deepEqual(api[id]({params: invalid}).params, {});
    else assert.throws(() => api[id]({params: invalid}), errorAt(`${id}.params.${key}`));
  }
});

// These accepted bounds are independent compatibility requirements, not values
// read back from the new definitions or the generated catalog.
const numeric = {
  mixed: {rotAmp: [0, 20], smallK: [0.25, 1], accentIdx: [0, 9999, 'integer']},
  brackets: {pad: [0, 64], stroke: [0.5, 12]},
  kasumi: {n: [1, 3, 'integer'], from: [0, 20, 'integer'], to: [30, 999, 'integer'],
    v: [0, 5, 'integer'], r: [0, 1, 'exclusive']},
};
test('pilot input acceptance preserves numeric limits, types, ignored fields and unknown-key rejection', () => {
  for (const id of pilots) {
    for (const [key, [min, max, rule]] of Object.entries(numeric[id])) {
      for (const value of [min, rule === 'exclusive' ? max - 0.001 : max]) {
        assert.doesNotThrow(() => api[id]({params: {[key]: value}}), `${id}.${key}=${value}`);
      }
      const invalid = [min - 0.001, max + 0.001, NaN, Infinity, -Infinity, '1', true, null, {}, [], 1n];
      if (rule === 'exclusive') invalid.push(max);
      if (rule === 'integer') invalid.push(min + 0.5);
      else assert.doesNotThrow(() => api[id]({params: {[key]: (min + max) / 2}}));
      for (const value of invalid) assert.throws(() => api[id]({params: {[key]: value}}), errorAt(`${id}.params.${key}`));
    }
    const bools = id === 'mixed' ? [] : id === 'brackets' ? ['accent'] : ['right', 'low', 'accent', 'corner', 'big'];
    for (const key of bools) {
      for (const value of [true, false]) assert.doesNotThrow(() => api[id]({params: {[key]: value}}));
      for (const value of [0, 1, 'false', null, []]) assert.throws(() => api[id]({params: {[key]: value}}), errorAt(`${id}.params.${key}`));
    }
    const modes = id === 'mixed' ? ['line', 'stair', 'wave'] : id === 'kasumi' ? ['count', 'index'] : [];
    for (const value of modes) assert.doesNotThrow(() => api[id]({params: {mode: value}}));
    for (const value of ['unknown', 0, false, null]) assert.throws(() => api[id]({params: {mode: value}}), errorAt(`${id}.params.mode`));
    for (const params of [null, [], true, new Date()]) assert.throws(() => api[id]({params}), errorAt(`${id}.params`));
    for (const params of [{unknown: undefined}, {__proto__: null, unknown: 0}, {[Symbol('unknown')]: 0}]) {
      assert.throws(() => api[id]({params}), error => error.code === 'E_EFFECT' && error.path.startsWith(`${id}.params.`));
    }
    const key = Object.keys(numeric[id])[0], params = {[key]: numeric[id][key][0]};
    const declaration = api[id]({params});
    assert.ok(Object.isFrozen(declaration.params)); assert.equal(Object.isFrozen(params), false);
    params[key] = numeric[id][key][1]; assert.equal(declaration.params[key], numeric[id][key][0]);
    const malformed = {...api[id](), params: {[key]: 'invalid'}};
    assert.throws(() => api.resolveScene({durationInFrames: 60}, original.config,
      [{text: '朝', [malformed.group]: malformed.group === 'decor' ? [malformed] : malformed}]),
    errorAt(`cuts[0].${malformed.group === 'decor' ? 'decor[0]' : 'layout'}.params.${key}`));
  }
});

test('pilot catalog keeps fixed and seeded defaults distinct and publishes only frozen discovery data', () => {
  const catalog = api.getEffectCatalog();
  assert.deepEqual(catalog.map(e => e.id), ['center', 'pop', 'wipe', 'drift', 'breathe', 'kasumi', 'checkerStrip',
    'io.jizura.sliceGlitch', 'mixed', 'slideLeft', 'spin', 'fadeStagger', 'waveIn', 'shrink', 'scatter', 'jitter', 'wave', 'orbitSmall', 'dangle', 'brackets', 'rings', 'reticle', 'radar','starfield','seigaiha','pushIn','handheld','cropMarks']);
  const frozenData = value => {
    assert.notEqual(typeof value, 'function');
    if (value && typeof value === 'object') {assert.ok(Object.isFrozen(value)); Object.values(value).forEach(frozenData);}
  };
  for (const id of pilots) {
    const entry = catalog.find(e => e.id === id);
    frozenData(entry);
    assert.deepEqual(api.searchEffects({id}), [entry]);
    assert.equal('seededParams' in entry, false);
    assert.equal('draw' in entry, false);
    assert.equal(/[\u3040-\u30ff\u3400-\u9fff]/u.test(JSON.stringify(entry)), false);
    for (const field of Object.values(entry.parameters)) {
      assert.equal(field.default.kind, id === 'brackets' ? 'fixed' : 'seeded');
      if (field.default.kind === 'seeded') assert.deepEqual(field.default, {kind: 'seeded'});
    }
    if (id === 'brackets') {
      assert.deepEqual(Object.fromEntries(Object.entries(entry.parameters).map(([key, field]) => [key, field.default.value])),
        {pad: 18, stroke: 2.2, accent: false});
    }
    if (id === 'kasumi') {
      assert.deepEqual(Object.entries(entry.parameters).filter(([, field]) => field.usage === 'effective').map(([key]) => key), ['n', 'right']);
      assert.deepEqual(Object.keys(entry.parameters), ['n', 'v', 'right', 'low', 'accent', 'corner', 'big', 'mode', 'from', 'to', 'r']);
      assert.equal(entry.parameters.r.exclusiveMax, true);
    }
  }
});
