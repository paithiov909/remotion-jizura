import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../dist/index.js';
import {prepareScene, finalizeScene} from '../dist/core/scene-plan.js';
import {CANDIDATES} from '../dist/effects/declarations.js';
import {measureCenterCut} from '../dist/canvas/center.js';
import {measureMixedCut} from '../dist/canvas/mixed.js';
import {createCanvasFrame} from '../dist/canvas/frame.js';
import {prepareEffectItems} from '../dist/canvas/effect-frame.js';
import {slideLeftChar, jitterChar} from '../dist/effects/motion.js';
const config = {width:640,height:360,fps:24};
test('new explicit IDs do not join automatic candidates; custom names cannot shadow them', () => {
  assert.deepEqual(CANDIDATES, {layout:['center'],enter:['pop','wipe'],exit:['drift'],hold:['breathe'],decor:['kasumi','checkerStrip']});
  for (const id of ['mixed','slideLeft','shrink','jitter','brackets']) {
    const e = api.getEffectCatalog().find(e=>e.id===id); assert.equal(e.autoSelect,false);
    assert.throws(()=>api.resolveScene({durationInFrames:60},config,[{text:'朝', [e.group]: e.group==='decor' ? [{...api[id](),params:{unknown:1}}] : {...api[id](),params:{unknown:1}}}]),err=>err.code==='E_EFFECT');
  }
  const reserved = api.defineMotionEffect({group:'hold',id:'jitter',name:'reserved',description:'reserved',tags:[],schema:{},transform:()=>({})});
  assert.throws(()=>api.resolveScene({durationInFrames:60},config,[{text:'朝',hold:reserved()}]),err=>err.code==='E_EFFECT');
});
