import {getEffectCatalog, type CatalogEntry, type CatalogParameter, type EffectMetadata} from 'remotion-jizura';
import {blur} from '@remotion/effects/blur';
import {offsetLines, glyphWave, boxRule} from '../custom/effects.tsx';
import {catalogPresentation, type CatalogExample} from './presentation.ts';

const example = (metadata: EffectMetadata, constraints: string[]): CatalogEntry => ({
  group: metadata.group, id: metadata.id, name: metadata.name, description: metadata.description,
  kind: metadata.group === 'layout' ? 'layout' : metadata.group === 'decor' ? 'decor' : 'motion',
  origin: 'caller-example', status: 'implemented', autoSelect: false, backend: '2d',
  conditions: ['caller定義のfactoryをimport', 'JizuraScene内のCut', '読み込み済みfontとCanvas 2D'], constraints,
  provenance: {description: 'source', sources: ['examples/custom/effects.tsx'], evidence: ['docs/remotion/09-custom-effects.md']},
  parameters: Object.fromEntries(Object.entries(metadata.schema).map(([key, field]) => [key, {
    ...field, ...(field.type === 'number' ? {bounds: 'input'} : {}), default: {kind: 'fixed', value: field.default}, usage: 'effective',
  }])) as Record<string, CatalogParameter>, ...(metadata.layer ? {layer: metadata.layer} : {}),
});
const standard = blur({radius: 4}).definition;
const blurParameters = Object.fromEntries(Object.entries(standard.schema).map(([key, field]): [string, CatalogParameter] => {
  if (field.type === 'number' && typeof field.default === 'number' && field.min !== undefined && field.max !== undefined)
    return [key, {type: 'number', min: field.min, max: field.max, bounds: 'editor', required: true,
      description: '画像ぼかしの半径。schemaの0〜100はeditor範囲、実行時は有限numberが必須。', unit: 'px',
      default: {kind: 'fixed', value: field.default}, usage: 'effective'}];
  if (field.type === 'boolean') return [key, {type: 'boolean', description: field.description ?? key,
    default: {kind: 'fixed', value: field.default}, usage: 'effective'}];
  throw new Error(`Unknown blur schema: ${key}`);
}));
const blurEntry: CatalogEntry = {group: 'image', id: standard.type, name: '標準blur', description: 'Remotion標準のGaussian画像ぼかし。文字単位ではなく画像全体に作用する。',
  kind: 'image', origin: 'standard-image', status: 'implemented', autoSelect: false, backend: 'webgl2',
  conditions: ['@remotion/effects/blurをimport', 'WebGL2', 'Remotion CanvasImageまたはHtmlInCanvas', 'HtmlInCanvas使用時は対応ChromeとHTML-in-Canvas flag'],
  constraints: ['標準packageのfactoryをimportする。JIZURAのCut宣言ではない。', 'HtmlInCanvas利用時は対応Chrome/flagが必要。固定実測はsoftware WebGL2 swangle。', 'radiusは必須。editor既定40と比較例の4pxは異なる。'],
  provenance: {description: 'source', sources: ['https://www.remotion.dev/docs/effects/blur', '@remotion/effects@4.0.532/blur'],
    evidence: ['docs/remotion/10-remotion-effects.md']}, parameters: blurParameters,
};
// These caller definitions and the standard peer are deliberately outside the package catalog.
const entries: readonly CatalogEntry[] = [...getEffectCatalog(),
  example(offsetLines.metadata, ['本文全体を1placementで配置。centerの再分割やsubtitleは使わない。']),
  example(glyphWave.metadata, ['12px/0.8Hzの比較例。高振幅で可読性は変わる。']),
  example(boxRule.metadata, ['現在frameの論理boxに追従。回転/clipの厳密な可視boxではない。']), blurEntry];
// Local presentation data is never included in getEffectCatalog() or the tarball.
export const exampleCatalog: readonly CatalogExample[] = entries.map(entry => {
  const visual = catalogPresentation[`${entry.group}/${entry.id}`];
  if (!visual) throw new Error(`Missing catalog drawing: ${entry.group}/${entry.id}`);
  return {...entry, visual};
});
