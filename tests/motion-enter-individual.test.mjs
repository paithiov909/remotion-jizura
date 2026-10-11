import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../dist/index.js';
import {spinChar, fadeStaggerChar, waveInChar} from '../dist/effects/motion-enter.js';
import {prepareScene, finalizeScene} from '../dist/core/scene-plan.js';
import {measureCenterCut} from '../dist/canvas/center.js';
import {measureMixedCut} from '../dist/canvas/mixed.js';
import {createCanvasFrame} from '../dist/canvas/frame.js';
import {prepareEffectItems} from '../dist/canvas/effect-frame.js';
import installUtil from '../legacy/jizura/engine/util.ts';
import installText from '../legacy/jizura/engine/text.ts';
import installAnimation from '../legacy/jizura/effects/core/animation.ts';
import installEnter from '../legacy/jizura/effects/packs/enter.ts';
const J = {registerBaseline(g,id,d) {(this[g] ??= {})[id] = d;}, registerBaselineAll(g,ds) {for (const [id,d] of Object.entries(ds)) this.registerBaseline(g,id,d);}};
installUtil(J); installText(J); installAnimation(J); installEnter(J);
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-9, `${a} != ${b}`);
const compare = (a,b) => {assert.equal(!!a.hide,!!b.hide); for(const key of ['dx','dy','rot','s','a']) close(a[key]??(['s','a'].includes(key)?1:0), b[key]??(['s','a'].includes(key)?1:0));};
const helpers = {spin:(s,i,n,p,size)=>spinChar(s,i,n,p),fadeStagger:(s,i,n,p,size)=>fadeStaggerChar(i,n,p,size),waveIn:(s,i,n,p,size)=>waveInChar(i,n,p,size)};
for (const id of Object.keys(helpers)) {
  test(`${id} original equations, seeds, indices, phase endpoints and invalid params`, () => {
    const directions = new Set();
    for(const seed of [0,1234,4294967295]) for(const n of [1,3,17]) for(const size of [1,64,200]) for(const p of [0,0.001,0.1,0.4,0.62,0.99,1]) {
      const old = {seed,size,charFns:[]}; J.enter[id].apply({},old,p);
      for(let i=0;i<n;i++) {
        const actual=helpers[id](seed,i,n,p,size), expected=old.charFns[0](i,{},n)??{};
        compare(actual,expected); if(actual.rot) directions.add(Math.sign(actual.rot));
      }
    }
    if(id==='spin') assert.deepEqual([...directions].sort(),[-1,1]);
    for(const options of [{params:{amount:1}},{params:null},{seed:-1},{seed:4294967296},{seed:NaN},{unknown:1}]) assert.throws(()=>api[id](options),e=>e.code===('seed' in options?'E_NUMBER':'E_EFFECT'));
  });
  test(`${id} composition/reflow/index domains, immutable geometry, D1 and reverse regeneration`, async () => {
    for(const layout of ['center','mixed']) for(const duration of [1,7,96]) for(const motionFps of [null,12]) {
      const phase=duration===1?0:duration===7?2:18;
      const prepared=prepareScene({durationInFrames:duration+3,motionFps,style:{fontSize:64}}, {width:360,height:640,fps:24}, [{text:'W *朝*　i\nかな 夜',from:1,durationInFrames:duration,enterDurationInFrames:phase,exitDurationInFrames:phase,
        layout:api[layout]({seed:0,params:layout==='mixed'?{mode:'wave',rotAmp:20}:{sx:1,track:0.08,ox:0,oy:0,sub:false,under:false,accent:false}}),enter:api[id]({seed:1234}),hold:api.breathe(),exit:api.shrink(),decor:[]}]);
      const plan=await finalizeScene(prepared,{prepareFonts(){},measureCut:(c,s)=>(layout==='mixed'?measureMixedCut:measureCenterCut)(c,s,(_,ch)=>ch==='W'?1.2:ch==='i'?0.3:1)});
      const snapshot=JSON.stringify(plan), records=new Map();
      const frames=[0,1,2,3,Math.max(1,phase),phase+1,Math.floor(duration/2)+1,duration,duration+1,duration+3].filter(f=>f<=duration+3);
      for(const frame of [...frames,...frames.slice().reverse()]) {
        const work=createCanvasFrame(plan,frame), motions=prepareEffectItems(work);
        const value=JSON.stringify([work,motions]); if(records.has(frame)) assert.equal(value,records.get(frame)); records.set(frame,value);
        if(!work.cut) continue;
        for(const [j,base] of work.cut.geometry.items.entries()) {
          if(layout==='mixed') {assert.equal(base.glyphs.length,1);assert.equal(base.glyphs[0].i,0);}
          else {assert.ok(base.glyphs.some(g=>g.codePointIndex!==g.i));assert.deepEqual(base.glyphs.map(g=>g.i),base.glyphs.map((_,i)=>i));}
          const old={size:base.size,seed:J.h(work.cut.prepared.enter.seed,(base.index??0)+1,7),charFns:[]};
          if(work.state.applyEnter) J.enter[id].apply({},old,work.state.pIn);
          base.glyphs.forEach(g=>{
            const expected=work.state.applyEnter?(old.charFns[0](g.i,g,base.glyphs.length)??{}):{};
            if(work.state.applyExit) expected.a=(expected.a??1)*(1-work.state.pOut**6);
            compare(motions[j].chars[g.i]??{},expected);
          });
          let size=base.size, track=base.track;
          if(work.state.applyHold) {size*=1+0.035*Math.sin(work.state.evaluationSeconds*Math.PI*2*0.9)*work.state.holdAmount;track+=0.03*Math.sin(work.state.evaluationSeconds*Math.PI*2*0.6)*work.state.holdAmount;}
          if(work.state.applyExit) {size*=1-work.state.pOut**3*0.96;track-=work.state.pOut**3*0.2;}
          close(work.items[j].size,size);close(work.items[j].track,track);
        }
      }
      assert.equal(JSON.stringify(plan),snapshot);
    }
  });
}
