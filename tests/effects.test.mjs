import assert from 'node:assert/strict';
import {test} from 'node:test';
import {prepareScene, finalizeScene} from '../dist/core/scene-plan.js';
import {measureCenterCut, centerText} from '../dist/canvas/center.js';
import {createCanvasFrame} from '../dist/canvas/frame.js';
import {prepareEffectItems} from '../dist/canvas/effect-frame.js';
import {fragments, resolutionBucket} from '../dist/canvas/glyphs.js';
import {popChar, driftPiece, PID} from '../dist/effects/motion.js';
import {center, kasumi, checkerStrip} from '../dist/index.js';
const config = {width: 640, height: 360, fps: 24};
const scene = (cut, extra = {}) => prepareScene({durationInFrames: 60, ...extra}, config, [cut]);
const fixed = center({params: {sx: 1, track: 0, ox: 0, oy: 0, under: false, sub: false, accent: false}});
const service = {prepareFonts() {}, measureCut: (c, s) => measureCenterCut(c, s, () => 1)};

test('effects mutate only frame scratch, breathe reflows and pop bbox falls back without history', async () => {
  const p = scene({text: '朝の光', layout: fixed, enter: 'pop', hold: 'breathe', exit: 'drift'}), plan = await finalizeScene(p, service), snapshot = JSON.stringify(plan);
  const start = createCanvasFrame(plan, 0); prepareEffectItems(start); assert.equal(start.box, null);
  const frames = new Map();
  for (const f of [0, 30, 10, 30, 50, 59, 30]) {const w = createCanvasFrame(plan, f); const motions = prepareEffectItems(w); const value = JSON.stringify([w, motions]); if (frames.has(f)) assert.equal(value, frames.get(f)); frames.set(f, value);}
  assert.equal(JSON.stringify(plan), snapshot);
  const hold = createCanvasFrame(plan, 30); prepareEffectItems(hold); assert.notEqual(hold.items[0].size, plan.cuts[0].geometry.items[0].size);
  const off = scene({text: '朝', layout: fixed, enter: null, hold: null, exit: null, decor: []});
  const offPlan = await finalizeScene(off, service), work = createCanvasFrame(offPlan, 20);
  const motions = prepareEffectItems(work); assert.deepEqual(work.items, offPlan.cuts[0].geometry.items); assert.deepEqual(motions, [{chars: []}]);
});
test('repeated decor and explicit seeds remain independent of other groups', () => {
  const declarations = {text: '朝', decor: [kasumi({seed: 0}), checkerStrip({seed: 1}), kasumi({seed: 0})]};
  const a = scene(declarations), b = scene({...declarations, decor: []});
  for (const key of ['layout', 'enter', 'exit', 'hold']) assert.deepEqual(a.cuts[0][key], b.cuts[0][key]);
  assert.equal(a.cuts[0].decor[0].seed, 0); assert.deepEqual(a.cuts[0].decor[0], a.cuts[0].decor[2]);
});
