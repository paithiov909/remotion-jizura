import {JizuraScene, JizuraCut, center, parseLines, type JizuraCutProps} from '../src/index.js';

import {spin, fadeStagger, waveIn, type SpinEffect, type FadeStaggerEffect, type WaveInEffect} from '../src/index.js';
const spinEffect: SpinEffect = spin({seed: 0, params: {}});
const fadeEffect: FadeStaggerEffect = fadeStagger();
const waveInEffect: WaveInEffect = waveIn();
export const EnterBatch = () => <JizuraCut text="朝" enter={spinEffect} hold={null} exit={null} decor={[]} />;
export const EnterStrings: JizuraCutProps[] = ['spin', 'fadeStagger', 'waveIn'].map(enter => ({text: '朝', enter: enter as 'spin' | 'fadeStagger' | 'waveIn'}));
// @ts-expect-error enter factories have no amount parameter.
spin({params: {amount: 1}});
void fadeEffect; void waveInEffect;

import {wave, orbitSmall, dangle, type WaveParams, type OrbitSmallParams, type DangleParams, type WaveEffect, type OrbitSmallEffect, type DangleEffect} from '../src/index.js';
const waveParams: WaveParams = {amount: 0}, orbitParams: OrbitSmallParams = {amount: 1}, dangleParams: DangleParams = {amount: 2};
const waveEffect: WaveEffect = wave({params: waveParams}), orbitEffect: OrbitSmallEffect = orbitSmall({params: orbitParams}), dangleEffect: DangleEffect = dangle({params: dangleParams});
export const HoldBatch = () => <JizuraCut text="朝" hold={waveEffect} enter={null} exit={null} decor={[]} />;
export const HoldStrings: JizuraCutProps[] = [{text:'朝',hold:'wave'},{text:'朝',hold:'orbitSmall'},{text:'朝',hold:'dangle'}];
// @ts-expect-error amount must be numeric.
dangle({params: {amount: '1'}});
void orbitEffect; void dangleEffect;

// Compile-only public API contracts; rendering is implemented in later stages.
export const declaration = <JizuraScene durationInFrames={60}>
  <JizuraCut text="朝" layout={center({params: {sx: 1, under: false}})} decor={[]} />
</JizuraScene>;
export const chunks = () => parseLines('朝/夜', {numCuts: 'auto'});
// @ts-expect-error duration is required
export const missingDuration = <JizuraScene />;
// @ts-expect-error layout cannot be disabled
export const invalidLayout: JizuraCutProps = {text: '朝', layout: null};
// @ts-expect-error unsupported effect group only accepts null
export const invalidCamera: JizuraCutProps = {text: '朝', cam: 'push'};
// @ts-expect-error numeric numCuts is not supported
export const numericChunks = () => parseLines('朝', {numCuts: 2});
