// Site presentation only. Package metadata and public types remain independent.
export const config = {width: 640, height: 360, fps: 24, durationInFrames: 96};
export const text = '文字が動く、*景色*が変わる';
export const sceneSeed = 20261011;
export const font = {family: 'Noto Sans JP', weight: 700, file: 'NotoSansJP.ttf'};
export const groups = ['layout', 'enter', 'hold', 'exit', 'decor', 'image'];
export const origins = ['builtin', 'native-image', 'caller-example', 'standard-image'];
export const groupNames = {
  ja: {layout: '配置', enter: '入場', hold: '保持', exit: '退場', decor: '装飾', image: '画像'},
  en: {layout: 'Layout', enter: 'Entrance', hold: 'Hold', exit: 'Exit', decor: 'Decoration', image: 'Image'},
};
const entry = (group, id, nameJa, nameEn, ja, en, params = {}, frame = 40) => ({
  key: `${group}/${id}`, group, id, mode: group === 'image' ? 'video' : 'player', params, frame,
  name: {ja: nameJa, en: nameEn}, description: {ja, en},
  input: {text, seed: sceneSeed, effectSeed: 1234, params},
  example: 'single', rights: {ja: 'サイト用のオリジナル文言。コードとデモはMIT、フォントはOFL。', en: 'Original text written for this site. Code and demos: MIT. Font: OFL.'},
});
export const demos = [
  entry('layout', 'center', '中央配置', 'Center', '計測した文字を中央に配置します。長い本文は幅に合わせて分割します。', 'Measured text is placed in the center; longer text is split to fit the canvas.', {sx: 1, track: 0.08, ox: 0, oy: 0, sub: false, under: false, accent: false}),
  entry('layout', 'mixed', '大小ミックス', 'Mixed sizes', '漢字・かな・英字のサイズを変え、文字に小さな回転を加えます。', 'Mixes glyph sizes by script, with small seeded rotations.', {mode: 'wave', rotAmp: 6, smallK: 0.5, accentIdx: 2}),
  entry('enter', 'pop', '逐字ポップ', 'Pop', '文字ごとの遅延、拡大と小さな回転で本文が現れます。', 'Characters appear with staggered scaling and a small rotation.', {}, 10),
  entry('enter', 'wipe', 'ワイプ', 'Wipe', '横方向のクリップと帯で本文を開きます。', 'Reveals the text with a horizontal clip and a following strip.', {}, 10),
  entry('enter', 'slideLeft', '左からスライド', 'Slide left', '左から文字を滑り込ませ、透明度を上げます。', 'Slides characters in from the left while revealing their opacity.', {}, 10),
  entry('hold', 'breathe', '呼吸', 'Breathe', '文字サイズと間隔がゆっくり周期的に変化します。', 'Text size and spacing change gently in a repeating cycle.'),
  entry('hold', 'jitter', 'ジッター', 'Jitter', '固定seedで文字を小刻みに揺らします。', 'Adds small stepped movements using a fixed seed.', {amount: 1}),
  entry('exit', 'drift', '破片ドリフト', 'Drift', '文字を小さな破片に分けて散らします。', 'Breaks the characters into small fragments and scatters them.', {}, 82),
  entry('exit', 'shrink', '収縮', 'Shrink', '文字のサイズと間隔を縮めて消します。', 'Shrinks text size and spacing as the text disappears.', {}, 82),
  entry('decor', 'kasumi', '霞', 'Kasumi', '文字の背面に丸い帯を開き、ゆっくり漂わせます。', 'Opens rounded strips behind the text and lets them drift.', {n: 2, right: true, low: false, accent: true, corner: false, big: false, mode: 'count', from: 0, to: 96, v: 2, r: 0.4}),
  entry('decor', 'checkerStrip', 'チェッカー帯', 'Checker strip', '文字の周囲に市松模様の帯を流します。', 'Moves a checker strip around the text.', {n: 2, right: true, low: false, accent: true, corner: false, big: false, mode: 'count', from: 0, to: 96, v: 2, r: 0.4}),
  entry('decor', 'brackets', '枠マーク', 'Brackets', '文字の論理boxの四隅に枠を開きます。', 'Opens corner marks around the logical text box.', {pad: 18, stroke: 2.2, accent: false}),
  entry('layout', 'example.offsetLines', '上下オフセット', 'Offset lines', '利用側で定義する配置例。本文を中央から少し上へ動かします。', 'A caller-defined layout that places the text a little above the center.', {offset: -0.06}),
  entry('hold', 'example.glyphWave', '文字の波', 'Glyph wave', '利用側で定義する保持例。各文字が正弦波に沿って上下します。', 'A caller-defined hold effect that moves each glyph along a sine wave.', {amplitude: 12, cycles: 0.8}),
  entry('decor', 'example.boxRule', '下のアクセント線', 'Box rule', '利用側で定義する装飾例。文字boxの下に線を描きます。', 'A caller-defined decoration that draws a rule under the text box.', {thickness: 4, accent: true}),
  entry('image', 'io.jizura.sliceGlitch', '画像スライス', 'Slice glitch', '画像全体を水平帯に分け、横へずらします。このデモは動画です。', 'Splits the whole image into horizontal bands and displaces them. This demo is a video.', {amount: 0.65, displacement: 0.05, bands: 18, rate: 12, seed: 1234}),
  entry('image', 'dev.remotion.effects.blur', '標準ぼかし', 'Standard blur', 'Remotion標準の画像ぼかし。デモでは半径を0〜12pxで変化させます。', 'Remotion’s standard image blur. The demo varies its radius from 0 to 12 pixels.', {radius: [0, 12]}),
];

