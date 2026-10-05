import assert from 'node:assert/strict';
import {test} from 'node:test';
import {sliceGlitch} from '../dist/index.js';
test('native image effect keys include frame, seed and disabled; no DOM at factory time', () => {
  const a = sliceGlitch(), b = sliceGlitch({amount: 0.65, frame: 0});
  assert.equal(a.effectKey, b.effectKey);
  for (const params of [{frame: 1}, {seed: 0}, {disabled: true}, {amount: 0}]) assert.notEqual(sliceGlitch(params).effectKey, a.effectKey);
  assert.equal(a.definition.backend, '2d');
  assert.equal(a.definition.schema.disabled.type, 'boolean');
});
