import {getEffectCatalog, type CatalogEntry, type CatalogParameter, type EffectMetadata} from 'remotion-jizura';
import {offsetLines, glyphWave, boxRule} from '../examples/custom/effects.tsx';
import {blur} from '@remotion/effects/blur';

function caller(metadata: EffectMetadata): CatalogEntry {
  return {group: metadata.group, id: metadata.id, name: metadata.name, description: metadata.description,
    kind: metadata.group === 'layout' ? 'layout' : metadata.group === 'decor' ? 'decor' : 'motion',
    origin: 'caller-example', status: 'implemented', autoSelect: false, backend: '2d',
    conditions: ['利用側でfactoryを定義', 'JizuraScene内のCut', '読み込み済みfontとCanvas 2D'],
    constraints: ['パッケージのexportではなく、利用側の独自定義です。',
      metadata.group === 'layout' ? '本文全体を1placementで配置します。centerの再分割やsubtitleは使いません。'
        : metadata.group === 'hold' ? '高いamplitudeでは可読性が変わります。'
        : '現在frameの論理boxに追従します。回転やclipの厳密な可視boxではありません。'],
    parameters: Object.fromEntries(Object.entries(metadata.schema).map(([key, field]) => [key, {
      ...field, description: ({offset: '中央からの上下移動。キャンバス高さに対する比率。', amplitude: '文字の上下変位の最大幅。', cycles: '1秒あたりの波の周期数。', thickness: 'アクセント線の太さ。', accent: 'アクセント色を使用する。'} as Record<string, string>)[key] ?? field.description,
      ...(field.type === 'number' ? {bounds: 'input'} : {}), default: {kind: 'fixed', value: field.default}, usage: 'effective',
    }])) as Record<string, CatalogParameter>,
    provenance: {description: 'source', sources: ['examples/custom/effects.tsx'], evidence: []},
    ...(metadata.layer ? {layer: metadata.layer} : {})};
}
const standard = blur({radius: 4}).definition;
const standardEntry: CatalogEntry = {
  group: 'image', id: standard.type, name: '標準blur', description: 'Remotion標準の画像ぼかし。',
  kind: 'image', origin: 'standard-image', status: 'implemented', autoSelect: false, backend: 'webgl2',
  conditions: ['@remotion/effects/blurをimport', 'WebGL2', 'CanvasImageまたはHtmlInCanvas', 'HtmlInCanvasでは対応ChromeとHTML-in-Canvas flag'],
  constraints: ['Cutの宣言ではありません。radiusは必須です。0〜100はeditor範囲で、実行時の上限ではありません。'],
  parameters: Object.fromEntries(Object.entries(standard.schema).map(([key, field]) => {
    if (field.type !== 'number' && field.type !== 'boolean') throw new Error(`Unsupported blur field: ${key}`);
    return [key, {
      ...field, ...(field.type === 'number' ? {bounds: 'editor', required: true} : {}),
      description: ({radius: 'ぼかしの半径。', disabled: 'effectを無効にする。', horizontal: '横方向のぼかし。', vertical: '縦方向のぼかし。'} as Record<string, string>)[key] ?? field.description ?? key,
      default: {kind: 'fixed', value: field.default}, usage: 'effective',
    }];
  })) as Record<string, CatalogParameter>,
  provenance: {description: 'source', sources: ['https://www.remotion.dev/docs/effects/blur'], evidence: []},
};
export const metadata = [...getEffectCatalog(), caller(offsetLines.metadata), caller(glyphWave.metadata), caller(boxRule.metadata), standardEntry];
