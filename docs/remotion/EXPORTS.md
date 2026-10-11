# 文書mapと全公開export対応

[API入口](API.md)。現在の[src/index.ts](../../src/index.ts)を基準に、
値exportと`export type *`の全型を下表へ展開した。privateな計画/registry/PRNGは公開しない。
公開exportが変わった場合は対応referenceとこの一覧を同時に更新する。

## 文書の役割

| 文書 | 内容 |
| --- | --- |
| [root README](../../README.md) | ユーザー導入、最小Composition、font、時間、effect指定 |
| [API](API.md) | 現行alpha公開契約の短い入口 |
| REFERENCE-* | 下表から進む7本の詳細契約 |
| [DEVELOPMENT](DEVELOPMENT.md) / [TESTING](TESTING.md) | 開発setup/preview/packと通常・個別の検証境界 |
| [文書案内](README.md) / [GitHub Issues](https://github.com/paithiov909/remotion-jizura/issues) | 現行資料への入口 / タスク・結果・引き継ぎ |

## 値と型

| export | 種別 | 説明 | reference |
| --- | --- | --- | --- |
| `JizuraScene` | value | 準備/整数評価/Canvas描画を所有するReact component | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `JizuraCut` | value | Sceneへ直接渡す宣言component | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `JizuraError` | value | code/path付き入力・準備error | [REFERENCE-ERRORS](REFERENCE-ERRORS.md) |
| `parseLines` | value | DOM不要のtext→readonly chunk配列 | [REFERENCE-TEXT](REFERENCE-TEXT.md) |
| `center` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `pop` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `wipe` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `drift` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `breathe` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `kasumi` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `checkerStrip` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `mixed` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `slideLeft` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `spin` | value | 明示指定の入場factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `fadeStagger` | value | 明示指定の入場factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `waveIn` | value | 明示指定の入場factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `shrink` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `jitter` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `wave` | value | 明示指定の保持motion factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `orbitSmall` | value | 明示指定の保持motion factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `dangle` | value | 明示指定の保持motion factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `brackets` | value | 対応groupの検証済み文字/decor宣言factory | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `defineLayoutEffect` | value | font-ready layout定義→caller factory | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `defineMotionEffect` | value | enter/exit/hold glyph変形定義→caller factory | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `defineDecorEffect` | value | layer/draw定義→caller factory | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `resolveScene` | value | font不要のprepared snapshot | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `sliceGlitch` | value | 画像の水平帯加工EffectDescriptor factory | [REFERENCE-IMAGE](REFERENCE-IMAGE.md) |
| `getEffectCatalog` | value | freeze済み19利用情報の取得 | [REFERENCE-CATALOG](REFERENCE-CATALOG.md) |
| `searchEffects` | value | query AND/source順検索 | [REFERENCE-CATALOG](REFERENCE-CATALOG.md) |
| `Seed` | type | uint32整数、0有効 | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `Color` | type | #RGB/#RRGGBB色 | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `TextRange` | type | code point半開emphasis範囲 | [REFERENCE-TEXT](REFERENCE-TEXT.md) |
| `ParsedChunk` | type | 正規化text/emphasis/source | [REFERENCE-TEXT](REFERENCE-TEXT.md) |
| `ParseLinesOptions` | type | numCuts autoのみ | [REFERENCE-TEXT](REFERENCE-TEXT.md) |
| `FontSpec` | type | 単一family/weight/style/src | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `JizuraStyle` | type | palette/fontSize/track/lead/emphasisColor | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `EffectDeclaration` | type | group/idとoptional seed/partial params | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `CenterParams` | type | sx/track/sub/under/accent/ox/oy | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `MixedParams` | type | mode/rotAmp/smallK/accentIdx | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `JitterParams` | type | amount倍率、0無効 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `BracketsParams` | type | pad/stroke/accent | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `MixedEffect` | type | Mixedの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `SlideLeftEffect` | type | SlideLeftの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `SpinEffect` | type | 対応enter IDの宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `FadeStaggerEffect` | type | 対応enter IDの宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `WaveInEffect` | type | 対応enter IDの宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `ShrinkEffect` | type | Shrinkの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `JitterEffect` | type | Jitterの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `WaveParams` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `OrbitSmallParams` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `DangleParams` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `WaveEffect` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `OrbitSmallEffect` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `DangleEffect` | type | 対応holdのamount/宣言型 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `BracketsEffect` | type | Bracketsの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `NoParams` | type | paramsなしを表す空record | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `DecorParams` | type | 共有scalar bag。有効/ignored keyを区別 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `CenterEffect` | type | Centerの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `PopEffect` | type | Popの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `WipeEffect` | type | Wipeの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `DriftEffect` | type | Driftの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `BreatheEffect` | type | Breatheの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `KasumiEffect` | type | Kasumiの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `CheckerStripEffect` | type | CheckerStripの対応group/id宣言 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `LayoutInput` | type | Layoutの対応ID/宣言/独自宣言union（null可否は表参照） | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `EnterInput` | type | Enterの対応ID/宣言/独自宣言union（null可否は表参照） | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `ExitInput` | type | Exitの対応ID/宣言/独自宣言union（null可否は表参照） | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `HoldInput` | type | Holdの対応ID/宣言/独自宣言union（null可否は表参照） | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `DecorInput` | type | Decorの対応ID/宣言/独自宣言union（null可否は表参照） | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `EffectOptions` | type | factoryのseed/partial params入力 | [REFERENCE-EFFECTS](REFERENCE-EFFECTS.md) |
| `JizuraCutProps` | type | text/整数配置/effect/font/Style宣言 | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `JizuraSceneProps` | type | Sceneの長さ/寸法/seed/font/Style/children/onInspect | [REFERENCE-SCENE](REFERENCE-SCENE.md) |
| `EffectGroup` | type | layout/enter/exit/hold/decor | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `ParameterValue` | type | number/boolean/string scalar | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `ParameterSchema` | type | 型/default/description/bounds/values | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `EffectSchema` | type | parameter key別schema map | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `SchemaParams` | type | schemaから推論するreadonly params | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `EffectMetadata` | type | group/id/name/description/tags/schema/autoSelect/layer | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `CustomEffect` | type | 元factoryが作る私有identity付き宣言 | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `CustomEffectFactory` | type | options→宣言とreadonly metadata | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `EffectContext` | type | 寸法/text/強調/font/Style/seed/params/random | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `TextPlacement` | type | x/y/sizeとoptional track/sx/sy | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `LayoutContext` | type | 共通contextとmeasureText/fitText | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `FrameEffectContext` | type | 共通contextとlocalFrame/秒/duration/fps/phase | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `GlyphTransform` | type | 相対dx/dy/scale/rotation/alpha/hide | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `MotionContext` | type | frame contextとprogress/glyph/index | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `DecorContext` | type | frame contextとctx/現在box | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `LayoutEffectDefinition` | type | 定義metadataとlayout callback | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `MotionEffectDefinition` | type | 定義metadata/groupとtransform callback | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `DecorEffectDefinition` | type | 定義metadata/layerとdraw callback | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `ResolvedFont` | type | 解決したfamily/weight/style、optional src | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `ResolvedStyle` | type | 全palette/lead/emphasisColor、optional fontSize/track | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `CatalogParameter` | type | 意味/unit/effective/ignored/default/inputまたはeditor bounds | [REFERENCE-CATALOG](REFERENCE-CATALOG.md) |
| `CatalogEntry` | type | 実装事実/利用要件/params/provenance、媒体pathなし | [REFERENCE-CATALOG](REFERENCE-CATALOG.md) |
| `CatalogQuery` | type | text/id/name/group/originのみ | [REFERENCE-CATALOG](REFERENCE-CATALOG.md) |
| `SceneInspection` | type | prepared/measured stageとScene設定/Cut一覧 | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `CutInspection` | type | 宣言index/text/時間/effect/font/Style/任意静止geometry | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `EffectInspection` | type | group/id/seed/itemSeed/params/explicitParams/layer/独自metadata | [REFERENCE-CUSTOM](REFERENCE-CUSTOM.md) |
| `SliceGlitchParams` | type | 画像入力。Remotion共通disabledは別option | [REFERENCE-IMAGE](REFERENCE-IMAGE.md) |

合計：値29、型70、重複なし99 export。型の正確なgeneric/union/readonlyは公開d.tsとsourceを使う。
