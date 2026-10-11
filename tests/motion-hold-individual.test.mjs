import test from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../dist/index.js';
import {waveChar, orbitSmallChar, dangleChar} from '../dist/effects/motion-hold.js';
import {prepareScene, finalizeScene} from '../dist/core/scene-plan.js';
import {measureCenterCut} from '../dist/canvas/center.js';
import {measureMixedCut} from '../dist/canvas/mixed.js';
import {measureCustomCut} from '../dist/canvas/custom-layout.js';
import {createCanvasFrame} from '../dist/canvas/frame.js';
import {prepareEffectItems} from '../dist/canvas/effect-frame.js';
import installUtil from '../legacy/jizura/engine/util.ts';
import installText from '../legacy/jizura/engine/text.ts';
import installAnimation from '../legacy/jizura/effects/core/animation.ts';
import installExit from '../legacy/jizura/effects/packs/exit.ts';
import installExitB from '../legacy/jizura/effects/packs/exitB.ts';
const J={registerBaseline(g,id,d){(this[g]??={})[id]=d;},registerBaselineAll(g,ds){for(const [id,d] of Object.entries(ds))this.registerBaseline(g,id,d);}};
installUtil(J);installText(J);installAnimation(J);installExit(J);installExitB(J);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,`${a} != ${b}`);
const compare=(a,b)=>{assert.equal(!!a.hide,!!b.hide);for(const key of ['dx','dy','rot','s','a'])close(a[key]??(['s','a'].includes(key)?1:0),b[key]??(['s','a'].includes(key)?1:0));};
const helpers={wave:(s,i,size,sy,t,k)=>waveChar(i,size,t,k),orbitSmall:(s,i,size,sy,t,k)=>orbitSmallChar(s,i,size,t,k),dangle:dangleChar};
const original=(id,seed,i,size,sy,t,k)=>{const it={seed,size,sy,charFns:[]};J.hold[id].apply({lt:t,ltb:t,fx:{motion:0.7}},it,k);return it.charFns[0]?.(i,{h:size},17)??{};};
for(const id of Object.keys(helpers)) {
  test(`${id} independent original equations/amount/seed/time/threshold and pivot`,()=>{
    for(const seed of [0,1234,4294967295])for(const i of [0,1,7,16])for(const sy of [0.5,1,1.6])for(const t of [0,0.1,0.7,1.7,3.4,9.25])for(const hold of [0,0.001,0.005,0.01,0.5,1])for(const amount of [0,1,2]) {
      const k=hold*amount, actual=helpers[id](seed,i,64,sy,t,k),expected=original(id,seed,i,64,sy,t,k);compare(actual,expected);
      if(id==='dangle'){
        const angle=(actual.rot??0)*Math.PI/180, hh=64*sy/2;
        close((actual.dx??0)+hh*Math.sin(angle),0);close((actual.dy??0)-hh*Math.cos(angle),-hh);
      }
    }
    if(id==='orbitSmall'){
      const dirs=new Set();
      for(const seed of [0,1234,4294967295]){
        compare(helpers[id](seed,3,64,1,0.3,1),helpers[id](seed,3,64,1,2,1));
        dirs.add(Math.sign(orbitSmallChar(seed,0,64,0.1,1).dy));
      }
      assert.deepEqual([...dirs].sort(),[-1,1]);
      assert.deepEqual(orbitSmallChar(0,0,64,1,0.00999),{});assert.ok(Object.keys(orbitSmallChar(0,0,64,1,0.01)).length);
    }
    for(const amount of [-0.01,2.01,NaN,Infinity,null,'1'])assert.throws(()=>api[id]({params:{amount}}),e=>e.code==='E_EFFECT');
    assert.throws(()=>api[id]({params:{unknown:1}}),e=>e.code==='E_EFFECT');
    for(const amount of [0,1,2])assert.doesNotThrow(()=>api[id]({params:{amount}}));
    const cut=api.resolveScene({durationInFrames:96},{width:640,height:360,fps:24},[{text:'朝',hold:api[id]()}]).cuts[0];assert.deepEqual(cut.hold.params,{amount:1});
    // Strength changes keep time/seed phase; dangle's angle scales, its circular
    // pivot displacement follows that angle rather than a linear translation.
    const a=helpers[id](1234,4,64,1.6,0.8,1),b=helpers[id](1234,4,64,1.6,0.8,2);
    for(const key of (id==='dangle'?['rot']:id==='wave'?['dy','rot']:['dx','dy']))close(b[key],a[key]*2);
  });
  test(`${id} composition, immutable geometry, mixed parent seed, short/D1, quantized reverse seek`,async()=>{
    for(const layout of ['center','mixed','scaled'])for(const duration of [1,7,96])for(const amount of [0,1,2])for(const motionFps of [null,12]){
      const scaled=api.defineLayoutEffect({id:'node.scale',name:'Scale fixture',description:'Pivot geometry fixture.',tags:[],schema:{},layout:({width,height})=>[{x:width/2,y:height/2,size:64,sy:1.6}]});
      const phase=duration===1?0:duration===7?2:18;
      const prepared=prepareScene({durationInFrames:duration+3,motionFps,style:{fontSize:64}},{width:360,height:640,fps:24},[{text:'W *朝*　i\nかな 夜',from:1,durationInFrames:duration,enterDurationInFrames:phase,exitDurationInFrames:phase,
        layout:layout==='scaled'?scaled():api[layout]({seed:0,params:layout==='mixed'?{mode:'wave',rotAmp:20}:{sx:1,track:0.08,ox:0,oy:0,sub:false,under:false,accent:false}}),enter:api.pop({seed:0}),hold:api[id]({seed:1234,params:{amount}}),exit:api.shrink(),decor:[]}]);
      const plan=await finalizeScene(prepared,{prepareFonts(){},measureCut:(c,s)=>(layout==='mixed'?measureMixedCut:layout==='scaled'?measureCustomCut:measureCenterCut)(c,s,(_,ch)=>ch==='W'?1.2:ch==='i'?0.3:1)});
      const snapshot=JSON.stringify(plan),seen=new Map(),frames=[0,1,2,3,4,Math.max(1,phase),phase+1,Math.floor(duration/2)+1,duration-phase+1,duration,duration+1,duration+3].filter(f=>f<=duration+3);
      for(const frame of [...frames,...frames.toReversed()]){
        const work=createCanvasFrame(plan,frame),motions=prepareEffectItems(work),value=JSON.stringify([work,motions]);if(seen.has(frame))assert.equal(value,seen.get(frame));seen.set(frame,value);if(!work.cut)continue;
        for(const [j,base] of work.cut.geometry.items.entries())for(const g of base.glyphs){
          if(layout==='mixed')assert.equal(g.i,0);
          const expected=work.state.applyHold?original(id,J.h(work.cut.prepared.hold.seed,(base.index??0)+1,7),g.i,base.size,base.sy,work.state.evaluationSeconds,work.state.holdAmount*amount):{};
          if(work.state.applyEnter){const old={seed:J.h(work.cut.prepared.enter.seed,(base.index??0)+1,7),charFns:[]};J.enter.pop.apply({},old,work.state.pIn);const e=old.charFns[0](g.i,g,base.glyphs.length)??{};expected.hide=e.hide;expected.s=e.s;expected.rot=(expected.rot??0)+(e.rot??0);}
          if(work.state.applyExit)expected.a=1-work.state.pOut**6;
          compare(motions[j].chars[g.i]??{},expected);
        }
      }
      assert.equal(JSON.stringify(plan),snapshot);
    }
  });
}