export const notesEn = {
  center: 'Subtitle requires lineText to differ from the cut text. This demo disables subtitle and underline.',
  mixed: 'One font. Spaces and line breaks are removed; ten or more glyphs use two lines. Logical bounds exclude rotation. Style track/lead do not affect placement.',
  pop: 'Intensity and speed are fixed. Adjust the cut entrance duration.',
  wipe: 'Includes the following strip. The seed determines direction; adjust the entrance duration.',
  slideLeft: 'Uses per-glyph staggering with center layout. Mixed layout creates one item per glyph, so entrances become simultaneous.',
  breathe: 'The 3.5% size change and 0.03em spacing change are fixed; there are no amplitude or speed parameters.',
  jitter: 'Displacements below 0.2px are disabled. motionFps can quantize evaluation. amount multiplies displacement.',
  drift: 'Uses a fragment cache. Logical bounds do not describe the precise visible fragment bounds.',
  shrink: 'Shrinks around each item center. With mixed layout it does not gather all items into the scene center; spacing becomes negative during exit.',
  kasumi: 'Band count is 2 + (n % 2). Visibility depends on the palette and the surrounding content.',
  checkerStrip: 'Available space affects opacity. The strip can touch edges; non-overlap is not guaranteed.',
  brackets: 'Front layer. A missing box falls back to the center. Large padding or stroke can touch the canvas edges.',
  'example.offsetLines': 'One measured placement for the whole text; it does not use center’s splitting or subtitle.',
  'example.glyphWave': 'High amplitudes can reduce readability. This is a caller example, not a package export.',
  'example.boxRule': 'Follows logical bounds, not precise visible rotation or clipping bounds. This is a caller example.',
  'io.jizura.sliceGlitch': 'An image effect, not a Cut declaration. The caller supplies frame/fps/seed. HtmlInCanvas requires compatible Chrome and an experimental flag; CanvasImage is an alternative.',
  'dev.remotion.effects.blur': 'Import from @remotion/effects/blur, not remotion-jizura. Requires WebGL2. HtmlInCanvas also requires compatible Chrome and an experimental flag. radius is required; 0–100 is an editor range, not a runtime bound.',
};
export const parameterDescriptionsEn = {
  sx: 'Horizontal text scale.', track: 'Glyph spacing in em.', ox: 'Horizontal offset relative to canvas width.', oy: 'Vertical offset relative to canvas height.',
  sub: 'Show the original line when it differs from the cut text.', under: 'Draw an underline.', accent: 'Use the accent palette color.',
  n: 'Shared band-count input.', v: 'Shared variant input.', right: 'Side and direction choice.', low: 'Vertical side choice.', corner: 'Shared corner input.', big: 'Shared size input.',
  mode: 'Variant mode.', from: 'Shared start input.', to: 'Shared end input.', r: 'Shared seeded scalar input.',
  rotAmp: 'Maximum seeded rotation in degrees.', smallK: 'Base size ratio for smaller scripts; a seeded 0–0.14 is added.', accentIdx: 'Index modulo glyph count; emphasis takes priority.',
  amount: 'Effect intensity multiplier.', pad: 'Base padding; 12% of the box height is added.', stroke: 'Corner stroke width.',
  offset: 'Vertical offset relative to canvas height.', amplitude: 'Maximum vertical glyph displacement.', cycles: 'Wave speed in cycles per second.', thickness: 'Rule thickness.',
  displacement: 'Horizontal displacement relative to image width.', bands: 'Number of horizontal bands.', rate: 'Step rate in Hz.', seed: 'Deterministic effect seed.',
  frame: 'Current frame supplied by the caller.', fps: 'Frame rate supplied by the caller.', disabled: 'Disable the effect.', radius: 'Required blur radius in pixels; editor bounds are not runtime bounds.',
  horizontal: 'Apply horizontal blur.', vertical: 'Apply vertical blur.',
};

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
