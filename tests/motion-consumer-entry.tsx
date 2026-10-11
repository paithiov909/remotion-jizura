// Public-only fixed input used in both workspace and installed tarball bundles.
import React from 'react';
import {Composition, registerRoot, staticFile} from 'remotion';
import {JizuraScene, JizuraCut, center, spin, fadeStagger, waveIn, type EnterInput} from 'remotion-jizura';
export const motionConsumerIds = ['spin', 'fadeStagger', 'waveIn'] as const;
type Props = {effect: typeof motionConsumerIds[number]};
function MotionConsumer({effect}: Props) {
  const enter: EnterInput = {spin, fadeStagger, waveIn}[effect]({seed: 1234, params: {}});
  return <JizuraScene width={640} height={360} durationInFrames={99} seed={1234} background="#16324F"
    font={{family: 'Noto Sans JP', weight: 700, style: 'normal', src: staticFile('NotoSansJP.ttf')}} style={{fontSize: 64}}>
    <JizuraCut text="文字が動く、景色が変わる" seed={1234} from={1} durationInFrames={96} enterDurationInFrames={18} exitDurationInFrames={0}
      layout={center({seed: 1234, params: {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false}})}
      enter={enter} hold={null} exit={null} decor={[]} />
  </JizuraScene>;
}
registerRoot(() => <Composition id="MotionConsumer" component={MotionConsumer} defaultProps={{effect: 'spin'}} width={640} height={360} fps={24} durationInFrames={100} />);
