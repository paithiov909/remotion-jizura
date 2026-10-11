import type {CatalogEntry, CatalogParameter, CatalogQuery} from './catalog-types.js';
import {freeze} from './core/validation.js';
import {batchSchemas} from './effects/batch-schema.js';
import type {BuiltinDefinition} from './effects/definition.js';
import {mixedDefinition} from './canvas/mixed-definition.js';
import {bracketsDefinition, kasumiDefinition} from './effects/decor-definitions.js';
import {sliceGlitch} from './effects/slice-glitch.js';

const seeded = {kind: 'seeded'} as const;
const number = (min: number, max: number, description: string, unit?: string, integer = false): CatalogParameter =>
  ({type: 'number', min, max, bounds: 'input', integer, description, unit, default: seeded, usage: 'effective'});
const boolean = (description: string): CatalogParameter => ({type: 'boolean', description, default: seeded, usage: 'effective'});
const centerParams = {
  sx: number(0.25, 4, '文字幅の倍率。', 'scale'), track: number(0, 1, '文字間隔。', 'em'),
  ox: number(-0.25, 0.25, '中央からの横移動。', 'canvas width'), oy: number(-0.25, 0.25, '中央からの縦移動。', 'canvas height'),
  sub: boolean('分割前のlineTextと本文が異なる場合に元の行を小さく添える。'), under: boolean('本文の下線。'), accent: boolean('強調色以外の本文をアクセント色にする。'),
};
const decorParams = {
  n: number(1, 3, '共有parameter。', undefined, true), v: number(0, 5, '共有variant。', undefined, true),
  right: boolean('左右の選択。'), low: boolean('上下の選択。'), accent: boolean('アクセント色の選択。'),
  corner: boolean('共有parameter。'), big: boolean('共有parameter。'),
  mode: {type: 'enum', values: ['count', 'index'], description: '共有parameter。', default: seeded, usage: 'effective'} as CatalogParameter,
  from: number(0, 20, '共有parameter。', undefined, true), to: number(30, 999, '共有parameter。', undefined, true),
  r: {...number(0, 1, '共有parameter。'), exclusiveMax: true},
};
function decorSchema(effective: Record<string, string>): Record<string, CatalogParameter> {
  return Object.fromEntries(Object.entries(decorParams).map(([key, value]) => [key, {...value,
    usage: key in effective ? 'effective' : 'ignored', description: effective[key] ?? '受理する旧共有値。このeffectの描画には使用しない。'}]));
}
function builtin(group: CatalogEntry['group'], id: string, name: string, description: string,
  constraints: readonly string[], parameters: Record<string, CatalogParameter>): CatalogEntry {
  const kind = group === 'layout' ? 'layout' : group === 'decor' ? 'decor' : 'motion';
  return {group, id, name, description, kind, origin: 'builtin', status: 'implemented', autoSelect: true,
    backend: '2d', conditions: ['JizuraScene内のCut', '読み込み済みfontとCanvas 2D'], constraints,
    provenance: {description: 'source', sources: [group === 'layout' ? 'src/canvas/center.ts' : group === 'decor' ? 'src/effects/decor.ts' : 'src/effects/motion.ts'],
      evidence: ['docs/remotion/06-effect-port.md', 'docs/remotion/08-review-workbench.md']},
    parameters, ...(group === 'decor' ? {layer: id === 'kasumi' ? 'back' : 'front'} : {})};
}
function fromDefinition(definition: BuiltinDefinition): CatalogEntry {
  const {group, id, name, description, autoSelect, layer, conditions, constraints, sources, evidence} = definition;
  const parameters = Object.fromEntries(Object.entries(definition.parameters).map(([key, field]): [string, CatalogParameter] =>
    [key, field.type === 'number' ? {...field, bounds: 'input'} : {...field}]));
  return {group, id, name, description, autoSelect, conditions, constraints, parameters,
    kind: group === 'layout' ? 'layout' : group === 'decor' ? 'decor' : 'motion', origin: 'builtin', status: 'implemented', backend: '2d',
    provenance: {description: 'source', sources, evidence}, ...(layer ? {layer} : {})};
}
const entries: CatalogEntry[] = [
  builtin('layout', 'center', '中央 / center', '計測した歌詞を中央へ配置し、長さに応じて行分割する。',
    ['sub/under/accentは本文に付随する描画。subは元の行と本文が異なる場合のみ。'], centerParams),
  builtin('enter', 'pop', '逐字ポップ / pop', '文字ごとの遅延、拡大と小さな回転で入場する。',
    ['強度・速度parameterはない。Cutの入場frame数で調整する。'], {}),
  builtin('enter', 'wipe', 'ワイプ / wipe', '横clipと追従する帯で本文を開く。方向はseedで決まる。',
    ['帯を含む。強度parameterはなく入場frame数を使用する。'], {}),
  builtin('exit', 'drift', '破片ドリフト / drift', '文字を小さな破片に分け、seedに応じた方向へ散らして消す。',
    ['破片cacheを使う。論理bboxは破片の厳密な可視境界ではない。'], {}),
  builtin('hold', 'breathe', '呼吸 / breathe', '保持中の文字sizeと文字間隔を周期的に変える。',
    ['size3.5%とtrack0.03emの式は固定。振幅・速度parameterはない。'], {}),
  fromDefinition(kasumiDefinition),
  builtin('decor', 'checkerStrip', 'チェッカー帯 / checkerStrip', '歌詞boxを避けた隅で市松の帯を流す。',
    ['空間が足りないとalphaを下げる。端に触れる表現で常に非重複とは限らない。'],
    decorSchema({v: 'v%3が0/1/2なら2/3/1行。1は先細り、2は破線付き。', right: '隅の左右優先と流れる方向。', low: '隅の上下優先。', accent: 'アクセント色を使用。背景contrastでfallbackする。'})),
];
// The native descriptor owns the fixed defaults/bounds, including disabled.
const slice = sliceGlitch({}).definition;
const sliceParams = Object.fromEntries(Object.entries(slice.schema).map(([key, field]): [string, CatalogParameter] => {
  if (field.type === 'number' && field.min !== undefined && field.max !== undefined && typeof field.default === 'number') return [key, {type: 'number', min: field.min, max: field.max, bounds: 'input',
    integer: field.integer, default: {kind: 'fixed', value: field.default}, description: field.description ?? key, usage: 'effective'}];
  if (field.type === 'boolean') return [key, {type: 'boolean', default: {kind: 'fixed', value: field.default}, description: field.description ?? key, usage: 'effective'}];
  throw new Error(`Unsupported slice schema: ${key}`);
}));
entries.push({group: 'image', id: slice.type, name: '画像スライス / sliceGlitch', kind: 'image', origin: 'native-image',
  description: '画像全体を水平帯へ分けて横ずれさせる。透明alphaを保持し端をwrapする。', status: 'implemented', autoSelect: false,
  conditions: ['Remotion CanvasImageまたはHtmlInCanvas', 'HtmlInCanvas使用時は対応ChromeとHTML-in-Canvas flag'], backend: '2d',
  constraints: ['通常DOM canvasへ直接effectsは付けられない。HtmlInCanvasは対応Chromeとflagが必要。',
    'frame/fps/seedはcallerが渡す。Cutのfx宣言ではない。'],
  provenance: {description: 'source', sources: ['src/effects/slice-glitch.ts'], evidence: ['docs/remotion/10-remotion-effects.md']},
  parameters: sliceParams});

