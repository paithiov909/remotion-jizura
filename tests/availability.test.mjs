import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as api from '../dist/index.js';
import {SUPPORTED, CANDIDATES} from '../dist/effects/declarations.js';

test('all public effects can be declared and connected; availability is not drawing evidence', () => {
  const catalog = api.getEffectCatalog();
  for (const [group, ids] of Object.entries(SUPPORTED)) for (const id of ids) {
    const entry = catalog.find(e => e.group === group && e.id === id);
    assert.ok(entry, `${group}/${id} missing from catalog`);
    assert.equal(typeof api[id], 'function');
    const declaration = api[id]({seed: 0});
    assert.equal(declaration.id, id); assert.equal(declaration.group, group);
    const cut = api.resolveScene({durationInFrames: 60}, {width: 640, height: 360, fps: 24},
      [{text: '朝', [group]: group === 'decor' ? [declaration] : declaration}]).cuts[0];
    const resolved = group === 'decor' ? cut.decor[0] : cut[group];
    assert.equal(resolved.id, id); assert.equal(resolved.seed, 0);
    assert.deepEqual(Object.keys(resolved.params).sort(), Object.keys(entry.parameters).sort());
    assert.equal(entry.autoSelect, CANDIDATES[group].includes(id));
  }
  const native = api.sliceGlitch({seed: 0});
  assert.equal(native.definition.backend, '2d');
  assert.ok(catalog.some(e => e.group === 'image' && e.id === 'io.jizura.sliceGlitch'));
});
