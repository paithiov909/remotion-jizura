# remotion-jizura API

現在の`0.1.0-alpha.0`の公開入口。root ESM importと公開型を対象とする。
仕様の根拠は[src/index.ts](../../src/index.ts)とそこからexportされる型。
タスク18は文書構造だけを変え、実装・入力契約を変更していない。
導入とComposition登録は[package README](../../README.md)。npm未公開、公開catalog URLも未提供。

## Reference map

| 対象 | 詳細 |
| --- | --- |
| Scene/Cut、props、時間、font、Style、Canvas | [Scene reference](REFERENCE-SCENE.md) |
| parseLines、構造化text、強調、escape、上限 | [Text reference](REFERENCE-TEXT.md) |
| 12組み込みfactory、params、seed、組み合わせ制約 | [Effects reference](REFERENCE-EFFECTS.md) |
| caller定義、context、geometry出力、inspection | [Custom/inspection reference](REFERENCE-CUSTOM.md) |
| sliceGlitch、画像component、Chrome条件 | [Image reference](REFERENCE-IMAGE.md) |
| catalog fields、検索、local/site境界 | [Catalog reference](REFERENCE-CATALOG.md) |
| JizuraError、TypeError、font診断 | [Errors reference](REFERENCE-ERRORS.md) |
| 全値・全型の個別対応 | [Export map](EXPORTS.md) |

開発commandsとtoolchainは[DEVELOPMENT](DEVELOPMENT.md)、検証境界は[TESTING](TESTING.md)。
旧API全文、PRNG/geometry実装説明、段階別決定/受け入れケースは
[API-HISTORY](API-HISTORY.md)に保存した。旧catalog fieldや廃止UIは現行仕様として使わない。

## SceneとCut

```tsx
import {JizuraScene, JizuraCut} from 'remotion-jizura';
import {staticFile} from 'remotion';
const Scene = () => (
  <JizuraScene durationInFrames={60}
    font={{family: 'Noto Sans JP', src: staticFile('NotoSansJP.ttf')}}>
    <JizuraCut text="新しい*朝*" seed={1234} />
  </JizuraScene>
);
```

| Scene prop | 意味・既定 |
| --- | --- |
| durationInFrames | 必須、正のsafe整数。Scene自身の長さ |
| width/height | 正のsafe整数、省略はRemotion video config |
| seed | uint32、既定20260922、0有効 |
| font/style | FontSpec/JizuraStyle。下記既定と継承規則 |
| background | 省略はScene palette.bg、nullは透明 |
| motionFps | 既定null（毎frame）、指定は有限0より大きくComposition fps以下 |
| onInspect | font/計測/初回draw後のmeasured snapshot callback |
| children | 直下Cut、入れ子配列、Fragment。空も許す |

| Cut prop | 意味・既定 |
| --- | --- |
| text | 必須、stringまたはParsedChunk |
| seed | uint32、省略はScene seedと宣言indexから導出 |
| from/durationInFrames | 整数配置。全from省略なら順次配分 |
| enterDurationInFrames/exitDurationInFrames | 0以上safe整数、省略は自動。予算D-1 |
| layout/enter/hold/exit/decor | 下記対応input。undefinedは自動 |
| font/style | fontは全置換、Styleは定義keyの上書き＋palette key別merge |
| treat/bg/cam/fx/trans | undefined/nullのみ。新しいeffects propsではない |

SceneはRemotion Composition/Player内で使い、fpsをvideo configから得る（正の有限数）。
Cutは宣言専用でScene外使用/children不可。文字列・DOM・Sequence・portal・任意componentを
Scene childrenへ置けない。null/undefined/booleanは無視する。
各Sceneは1出力Canvasを所有する。CSS表示は親に合わせるがdesign解像度へDPRを掛けない。

## 時間と再現条件

Scene/Cutは整数半開区間`[from,end)`。範囲外では背景ごとclearし、空白は基底背景を描く。
順次配置は指定durationを先に確保し、残りを未指定Cutへ均等配分して余りを宣言順に配る。
全duration指定時の余りは末尾空白。fromを1つでも指定したら全Cutのfrom/durationが必須。
非時系列宣言は許すが、重複・混在・不足frame・範囲外・小数はエラー。

