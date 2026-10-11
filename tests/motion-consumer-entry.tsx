// Public-only fixed input used in both workspace and installed tarball bundles.
import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {JizuraScene, JizuraCut, center, spin, fadeStagger, waveIn, wave, orbitSmall, dangle, type EnterInput, type HoldInput} from 'remotion-jizura';
export const motionConsumerIds = ['spin', 'fadeStagger', 'waveIn', 'wave', 'orbitSmall', 'dangle'] as const;
type Props = {effect: typeof motionConsumerIds[number]};
function MotionConsumer({effect}: Props) {
  const enters = {spin, fadeStagger, waveIn}, holds = {wave, orbitSmall, dangle};
  const enter: EnterInput = effect in enters ? enters[effect as keyof typeof enters]({seed: 1234, params: {}}) : null;
  const hold: HoldInput = effect in holds ? holds[effect as keyof typeof holds]({seed: 1234, params: {amount: 1}}) : null;
  return <JizuraScene width={640} height={360} durationInFrames={99} seed={1234} background="#16324F"
    font={{family: 'Noto Sans JP', weight: 700, style: 'normal', src: staticFile('NotoSansJP.ttf')}} style={{fontSize: 64}}>
    <JizuraCut text="文字が動く、景色が変わる" seed={1234} from={1} durationInFrames={96} enterDurationInFrames={enter ? 18 : 0} exitDurationInFrames={0}
      layout={center({seed: 1234, params: {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false}})}
      enter={enter} hold={hold} exit={null} decor={[]} />
  </JizuraScene>;
}
registerRoot(() => <Composition id="MotionConsumer" component={MotionConsumer} defaultProps={{effect: 'spin'}} width={640} height={360} fps={24} durationInFrames={100} />);
