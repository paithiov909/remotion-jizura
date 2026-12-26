import assert from 'node:assert/strict';
import test from 'node:test';
import {drawCropMarks, drawSeigaiha, drawRings, drawScope} from '../dist/effects/decor.js';

const box = {x0: 80, x1: 560, y0: 140, y1: 220};
function sample(id, lt, seed = 0, pOut = 0, bounds = box) {
  const paths = [];
  const ctx = {beginPath() {}, moveTo() {}, lineTo() {}, arc(...args) {this.args = args;},
    stroke() {}, fill() {paths.push([...this.args, this.globalAlpha]);}};
  const env = {W: 640, H: 360, ctx, sc: {fg: '#ffffff', accent: '#ffff00', bg: '#000000'}, lt, pOut};
  const p = {seed, right: true, low: false, n: 4};
  if (id === 'rings') drawRings(env, bounds, p);
  else drawScope(env, bounds, p, id);
  return paths;
}
for (const id of ['rings', 'reticle', 'radar']) test(id + ' marker geometry and exit', () => {
  const marks = sample(id, 1);
  assert.equal(marks.length, {rings: 4, reticle: 1, radar: 6}[id]);
  assert.deepEqual(sample(id, 0), []);
  assert.deepEqual(sample(id, 2, 0, 1), []);
  assert.deepEqual(sample(id, 1), marks);
  if (id === 'rings') {
    const next = sample(id, 2);
    marks.forEach(([x,y], k) => {
      assert.ok(Math.hypot(x-320, y-180) <= 162.00001);
      const cross = (x-320)*(next[k][1]-180) - (y-180)*(next[k][0]-320);
      assert.equal(Math.sign(cross), k % 2 ? -1 : 1);
    });
  } else {
    assert.ok(marks.every(([x,y]) => x > 320 && y < 140));
    const full = sample(id, 1, 0, 0, {x0: 0, y0: 0, x1: 640, y1: 360});
    assert.ok(full.every(m => m.at(-1) <= 0.35));
    if (id === 'radar') {
      assert.notDeepEqual(marks, sample(id, 1, 1234));
      assert.notDeepEqual(marks, sample(id, 2));
    }
  }
});

test('seigaiha repeats every two radii and reverses without state', () => {
  function arcs(lt, right) {
    const paths = [];
    const ctx = {beginPath() {}, moveTo() {}, arc(...args) {paths.push(args);}, stroke() {}};
    drawSeigaiha({W: 200, H: 100, ctx, sc: {fg: '#ffffff', accent: '#ffff00', bg: '#000000'}, lt}, right);
    return paths;
  }
  const initial = arcs(0, true);
  assert.deepEqual([...new Set(initial.map(a => a[2]))], [2.25,4.5,6.75,9]);
  assert.equal(initial[1][0] - initial[0][0], 18);
  assert.equal(arcs(1,true)[0][0] + arcs(1,false)[0][0], 2 * initial[0][0]);
  assert.deepEqual(arcs(2 / 0.45, true), initial);
});

test('cropMarks stagger clockwise, add registration circles and fade on exit', () => {
  function sample(lt, big = true, pOut = 0, w = 200) {
    const lines = [], rings = [];
    const ctx = {beginPath() {}, moveTo() {}, stroke() {},
      lineTo(x,y) {lines.push([x,y,this.globalAlpha,this.strokeStyle]);},
      arc(x,y,r) {rings.push([x,y,r]);}};
    drawCropMarks({W: 1920,H: 1080,ctx,sc: {fg:'#ffffff',accent:'#ffff00',bg:'#000000'},lt,pOut},
      {x0: 200,x1: 200+w,y0: 200,y1: 300},big,true);
    return {lines,rings};
  }
  assert.deepEqual([0,0.04,0.09,0.14].map(t => sample(t).lines.length), [0,4,8,12]);
  const full = sample(1);
  assert.equal(full.lines.length,24);
  assert.deepEqual(full.lines[0],[134,173,0.9,'#ffffff']);
  assert.deepEqual(full.rings[0],[300,154,6]);
  assert.equal(full.rings.length,4);
  assert.equal(full.lines.at(-1)[3],'#ffff00');
  assert.equal(sample(1,false).lines.length,20);
  assert.equal(sample(1,false,0,50).lines.length,24);
  assert.deepEqual(sample(1,true,1),{lines:[],rings:[]});
  assert.deepEqual(sample(1),full);
});

test('seigaiha standalone overlays preserve state and follow the supplied clock', async () => {
  const {drawBackground} = await import('../dist/index.js');
  let depth = 0;
  const sample = seconds => {
    const arcs = [];
    const ctx = {save() {depth++;}, restore() {depth--;}, beginPath() {}, moveTo() {}, stroke() {},
      arc(...args) {arcs.push(args);}};
    drawBackground(ctx, {width: 200, height: 100, seconds, seed: 1,
      palette: {fg: '#ffffff', accent: '#ff0000', bg: '#000000'}}, {id: 'seigaiha', right: true});
    assert.equal(depth, 0);
    return arcs;
  };
  const first = sample(0);
  assert.notDeepEqual(first, sample(1));
  assert.deepEqual(first, sample(0));
  assert.throws(() => sample(NaN), RangeError);
});

test('starfield parallax, meteor window and seed are independent of seeking', async () => {
  const {drawBackground, starfield} = await import('../dist/index.js');
  const sky = (seconds, seed = 42, speed = 1, shoot = true) => {
    const stars = [];
    const ctx = {save() {}, restore() {}, translate() {}, rotate() {},
      createLinearGradient() {return {addColorStop() {}};},
      fillRect(...rect) {stars.push([...rect, this.globalAlpha]);}};
    drawBackground(ctx, {width: 640, height: 360, seconds, seed, palette: {}}, {id: 'starfield', speed, shoot});
    return stars;
  };
  const start = sky(0), mid = sky(0.65);
  assert.equal(start.length, 154 + 18);
  assert.equal(mid.length, start.length + 1);
  assert.equal(sky(0.65, 42, 1, false).length, start.length);
  assert.equal(sky(1.05).length, start.length);
  assert.deepEqual(sky(0.325, 42, 2), mid);
  assert.notDeepEqual(sky(0, 43), start);
  assert.deepEqual(sky(0), start);
  for (const [index, velocity] of [[0, 0.006], [90, 0.018], [136, 0.045]]) {
    const dx = (mid[index][0] - start[index][0] + 704) % 704;
    assert.ok(Math.abs(dx - 0.65 * velocity * 360 * 1.1) < 1e-9);
  }
  assert.throws(() => starfield({params: {speed: 4}}));
  assert.throws(() => starfield({params: {shoot: 1}}));
});