外側Sequenceのローカルframeをそのまま使い、開始位置を再加算しない。
enter+exitは静止1frameを残すD-1予算。明示時間を確保し、自動時間だけ比例縮小する。
null側は0frameのみ許し、明示0はeffectを保持してそのphaseのapplyを省略する。
D1は自動入退場0で文字表示。短いdecorの完成姿は保証しない。
motionFpsはCut選択後の局所秒だけを量子化する。24fps/12指定でon twos相当。
進行式と既定時間の正確な値は[時間reference](REFERENCE-SCENE.md#時間配分とframe評価)。

Cut seed固定でScene seed/宣言位置から独立。effect seed固定でparams/運動を固定する。
省略decor seedは配列slotに依存し、他groupには波及しない。
同入力・font・寸法/fps・定義・browser/backendの同frameは取得順/再mount/cache履歴に依存しない。
別環境のpixel一致や旧planner/project/seed互換は保証しない。

## FontSpecとStyle

FontSpecはfamily必須の単一family名、weight整数1..1000（既定700）、style=normal/italic
（既定normal）、src任意URL。font省略はNoto Sans JP/700/normal。
fontを同梱/自動取得しない。src指定でloadするか、callerで同じfaceを登録する。
対象faceのload/存在を確認してから計測する。未登録・失敗・競合・15秒timeoutはE_FONT。
元fontにないglyphのfallbackは検出できない。
Cut.fontはScene.src等を継承しない全置換。

JizuraStyleはCSSではない。未知key/nullを拒否、undefinedは欠損。
Colorは#RGB/#RRGGBBのみ。fontSizeは正の有限design pxでfit上限、trackは0..1 em、leadは0.5..4 em。
既定lead1.2、emphasisColorは最終palette.accent。
既定paletteはbg/ink=#111111、fg=#FFFFFF、sub=#B8B8B8、accent=#F5A50C、accent2=#16F4D4、dim=#333333。
centerの明示params.track→明示Style.track→seed生成trackの優先順。
Cut palette.bgはScene基底背景を置換しない。強調はglyph色のみを変更する。

## Parser

`parseLines(raw, {numCuts?: 'auto'})`はreadonly ParsedChunk配列を返すDOM不要の関数。
空行を無視し、非escape `/`のある行は手動分割、それ以外はscript分類fallbackによるauto。
数値numCutsはE_NUM_CUTS。`*…*`は非空強調、escapeは`\*`、`\/`、`\\`だけ。
CRLF/CR→LF、横方向空白→1space。Unicode正規化は行わない。
emphasisは本文code pointの半開区間、source.line/cutは0始まり、lineTextは元行の正規化済み本文。
Cutの直接stringは改行を保持し、非escape `/`は禁止。ParsedChunkは再parseしない。
入力全体100000/1Cut10000 code points、1Scene/parse結果1000Cut。空入力は[]、空Cutは禁止。
LRC/BPM/metadataの解釈、grapheme/ZWJ組版は行わない。詳細と正確な返却例は[Text](REFERENCE-TEXT.md)。

## Effect指定

```tsx
import {JizuraCut, center, pop, kasumi} from 'remotion-jizura';
const cut = <JizuraCut text="新しい*朝*" seed={0}
  layout={center({params: {sx: 1}})} enter={pop({seed: 0})}
  decor={[kasumi({seed: 889})]} />;
const still = <JizuraCut text="静止"
  layout={center({params: {sx: 1, track: 0.06, sub: false,
    under: false, accent: false, ox: 0, oy: 0}})}
  enter={null} hold={null} exit={null} decor={[]} />;
```

| group | 自動候補順 | 明示追加 | 無効化 |
| --- | --- | --- | --- |
| layout | center | mixed、独自layout | 不可 |
| enter | pop/wipe（等確率） | slideLeft、独自enter | null |
| hold | breathe | jitter、独自hold | null |
| exit | drift | shrink、独自exit | null |
| decor | kasumi/checkerStripから1個（等確率） | brackets、独自decor | [] |

IDまたはfactory宣言で指定する。decorは最大16個の配列、重複可。
12文字/decor factoryは`{seed?, params?}`を受け、0/falseを保持する。
未指定paramsを解決時に補完し、部分固定で他の乱数位置をずらさない。
宣言生成はDOM/font/Canvas/PRNGへアクセスしない。未知key/不正group/ID/paramsはE_EFFECT。
無効化にfalse/空文字/auto/none、decorにnullは使えない。
背面decor→文字→前面decor、同layerは配列順。enter→hold→exitを毎frameのscratchへ適用する。
詳細なparams範囲、mixed/shrinkのitem制約とedge clipは[Effects](REFERENCE-EFFECTS.md)。

## 独自effectとinspection

`defineLayoutEffect/defineMotionEffect/defineDecorEffect`はcaller定義からfactoryを作る。
定義をrender外で作り、返された元宣言を対応groupへ渡す。ID文字列/spread/JSONからコードは復元できない。
scalar schemaはnumber/boolean/enum。metadataにschema/tags/autoSelect=falseがある。
独自effectは自動抽選へ参加しない。同Sceneの同group/IDの異なる定義やbuiltin置換は禁止。
同期callbackは純粋なframe/入力依存とし、時計/Math.random/前frame/非同期資源へ依存しない。

layoutはfont-ready計測helperから本文全体のplacement1..64を返す。
motionはglyphごとの相対移動/scale/rotation/alpha/hide、decorはCanvas2Dのdraw。
現在boxは論理境界で回転/clip/fragmentの厳密な可視範囲ではない。
context/output/phaseの条件は[Custom reference](REFERENCE-CUSTOM.md)。

`resolveScene(sceneProps, {width,height,fps}, cutPropsArray)`はfont不要でprepared snapshotを返す。
scenePropsはchildren/onInspectを含めない。`onInspect`は初回draw後のmeasured snapshotへ
静止box/item情報を追加する。StrictModeでは反復しうる。callback置換だけで再通知しない。
snapshotはreadonly型のdetached JSON。内部planを変えず、関数/Canvas/私有identityを含まない。
再現には同じfactoryへ保存scalar入力を渡す。JSONは実行形式でも旧project形式でもない。

## Native画像とcatalog

`sliceGlitch`はSliceGlitchParams＋Remotion共通disabledからEffectDescriptorを作る。
Cut宣言ではなくCanvasImage.effectsまたは単一HtmlInCanvas.effectsで使う。
frameはcallerが渡すCut-local整数。前frameに依存せず水平帯をwrapしalphaを保持する2d backend。
HtmlInCanvas接続は採用Remotion/Chrome/flag条件付きの試作で、Scene/Cutへeffects propを追加しない。
既定値・範囲と実行要件は[Image reference](REFERENCE-IMAGE.md)。

`getEffectCatalog()`は13件のfreeze済み利用情報。`searchEffects(query?, entries?)`は
text/id/name/group/originのAND、source順のreadonly結果を返す。idはNFKC/case-insensitive完全一致。
実行コードや候補登録ではない。用途タグ/用途filter/visualは廃止済み。
独自factory.metadata.tagsは定義APIに残る。詳細は[Catalog reference](REFERENCE-CATALOG.md)。

## Errorsと制約

`JizuraError extends Error`はreadonly code/pathを持つ。message文言は固定しない。
E_INPUT/E_TEXT/E_NUM_CUTS/E_CHILD/E_NUMBER/E_TIMING/E_EFFECT/E_STYLE/E_FONTを区別する。
font非同期失敗もpreviewへ伝え、書き出しを失敗させる。
sliceGlitchのoptionsとsearchEffectsのquery不正はTypeError。詳細は[Errors](REFERENCE-ERRORS.md)。

重複Cut/transition、grapheme組版、LRC/audio/beat、AE/CEP、全旧effectは対象外。
1080p文字端差・swangle文字再現性・画像有効時性能は[未解決の技術課題](RENDERING-ISSUES.md)。
技術検証・agent目視・人間の採用判断は別で、文書整理は新たな描画認定を意味しない。
