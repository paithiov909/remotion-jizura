import React from 'react';
import {CanvasImage, HtmlInCanvas, staticFile, useCurrentFrame} from 'remotion';
import {blur} from '@remotion/effects/blur';
import {JizuraScene, JizuraCut, center, pop, wipe, drift, breathe, kasumi, checkerStrip, sliceGlitch, mixed, slideLeft, shrink, scatter, jitter, brackets, rings, reticle, radar, starfield, seigaiha, pushIn, handheld, cropMarks,
  spin, fadeStagger, waveIn, wave, orbitSmall, dangle, defineLayoutEffect, type JizuraCutProps, type JizuraSceneProps} from 'remotion-jizura';
import {offsetLines, glyphWave, boxRule} from '../examples/custom/effects.tsx';
import {imageSource} from '../examples/image-effects/ImageEffects.tsx';
import {getPortCase, sceneDuration, type PortCase} from './port-cases.ts';

// Fixture uses the existing public sy capability; no new custom context field.
const motionScale = defineLayoutEffect({id: 'port.motionScale', name: 'Motion scale fixture', description: 'Measured text with a fixed vertical scale for pivot verification.', tags: [],
  schema: {sy: {type: 'number', default: 1, min: 0.25, max: 4, description: 'Vertical item scale.'}},
  layout: ({width, height, params, fitText}) => [{x: width / 2, y: height / 2, sy: params.sy,
    size: fitText({maxWidth: width * 0.8, maxHeight: height * 0.4, maxSize: 64})}],
});
export type PortInput = {caseId: string; edit?: boolean; fontSrc?: string};
export function portInputs(spec: PortCase, edit = false, fontSrc = '/NotoSansJP.ttf') {
  const scene: Omit<JizuraSceneProps, 'children'> = {width: spec.width, height: spec.height,
    durationInFrames: sceneDuration(spec), seed: spec.seed, background: spec.background, motionFps: spec.motionFps,
    font: {family: 'Noto Sans JP', weight: 700, style: 'normal', src: fontSrc}, style: {fontSize: 64}};
  const cut: {-readonly [K in keyof JizuraCutProps]: JizuraCutProps[K]} = {text: spec.text, from: spec.from, durationInFrames: spec.duration,
    enterDurationInFrames: spec.enter, exitDurationInFrames: spec.exit, seed: spec.seed,
    layout: center({seed: spec.seed, params: {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false,
      ...spec.layout, ...(edit ? {ox: spec.layout?.ox === 0.12 ? -0.12 : 0.12} : {})}}), enter: null, exit: null, hold: null, decor: []};
  const p = spec.preset;
  const enterFactories = {spin, fadeStagger, waveIn};
  if (p in enterFactories) cut.enter = enterFactories[p as keyof typeof enterFactories]({seed: spec.seed});
  const holdFactories = {wave, orbitSmall, dangle};
  if (p in holdFactories) cut.hold = holdFactories[p as keyof typeof holdFactories]({seed: spec.seed, params: {amount: spec.holdAmount ?? 1}});
  if (spec.motionPop) cut.enter = pop({seed: spec.seed});
  if (spec.motionSy) cut.layout = motionScale({seed: spec.seed, params: {sy: edit ? 1 : spec.motionSy}});
  if (spec.motionBreathe) cut.hold = breathe({seed: spec.seed});
  if (spec.motionShrink) cut.exit = shrink({seed: spec.seed});
  if (spec.motionMixed) cut.layout = mixed({seed: spec.seed, params: {mode: 'line', rotAmp: 6, smallK: 0.5, accentIdx: 2, ...spec.mixed, ...(edit ? {mode: 'stair', rotAmp: 0} : {})}});
  if (p === 'pop' || p === 'combined') cut.enter = pop({seed: spec.seed});
  if (p === 'wipe') cut.enter = wipe({seed: spec.seed});
  if (p === 'scatter') {cut.exit = scatter({seed: spec.seed}); cut.hold = wave({seed: spec.seed});}
  if (p === 'drift' || p === 'combined') cut.exit = drift({seed: spec.seed});
  if (p === 'breathe' || p === 'combined') cut.hold = breathe({seed: spec.seed});
  if (p === 'kasumi' || p === 'combined') cut.decor = [kasumi({seed: spec.seed, params: {n: 2, right: false, ...spec.decor}})];
  if (p === 'checker' || p === 'combined') cut.decor = [...cut.decor!, checkerStrip({seed: spec.seed, params: {v: 2, right: false, low: true, accent: true, ...spec.decor}})];
  if (p === 'mixed' || p === 'batch' || p === 'mixed-breathe-shrink') cut.layout = mixed({seed: spec.seed, params: {
    mode: 'line', rotAmp: 6, smallK: 0.5, accentIdx: 2, ...spec.mixed, ...(edit ? {mode: spec.mixed?.mode === 'stair' ? 'wave' : 'stair', rotAmp: 0} : {})}});
  if (p === 'slideLeft' || p === 'batch') cut.enter = slideLeft({seed: spec.seed});
  if (p === 'shrink' || p === 'batch' || p === 'mixed-breathe-shrink') cut.exit = shrink({seed: spec.seed});
  if (p === 'shrink' || p === 'mixed-breathe-shrink') cut.hold = breathe({seed: spec.seed});
  if (p === 'jitter' || p === 'batch') cut.hold = jitter({seed: spec.seed, params: {amount: spec.jitterAmount ?? 1}});
  if (p === 'pushIn') cut.decor = [...(spec.background ? [seigaiha()] : []), pushIn({params: {zoom: 1.2}}), brackets()];
  if (p === 'handheld') cut.decor = [...(spec.background ? [seigaiha()] : []), handheld({seed: spec.seed, params: {amount: 2, speed: 1.5}}), brackets()];
  if (p === 'cropMarks') {
    cut.decor = [cropMarks({params: {big: spec.background !== null, accent: spec.background !== null}})];
    if (spec.exit) cut.exit = shrink();
  }
  if (p === 'starfield') cut.decor = [starfield({seed: spec.seed, params: {shoot: !!spec.background}})];
  if (p === 'seigaiha' && spec.enter) cut.enter = pop({seed: spec.seed});
  if (p === 'seigaiha' && spec.exit) cut.exit = shrink({seed: spec.seed});
  if (p === 'seigaiha') cut.decor = [seigaiha({params: {right: spec.decor?.right ?? true}})];
  if (p === 'rings' || p === 'reticle' || p === 'radar') {
    cut.decor = [p === 'rings' ? rings({seed: spec.seed, params: {n: spec.decor?.n ?? 2}})
      : (p === 'reticle' ? reticle : radar)({seed: spec.seed, params: {right: true, low: false}})];
    if (spec.enter) cut.enter = pop({seed: spec.seed});
    if (spec.exit) cut.exit = shrink({seed: spec.seed});
  }
  if (p === 'brackets' || p === 'brackets-pop' || p === 'batch') cut.decor = [brackets({seed: spec.seed, params: {pad: 18, stroke: 2.2, accent: false, ...spec.brackets}})];
  if (p === 'brackets-pop') {cut.enter = pop({seed: spec.seed}); if (spec.exit) cut.exit = shrink({seed: spec.seed});}
  if (p === 'brackets') cut.exit = shrink({seed: spec.seed});
  if (p === 'custom') {
    const opts = spec.custom!;
    cut.layout = offsetLines({seed: spec.seed, params: {offset: edit ? (opts.offset === 0.1 ? -0.1 : 0.1) : opts.offset}});
    cut.enter = pop({seed: spec.seed}); cut.exit = drift({seed: spec.seed});
    cut.hold = glyphWave({seed: spec.seed, params: {amplitude: opts.amplitude, cycles: opts.cycles}});
    cut.decor = [boxRule({seed: spec.seed, params: {thickness: opts.thickness, accent: opts.accent}})];
  }
  return {scene, cut, config: {width: spec.width, height: spec.height, fps: spec.fps}};
}
export function imageParameters(spec: PortCase, frame: number, edit = false) {
  const active = frame >= spec.from && frame < spec.from + spec.duration, im = spec.image!;
  return {active, target: im.target, mode: im.mode,
    slice: {amount: edit ? (im.amount === 0 ? 1 : 0) : im.amount, displacement: 0.05, bands: 18, seed: spec.seed,
      frame: active ? frame - spec.from : 0, fps: spec.fps, rate: 12, disabled: !active || im.mode === 'standard'},
    blur: {radius: edit ? (im.radius === 0 ? 4 : 0) : im.radius, disabled: !active || im.mode === 'glitch'}};
}
export function PortScene({caseId, edit = false, fontSrc = staticFile('NotoSansJP.ttf')}: PortInput) {
  const spec = getPortCase(caseId), frame = useCurrentFrame();
  const {scene, cut} = portInputs(spec, spec.kind === 'text' && edit, fontSrc);
  const content = <JizuraScene {...scene}><JizuraCut {...cut} /></JizuraScene>;
  if (spec.kind === 'text') return content;
  const params = imageParameters(spec, frame, edit);
  const effects = params.mode === 'reverse'
    ? [sliceGlitch(params.slice), blur(params.blur)] : [blur(params.blur), sliceGlitch(params.slice)];
  if (params.target === 'image') return <CanvasImage src={imageSource} width={spec.width} height={spec.height} effects={effects} />;
  return <HtmlInCanvas width={spec.width} height={spec.height} pixelDensity={1} effects={effects}>{content}</HtmlInCanvas>;
}
