import {staticFile} from 'remotion';
import {JizuraScene, JizuraCut, kasumi, checkerStrip} from 'remotion-jizura';

// Composition / Player: 640 × 360, 24 fps, 96 frames.
export const Demo = (
  {fontSrc = staticFile('NotoSansJP.ttf')}: {fontSrc?: string},
) => (
  <JizuraScene durationInFrames={96} seed={20260922} background="#172c36"
    font={{family: 'Noto Sans JP', weight: 700, src: fontSrc}}
    style={{fontSize: 48, palette: {fg: '#F7F8F2', accent: '#A4E0CF'}}}>
    <JizuraCut text="文字が動く、" seed={1234}
      from={0} durationInFrames={48} />
    <JizuraCut text="*景色*が変わる" seed={1235}
      from={48} durationInFrames={48}
      hold="breathe" decor={[kasumi({seed: 889}), checkerStrip({seed: 721})]} />
  </JizuraScene>
);
