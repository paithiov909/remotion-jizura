// Site presentation only. Package metadata and public types remain independent.
export const config = {width: 640, height: 360, fps: 24, durationInFrames: 96};
export const text = '文字が動く、*景色*が変わる';
export const sceneSeed = 20261011;
export const font = {family: 'Noto Sans JP', weight: 700, file: 'NotoSansJP.ttf'};
export const groups = ['layout', 'enter', 'hold', 'exit', 'decor', 'image'];
export const origins = ['builtin', 'native-image', 'caller-example'];
const entry = (group, id, params = {}, frame = 40, sampleText = text) => ({
  key: `${group}/${id}`, group, id, mode: group === 'image' ? 'video' : 'player', params, frame,
  input: {text: sampleText, seed: sceneSeed, effectSeed: 1234, params}, example: 'single',
});
export const demos = [
  entry('layout', 'center', {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false}),
  entry('layout', 'mixed', {mode: 'wave', rotAmp: 6, smallK: 0.5, accentIdx: 2}),
  entry('enter', 'pop', {}, 10),
  entry('enter', 'wipe', {}, 10),
  entry('enter', 'slideLeft', {}, 10),
  entry('enter', 'spin', {}, 10),
  entry('enter', 'fadeStagger', {}, 10),
  entry('enter', 'waveIn', {}, 10),
  entry('hold', 'breathe'),
  entry('hold', 'jitter', {amount: 1}),
  entry('hold', 'wave', {amount: 1}),
  entry('hold', 'orbitSmall', {amount: 1}),
  entry('hold', 'dangle', {amount: 1}),
  entry('exit', 'drift', {}, 82),
  entry('exit', 'shrink', {}, 82),
  entry('exit', 'scatter', {}, 86),
  entry('decor', 'kasumi', {n: 2, right: true, low: false, accent: true, corner: false, big: false, mode: 'count', from: 0, to: 96, v: 2, r: 0.4}),
  entry('decor', 'checkerStrip', {n: 2, right: true, low: false, accent: true, corner: false, big: false, mode: 'count', from: 0, to: 96, v: 2, r: 0.4}),
  entry('decor', 'rings', {n: 2}),
  entry('decor', 'reticle', {right: true, low: false}),
  entry('decor', 'radar', {right: false, low: true}),
  entry('decor', 'seigaiha', {right: true}),
  entry('decor', 'starfield', {speed: 1, shoot: true}, 16, '星を*たどる*'),
  entry('decor', 'pushIn', {zoom: 1.3}, 60, '近づく*景色*'),
  entry('decor', 'handheld', {amount: 2, speed: 1.5}, 40, '揺れる*街*'),
  entry('decor', 'cropMarks', {big: true, accent: true}, 18, '印刷*見本*'),
  entry('decor', 'brackets', {pad: 18, stroke: 2.2, accent: false}),
  entry('layout', 'example.offsetLines', {offset: -0.06}),
  entry('hold', 'example.glyphWave', {amplitude: 12, cycles: 0.8}),
  entry('decor', 'example.boxRule', {thickness: 4, accent: true}),
  entry('image', 'io.jizura.sliceGlitch', {amount: 0.65, displacement: 0.05, bands: 18, rate: 12, seed: 1234}),
];

export const assetStem = key => key.replace('/', '--');
export const routePath = (locale, suffix = '') => `${locale}/${suffix ? `${suffix}/` : ''}`;
export function routes() {
  return ['ja', 'en'].flatMap(locale => [
    {locale, kind: 'home', path: routePath(locale)},
    {locale, kind: 'catalog', path: routePath(locale, 'catalog')},
    ...groups.map(group => ({locale, kind: 'group', group, path: routePath(locale, `catalog/${group}`)})),
    ...demos.map(demo => ({locale, kind: 'detail', key: demo.key, path: routePath(locale, `catalog/${demo.key}`)})),
  ]);
}
