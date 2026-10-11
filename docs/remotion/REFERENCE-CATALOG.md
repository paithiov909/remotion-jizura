# catalogと検索

[API入口](API.md)。公開値`getEffectCatalog/searchEffects`、公開型`CatalogEntry/CatalogParameter/CatalogQuery`。
正確なshapeは[catalog-types.ts](../../src/catalog-types.ts)。

```ts
getEffectCatalog(): readonly CatalogEntry[];
searchEffects(query?: CatalogQuery, entries?: readonly CatalogEntry[]): readonly CatalogEntry[];
// CatalogQuery: text?, id?, name?, group?, origin?
```

package catalogはbuiltin文字/decorとnative画像effectを含む。
同じ深いfreeze済みJSON一覧を返す。記録は実行宣言でもfactory lookupでもない。
実際のfactoryをimportして利用する。自動選択の候補集合/候補順/seedへ影響しない。
caller定義と標準blurはローカル例が第二引数へ供給するもので、packageへ登録しない。

## レコード

| field | 契約 |
| --- | --- |
| group/id/name/description | 実行group、識別子、名前、自由な動作説明。groupはlayout/enter/hold/exit/decorまたはimage |
| kind | layout/motion/decor/image |
| origin | builtin/caller-example/native-image/standard-image |
| status/autoSelect | implemented / 自動候補へ参加する事実。trueは自動選択の候補に含まれるeffect |
| backend/layer | backendは全件必須の2d/webgl2。decorのlayerはback/front |
| conditions/constraints | font-ready Canvas、caller import、画像component、Chrome/flag/WebGL2等の実行要件と制約。寸法/言語/例のseedを必須としない |
| parameters | key別CatalogParameter。下記の型/既定/用途/範囲を説明する |
| provenance | description=source、sources/evidenceは実装元・技術記録。workspace資料をtarballへ同梱する契約ではない |

`provenance.evidence`には過去の技術記録を示すrepository相対パスも含まれる。
削除済みの履歴文書は[履歴資料一覧](https://github.com/paithiov909/remotion-jizura/issues/36)のpermalink、
または[保存コミットの文書](https://github.com/paithiov909/remotion-jizura/tree/d466deeb7297338ffe837cb7b111b53c3a70f489/docs/remotion)で同じパスを辿って参照する。
これらは保存時点の証拠で、現在のAPI・実行手順には現行referenceを使う。

parameterはnumber/boolean/enumのscalar情報。必須description/usage/default、任意unit/required。
numberはmin/max/bounds必須、integer/exclusiveMax任意。enumはvaluesを持つ。
usage=effectiveは描画に有効、ignoredは共有bagで受理するだけ。
seeded defaultはseedから補完するため、実値をresolveSceneで取得する。
fixed defaultはscalar値で、独自/native schemaの既定値を表す。
numberのbounds=inputは受理範囲、editorはUI範囲。exclusiveMaxはr<1等を表す。
標準blurのradiusは有限number必須、editor範囲0..100/default40と例の明示4pxは別。
catalogをparameter検証器として使ったりfixed値を全factoryの省略入力へ流用しない。

## 検索規則

全指定fieldはAND。idはNFKC/case-insensitive完全一致、nameはID/nameの同方式substring。
textはID/name/description/group/origin/backend/conditions/constraintsへのsubstringで、
空白区切りtokenもAND。group/originはenum完全一致。
空queryは全件、該当なしは空配列、入力順を維持する。ranking/自然言語推論は行わない。
結果配列はfreezeするが、第二引数のcaller entryを変異・freezeしない。
未知queryキー、型違い、不正enumはTypeError。

```ts
import {getEffectCatalog, searchEffects} from 'remotion-jizura';
const holds = searchEffects({group: 'hold', origin: 'builtin'});
const slice = searchEffects({id: 'io.jizura.sliceGlitch'}, getEffectCatalog());
```

用途field `tags/moods/movements/uses/suitability`、query `tags/uses/conditions`は廃止済み。
conditionsはレコード説明として残るが専用filterではない。
独自factory.metadata.tagsは独自定義契約に残り、catalogへ転写しない。

## ローカル例と公開サイトの境界

packageにvisual/route/movie/preview URLはない。ローカル描画は例側
[presentation.ts](../../examples/catalog/presentation.ts)がgroup/idをkeyに保持する。
[例の操作・生成手順](../../examples/catalog/README.md)は開発用で、公開asset配布の仕様ではない。
公開site URLは未提供。[パッケージサイト](../../site/README.md)は日英の紹介と固定デモを持つ。
文字系のデモは再生操作後にPlayerを読み込み、HtmlInCanvasを使う画像デモは生成済み動画で閲覧する。
サイト専用の入力・翻訳・media・code・noticeはpackage metadataとは別に管理する。
