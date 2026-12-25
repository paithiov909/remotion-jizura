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