// Explicit-only batch: never change the initial automatic candidate order.
for (const [group, id, name, description, constraints] of [
  ['layout', 'mixed'],
  ['enter', 'slideLeft', '左からスライド / slideLeft', '0.5の逐字staggerとoutQuintで左から滑り込み、alphaを開く。', ['mixedは1文字1itemなので各文字の入場は同時。Cutの入場frame数で調整。']],
  ['enter', 'spin', '回転 / spin', '逐字遅延とseed方向の回転、拡大、alphaで入場する。', ['mixedは1文字itemごとに同時入場。速度はCutの入場frame数で指定。']],
  ['enter', 'fadeStagger', '字ごとフェード / fadeStagger', '逐字遅延でalphaを開き、わずかに上へ移動する。', ['空白を含むitem全glyph数で遅延。mixedは同時入場。']],
  ['enter', 'waveIn', '波立ち / waveIn', 'alphaの前線に続いて文字の上下移動と回転が減衰する。', ['mixedはindex0の波を同時評価。item回転にglyph回転を加える。']],
  ['exit', 'shrink', '収縮 / shrink', 'item中心へsizeと文字間隔を縮め、inCubicで消える。', ['mixedでは各item中心へ収縮する。全体を中央へ集約しない。trackは退場中に負になる。']],
  ['hold', 'jitter', 'ジッター / jitter', '24Hzのstepとseedで文字を小さく揺らす。', ['変位0.2px未満は無効。motionFpsでstepの評価を量子化できる。amountは変位倍率。']],
  ['hold', 'wave', 'ウェーブ / wave', '文字の上下変位と回転を保持中の連続波で動かす。', ['7rad/s、振幅size7%・回転5度×hold量×amount。mixedは各itemのindex0。']],
  ['hold', 'orbitSmall', '小さな円運動 / orbitSmall', 'seed方向で文字を小さな円軌道へ動かす。', ['周期1.7秒、半径size5%×hold量×amount。強度0.01未満は無変化。']],
  ['hold', 'dangle', 'ぶら下がり / dangle', '文字ごとのseed位相で上端をpivotに小さく振る。', ['水平組の論理上端をpivotにする。item.sizeとsyを使用。強度0.01未満は無変化。']],
  ['decor', 'brackets'],
] as const) {
  if (id === 'mixed' || id === 'brackets') {
    entries.push(fromDefinition(id === 'mixed' ? mixedDefinition : bracketsDefinition));
    continue;
  }
  const schema = batchSchemas[id] ?? {};
  const parameters = Object.fromEntries(Object.entries(schema).map(([key, field]) => [key, {...field,
    ...(field.type === 'number' ? {bounds: 'input' as const} : {}),
    default: {kind: 'fixed' as const, value: field.default}, usage: 'effective' as const}])) as Record<string, CatalogParameter>;
  const entry = builtin(group, id, name, description, constraints, parameters);
  entries.push({...entry, autoSelect: false,
    provenance: {description: 'source', sources: ['src/effects/motion.ts'], evidence: ['spin','fadeStagger','waveIn','wave','orbitSmall','dangle'].includes(id) ? ['docs/remotion/REFERENCE-EFFECTS.md'] : ['docs/remotion/13-first-effect-batch.md']}});
}
const catalog = freeze(entries);
/** Package implementations only; caller examples are supplied explicitly to searchEffects. */
export function getEffectCatalog(): readonly CatalogEntry[] {return catalog;}
/** NFKC/case-insensitive search, AND filters/tokens, stable source order; no ranking. */
export function searchEffects(query: CatalogQuery = {}, source: readonly CatalogEntry[] = catalog): readonly CatalogEntry[] {
  const allowed = ['text', 'id', 'name', 'group', 'origin'];
  for (const key of Object.keys(query)) {
    if (!allowed.includes(key)) throw new TypeError(`Unknown catalog query field: ${key}`);
  }
  const lower = (s: string) => s.normalize('NFKC').toLowerCase();
  return Object.freeze(source.filter(e => {
    const haystack = lower([e.id, e.name, e.description, e.group, e.origin, e.backend,
      ...e.conditions, ...e.constraints].join(' '));
    return (!query.group || e.group === query.group) && (!query.origin || e.origin === query.origin) &&
      (!query.id || lower(e.id) === lower(query.id)) &&
      (!query.name || lower(`${e.id} ${e.name}`).includes(lower(query.name))) &&
      lower(query.text ?? '').split(/\s+/).filter(Boolean).every(t => haystack.includes(t));
  }));
}
