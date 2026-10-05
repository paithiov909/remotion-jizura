import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement, Fragment} from 'react';
import {createPortal} from 'react-dom';
import {Sequence} from 'remotion';
import * as api from '../dist/index.js';
import {prepareScene, finalizeScene} from '../dist/core/scene-plan.js';
import {collectCuts, prepareSceneFromProps} from '../dist/react/collect-cuts.js';
import {h, sid, rng, cutSeed, selectionSeed, effectSeed, parameterSeed, itemSeed} from '../dist/core/random.js';
import installUtil from '../legacy/jizura/engine/util.ts';
import installLayouts from '../legacy/jizura/effects/core/layouts.ts';
const config = {width: 640, height: 360, fps: 24};
const plan = (cuts, props = {}, video = config) => prepareScene({durationInFrames: 60, ...props}, video, cuts);
const err = (code, path) => e => e instanceof api.JizuraError && e.code === code && (!path || e.path === path);
const durations = scene => scene.cuts.map(c => c.durationInFrames);
const froms = scene => scene.cuts.map(c => c.from);
const texts = n => Array.from({length: n}, (_, i) => ({text: String(i)}));

test('seed primitives match the retained util implementation exactly, including zero', () => {
  const J = {}; installUtil(J);
  for (const s of ['', 'cut', 'select', 'params', '😀', '漢字', '\uD800']) assert.equal(sid(s), J.sid(s));
  for (const args of [[0], [1], [0, 0, 0, 0, 0], [4294967295, 99, 4, 8, 0], [20260922, 1, sid('cut')]]) assert.equal(h(...args), J.h(...args));
  for (const s of [0, 1, 20260922, 4294967295]) {
    const a = rng(s), b = J.rng(s);
    for (let i = 0; i < 20; i++) assert.equal(a(), b());
    assert.equal(a.int(1, 3), b.int(1, 3)); assert.equal(a.range(-0.1, 0.2), b.range(-0.1, 0.2));
    assert.equal(a.chance(0.5), b.chance(0.5)); assert.equal(a.pick(['a', 'b']), b.pick(['a', 'b']));
  }
});
test('group seed derivation and old parameter call order preserve partial overrides', () => {
  const J = {FONTS: {face: {}}, registerBaselineAll: (_group, defs) => {J.layouts = defs;}};
  installUtil(J); installLayouts(J);
  for (const cut of [0, 1, 1234, 4294967295]) {
    const c = plan([{text: '朝', seed: cut}]).cuts[0];
    assert.equal(c.enter.id, J.rng(selectionSeed(cut, 'enter')).pick(['pop', 'wipe']));
    assert.equal(c.decor[0].id, J.rng(selectionSeed(cut, 'decor')).pick(['kasumi', 'checkerStrip']));
    const s = effectSeed(cut, 'layout', 'center', 0);
    const {font, ...expected} = J.layouts.center.plan(J.rng(parameterSeed(s)), {}, {fonts: {display: ['face'], serif: ['face']}});
    assert.deepEqual(c.layout.params, expected);
    assert.equal(c.layout.seed, s); assert.equal(c.layout.itemSeed, itemSeed(s, 0));
    const r = J.rng(parameterSeed(c.decor[0].seed)); r.int(1, 1e9);
    const decorExpected = {n: r.int(1, 3), right: r.chance(0.5), low: r.chance(0.5), accent: r.chance(0.4), corner: r.chance(0.5), big: r.chance(0.4), mode: r.pick(['count', 'index']), from: r.int(0, 20), to: r.int(30, 999), v: r.int(0, 5), r: r()};
    assert.deepEqual(c.decor[0].params, decorExpected);
    const overridden = plan([{text: '朝', seed: cut, layout: api.center({params: {sx: 1, under: false}})}]).cuts[0];
    assert.deepEqual(overridden.layout.params, {...expected, sx: 1, under: false});
  }
});
