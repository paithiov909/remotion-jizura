import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as api from '../dist/index.js';
import {SUPPORTED} from '../dist/effects/declarations.js';
import {validateCatalog} from './catalog-validation.mjs';
const catalog = api.getEffectCatalog();
test('catalog bounds and shared ignored parameters agree with executable factories', () => {
  for (const e of catalog.filter(e => e.origin === 'builtin' && (!process.env.JIZURA_TEST_EFFECT || e.id === process.env.JIZURA_TEST_EFFECT))) {
    for (const [key, p] of Object.entries(e.parameters)) {
      const good = p.type === 'number' ? [p.min, p.exclusiveMax ? p.max - 0.01 : p.max] : p.type === 'enum' ? p.values : [true,false];
      for (const v of good) assert.doesNotThrow(() => api[e.id]({params:{[key]:v}}), `${e.id}.${key}=${v}`);
      const bad = p.type === 'number' ? [p.min-1,p.max+1,NaN] : p.type === 'enum' ? ['unknown'] : ['true'];
      if (p.exclusiveMax) bad.push(p.max);
      if (p.type === 'number' && p.integer) bad.push(p.min+0.5);
      for (const v of bad) assert.throws(() => api[e.id]({params:{[key]:v}}), `${e.id}.${key}=${v}`);
    }
    const snapshot = api.resolveScene({durationInFrames:60},{width:640,height:360,fps:24},[{text:'朝', [e.group]:e.group === 'decor' ? [api[e.id]()] : api[e.id]()}]).cuts[0];
    const effect = e.group === 'decor' ? snapshot.decor[0] : snapshot[e.group];
    assert.deepEqual(Object.keys(effect.params).sort(), Object.keys(e.parameters).sort());
  }
  const effective = id => Object.entries(catalog.find(e=>e.id===id).parameters).filter(([,p])=>p.usage==='effective').map(([k])=>k).sort();
  if (!process.env.JIZURA_TEST_EFFECT || process.env.JIZURA_TEST_EFFECT === 'kasumi') assert.deepEqual(effective('kasumi'), ['n','right']);
  if (!process.env.JIZURA_TEST_EFFECT || process.env.JIZURA_TEST_EFFECT === 'checkerStrip') assert.deepEqual(effective('checkerStrip'), ['accent','low','right','v']);
  for (const [key,p] of Object.entries(!process.env.JIZURA_TEST_EFFECT || process.env.JIZURA_TEST_EFFECT === 'sliceGlitch' ? catalog[7].parameters : {})) {
    assert.equal(p.default.kind, 'fixed');
    assert.doesNotThrow(()=>api.sliceGlitch({[key]:p.default.value}));
    if (p.type === 'number') {assert.doesNotThrow(()=>api.sliceGlitch({[key]:p.min})); assert.doesNotThrow(()=>api.sliceGlitch({[key]:p.max})); assert.throws(()=>api.sliceGlitch({[key]:p.min-1}));}
  }
});
