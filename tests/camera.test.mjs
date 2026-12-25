import {handheldPose} from '../dist/effects/camera.js';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateCamera} from '../dist/index.js';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';

const frame = {width: 640, height: 360, localFrame: 12, fps: 24, seed: 7, durationInFrames: 25};
test('camera centers, then scales, shears, rotates and translates', () => {
  for (const [width,height] of [[640,360],[360,640]]) {
    const {matrix,style} = evaluateCamera({...frame,width,height}, ({seconds,progress,seed}) =>
      ({x: seed, y: seconds, rotation: 90, skewX: 45, scaleX: 2, scaleY: 2 * progress}));
    const [a,b,c,d,e,f] = matrix, x = width/2 + 2, y = height/2 + 3;
    assert.ok(Math.abs(a*x+c*y+e - (width/2+4)) < 1e-9);
    assert.ok(Math.abs(b*x+d*y+f - (height/2+7.5)) < 1e-9);
    assert.equal(style.transform, 'matrix(' + matrix.join(',') + ')');
    assert.ok(renderToStaticMarkup(createElement('div',{style},createElement('span',{},'A'))).includes(style.transform));
  }
});
test('camera seeks independently and rejects invalid inputs', () => {
  const at = localFrame => evaluateCamera({...frame,localFrame}, ({progress}) => ({x: progress}));
  assert.deepEqual([24,0,12,24].map(i => at(i).matrix[4]), [1,0,0.5,1]);
  assert.throws(() => evaluateCamera({...frame,fps: 0}, () => ({})), RangeError);
  assert.throws(() => evaluateCamera(frame, () => ({x: NaN})), RangeError);
});

test('handheld is bounded, reversible and independent of frame rate', () => {
  const at = (localFrame, amount = 1, speed = 1, seed = 7, fps = 24) =>
    evaluateCamera({...frame,localFrame,seed,fps}, t => handheldPose(t, amount, speed)).matrix;
  const sample = at(12);
  assert.notDeepEqual(sample, at(12,1,1,8));
  assert.deepEqual(sample, at(6,1,2));
  assert.deepEqual(sample, at(24,1,1,7,48));
  assert.deepEqual(at(4,0), [1,0,0,1,0,0]);
  assert.deepEqual(at(12), sample);
  for (let i=0; i<240; i++) {
    const [a,b,c,d,e,f] = at(i);
    assert.ok(Math.abs(a*320+c*180+e-320) <= 640*0.007);
    assert.ok(Math.abs(b*320+d*180+f-180) <= 360*0.009);
    assert.ok(Math.abs(Math.atan2(b,a)) <= 0.7*Math.PI/180);
    assert.ok(Math.abs(Math.hypot(a,b)-1.012)<1e-12);
  }
});
