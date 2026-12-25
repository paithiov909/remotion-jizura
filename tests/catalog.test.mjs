import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as api from '../dist/index.js';
import {SUPPORTED} from '../dist/effects/declarations.js';
import {validateCatalog} from './catalog-validation.mjs';
const catalog = api.getEffectCatalog();
test('package catalog covers every automatic candidate and separates native image execution', () => {
  assert.equal(validateCatalog(catalog), 26);
  assert.deepEqual(catalog.filter(e => e.origin === 'builtin').map(e => `${e.group}/${e.id}`).sort(),
    Object.entries(SUPPORTED).flatMap(([group, ids]) => ids.map(id => `${group}/${id}`)).sort());
  assert.equal(catalog.filter(e => e.autoSelect).length, 7);
  assert.equal(catalog.find(e => e.group === 'image').autoSelect, false);
  assert.throws(() => api.resolveScene({durationInFrames: 60}, {width:640,height:360,fps:24}, [{text:'朝', hold:catalog[7].id}]));
  assert.ok(Object.isFrozen(catalog)); assert.ok(Object.isFrozen(catalog[0].parameters.sx));
  assert.doesNotThrow(() => JSON.stringify(catalog));
});
test('minimal search combines id, name, tokens, group and origin without changing order', () => {
  assert.deepEqual(api.searchEffects({id:'ＢＲＥＡＴＨＥ',name:'BREATHE',group:'hold',origin:'builtin'}).map(e=>e.id), ['breathe']);
  assert.deepEqual(api.searchEffects({id:'brea'}), []);
  assert.deepEqual(api.searchEffects({text:'not-an-effect'}), []);
  assert.deepEqual(api.searchEffects({group:'decor',origin:'native-image'}), []);
  assert.deepEqual(api.searchEffects({text:'ＩＭＡＧＥ WRAP'}).map(e=>e.id), ['io.jizura.sliceGlitch']);
  assert.deepEqual(api.searchEffects({text:'画像'}), []);
  assert.deepEqual(api.searchEffects({group:'hold'}), catalog.filter(e=>e.group==='hold'));
  assert.deepEqual(api.searchEffects({origin:'caller-example'}), []);
  const supplied = [...catalog].reverse();
  const found = api.searchEffects({group:'decor'}, supplied);
  assert.deepEqual(found, supplied.filter(e=>e.group==='decor')); assert.ok(Object.isFrozen(found));
  assert.deepEqual(api.searchEffects({}, []), []);
  for (const field of ['tags','uses','conditions']) assert.throws(()=>api.searchEffects({[field]:['old']}), /Unknown catalog query field/);
  for (const e of catalog) {
    for (const field of ['tags','moods','movements','uses','suitability','visual']) assert.equal(field in e, false, `${e.id}.${field}`);
  }
});
test('metadata gate detects duplicates, missing descriptions and invalid parameter data', () => {
  const copy = () => structuredClone(catalog);
  assert.throws(()=>validateCatalog([...catalog,catalog[0]]), /duplicate/);
  let a=copy(); a[0].conditions=[]; assert.throws(()=>validateCatalog(a), /conditions/);
  a=copy(); a[0].uses=['old']; assert.throws(()=>validateCatalog(a), /retired field/);
  a=copy(); a[0].parameters.sx.description=''; assert.throws(()=>validateCatalog(a), /description/);
  a=copy(); a[0].parameters.sx.min=5; assert.throws(()=>validateCatalog(a), /bounds/);
  a=copy(); a[7].parameters.amount.default.value=2; assert.throws(()=>validateCatalog(a), /default/);
});
