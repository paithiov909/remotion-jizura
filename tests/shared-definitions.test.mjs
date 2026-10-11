import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import * as api from '../dist/index.js';
const original = JSON.parse(readFileSync(new URL('./fixtures/shared-resolution.json', import.meta.url)));
const selected = process.env.JIZURA_TEST_EFFECT;
const cases = original.cases.filter(c => !selected || c.id === selected);
const resolve = (id, options) => {
  const e = api[id](options);
  const cut = api.resolveScene({durationInFrames:60}, original.config,
    [{text:'朝の空', seed:1234, [e.group]: e.group === 'decor' ? [e] : e}]).cuts[0];
  return e.group === 'decor' ? cut.decor[0] : cut[e.group];
};
test('shared definitions retain literal pre-migration results, seeds and parameter order', () => {
  assert.equal(original.commit, 'a8cf62ba9034f9b29f5c9119d7899fbc5268f62d');
  for (const {id, options, expected} of cases) {
    const actual = resolve(id, options);
    assert.deepEqual(actual, expected, `${id}/${options.seed}`);
    assert.deepEqual(Object.keys(actual.params), Object.keys(expected.params));
  }
});
test('center and checker partial overrides retain the full seeded stream and input order', () => {
  const overrides = {
    center: {sx:0.25, track:0, ox:0, oy:0, sub:false, under:false, accent:false},
    checkerStrip: {n:3, v:0, right:false, low:false, accent:false, corner:false, big:false, mode:'index', from:0, to:999, r:0},
  };
  for (const id of Object.keys(overrides).filter(id => !selected || selected === id)) {
    for (const seed of [0,1234,4294967295]) {
      const omitted = cases.find(c => c.id === id && c.options.seed === seed && !c.options.params).expected;
      for (const params of [...Object.entries(overrides[id]).map(([k,v])=>({[k]:v})), overrides[id]]) {
        assert.deepEqual(resolve(id,{seed,params}), {...omitted, params:{...omitted.params,...params}, explicitParams:Object.keys(params)});
      }
    }
    const params = Object.fromEntries(Object.entries(overrides[id]).reverse());
    assert.deepEqual(Object.keys(api[id]({params}).params),Object.keys(params));
    const hidden = Object.defineProperty({}, Object.keys(params)[0], {value:'invalid'});
    assert.deepEqual(api[id]({params:hidden}).params,{});
  }
});
test('all shared catalog records have English facts, complete parameter coverage and distinct defaults', () => {
  for (const e of api.getEffectCatalog().filter(e => !selected || e.id === selected || (selected === 'sliceGlitch' && e.origin === 'native-image'))) {
    assert.equal(/[\u3040-\u30ff\u3400-\u9fff]/u.test(JSON.stringify(e)),false,e.id);
    assert.ok(e.name && e.description && e.conditions.length && e.constraints.length);
    for (const p of Object.values(e.parameters)) {
      assert.ok(p.description);
      if (p.default.kind === 'seeded') assert.deepEqual(p.default,{kind:'seeded'});
      else assert.ok(Object.hasOwn(p.default,'value'));
      if (p.type === 'number') {assert.equal(p.bounds,'input'); assert.ok(p.unit,`${e.id} unit`);}
    }
    if (e.origin === 'builtin') {
      const actual = resolve(e.id,{});
      assert.deepEqual(Object.keys(actual.params).sort(),Object.keys(e.parameters).sort());
      for (const [key,p] of Object.entries(e.parameters)) if (p.default.kind === 'fixed') assert.equal(actual.params[key],p.default.value);
      if (['center','kasumi','checkerStrip','mixed'].includes(e.id)) assert.ok(Object.values(e.parameters).every(p=>p.default.kind === 'seeded'));
    }
  }
});
test('remaining declarations reject invalid scalar types and unknown keys with stable error paths', () => {
  for (const id of [...new Set(cases.map(c=>c.id))]) {
    const e = api.getEffectCatalog().find(e=>e.id===id);
    for (const [key,p] of Object.entries(e.parameters)) {
      const invalid = p.type === 'number' ? [NaN,Infinity,-Infinity,'1',true,null,p.min-0.01,p.max+0.01,
        ...(p.integer?[p.min+0.5]:[]),...(p.exclusiveMax?[p.max]:[])] : p.type === 'boolean' ? [0,'false',null] : [0,false,'unknown'];
      for (const value of invalid) assert.throws(()=>api[id]({params:{[key]:value}}),error=>error.code==='E_EFFECT'&&error.path===`${id}.params.${key}`);
    }
    for (const params of [null,[],true,{unknown:undefined},{[Symbol('unknown')]:0}]) assert.throws(()=>api[id]({params}),error=>error.code==='E_EFFECT');
  }
});
