# Scene、Cut、時間、フォントとStyle

[API入口](API.md)。propsの正確な形は[src/types.ts](../../src/types.ts)。
公開型：`JizuraSceneProps`、`JizuraCutProps`、`Seed`、`Color`、`FontSpec`、`JizuraStyle`。
`Seed`は整数0..4294967295（0も有効）、`Color`は#RGB/#RRGGBBのみで#RRGGBBへ正規化する。

## Sceneと宣言収集

- SceneはRemotionのComposition/Player内で使う。Remotion contextなしはエラー。
  `durationInFrames`はScene自身の長さとして必須で、Remotion設定から補わない。
  幅・高さは各々省略時に `useVideoConfig()` の値を使い、fpsもそこから取得する。
  幅・高さは正のsafe integer、durationは正のsafe integer、fpsは正の有限数。
- Scene seedの既定値は旧projectに合わせて **20260922**。
  children省略、空配列、空Fragmentは空Sceneとして許す。
- 宣言収集は直下の `JizuraCut`、入れ子の配列、Fragmentのみを深さ優先で辿る。
  `null`、`undefined`、booleanは無視する。文字列、数値、DOM要素、Sequence、
  portal、任意コンポーネントはエラー。FragmentのpropsはchildrenとReact keyのみ許す。
  keyはReactの管理用で、時間・seedには使わない。
- Cutは宣言専用でCanvasもDOMも生成しない。childrenは不可、Scene外で単独使用はエラー。
  Cutを返す独自コンポーネントをSceneの中へ置かず、呼び出し側でCut配列を作る。
- Sceneごとに1つの出力Canvasと独立した描画サービスを持つ。
  Sceneの範囲外は毎回clearし、基底背景も描かない。Sceneの自動延長や
  Composition/Sequence durationの書き換えはしない。

`useCurrentFrame()`の値は外側Sequenceからのローカルframeである。
Sceneはその値をそのまま使い、外側の開始位置を加算しない。
これは[公式Sequence仕様](https://www.remotion.dev/docs/sequence)と
[frame仕様](https://www.remotion.dev/docs/use-current-frame)に沿う。
既存の統合検証は通常速度・整数frameを対象とし、速度変更・trim・loopの統合検証は範囲外。
幅・高さ・fpsの設定元は採用版のRemotion context。
## 時間配分とframe評価

frame値はすべてsafe integer。fromは0以上、Scene/Cut durationは1以上。
NaN・Infinity・小数・文字列・負数・0duration・加算のsafe integer超過はエラー。

| モード | 決定と規則 |
| --- | --- |
| 順次 | 全Cutでfrom省略。duration指定Cutを先に確保し、残りを未指定Cut数で整数除算。余りを未指定Cutの宣言順で1ずつ配る。その後、全Cutを宣言順に詰めて配置 |
| 全duration指定の順次 | 合計がScene以下なら許可。余りは末尾の空白。Sceneを延長しない |
| 明示 | 1つでもfromがあれば全Cutでfromとduration必須。宣言は非時系列でも許す。planではfrom昇順に安定sortし、seed用の宣言indexは保持 |
| 空Scene | 有効なScene durationがあれば許可。範囲内は基底背景のみ |

未指定durationの各Cutに1frame以上必要。残りがその個数未満ならエラー。
明示配置は `[from, from + duration)` がScene内で、互いに重ならないこと。
終了と次の開始が同じframeは重複ではない。fromの混在や暗黙の補完は不可。
明示配置の先頭・途中・末尾の空白は基底背景のみ。
active判定はSceneもCutも整数frameの半開区間。最後の有効frameはend-1。

### enter・hold・exit

Cut durationをD、fpsをFとする。既定時間は旧plannerの通常経路を整数frameへ変換する。
秒→frameは `Math.round(seconds * F)` とし、有効effectの候補時間は最低1frame。

- enterが非null：`round(clamp((D/F)*0.36, 0.12, 0.6)*F)`。
- exitが非null：`round(clamp((D/F)*0.38, 0.25, 0.7)*F)`。
- null側は0。`enterDurationInFrames`/`exitDurationInFrames`は0以上の明示上書き。
  null側に0以外を指定するとエラー。0ならeffect IDを保持してもapplyは省略し即時動作。
- 静止姿勢を1frame確保するため、enter+exitの予算は **D-1**。
  明示時間は変更せず先に確保する。明示時間の合計が予算を超える場合はエラー。
  自動時間の合計が残予算を超える場合は比例縮小し、floorの余りを小数部の大きい順、
  同値はenter→exitへ配る。自動時間は縮小後0を許す。D=1では自動時間は両方0。
- Cutローカルframeをlとし、通常の評価秒は `t=l/F`、`dur=D/F`。
  inDur=enterFrames/F、outDur=exitFrames/F。
  `pIn = inDur === 0 ? 1 : clamp(t/inDur)`。
  `pOut = outDur === 0 ? 0 : clamp((t-(dur-outDur))/outDur)`。
  旧mainDrawどおり、enterはpIn<1の間、exitはpOut>0の間にapplyする。
  pOut=1の仮想frameを追加しない。endで文字・装飾ごと消去する。
- holdの引数は進行率ではなく強度：`clamp((t-inDur*0.85)/0.25)*(1-pOut)`。
  nullではapplyしない。breatheのsinと字間変化の式はそのまま移植する。
  centerは主item1つ、item間staggerは0。pop内部の文字別delayは式を保持する。
- 適用順はenter→hold→exit。毎frameで元のitemを複製し、変形を蓄積しない。

旧plannerの秒時間・0.92倍上限から、整数化と1静止frame確保へ変更した。
1frame Cutは明示effect IDも保持しつつ入退場を省略し、文字を1frame表示する。
短いCutのdecorはそれぞれ固有の秒ベース入場を保持するため、完成姿が見える保証はない。
motionFps省略時の時間規則で静止frameを確保する。

### コマ打ち

`motionFps`の既定は `null`（毎frame）。指定する場合は0より大きくF以下の有限数。
旧「on twos」相当は24fps Compositionで `motionFps={12}` を明示する。
Cutを **量子化前** のframeで選択し、Cutローカル時間だけを
`floor((l/F)*motionFps + 1e-6)/motionFps`へ量子化する。
ltとltbはこの同じ秒、stepは `floor(t*24 + 1e-6)`（量子化後のt）とする。
旧rendererのグローバル時刻量子化・Cut選択・24Hz上限のflicker時計との違いを記録する。
nullならt=l/F。境界判定に浮動小数やepsilonを使わない。
量子化を選んだ短いCutでは姿勢の繰り返しや入場が見えない場合がある。
いずれも終了境界で前Cutを描き続けない。

## フォントとStyle

```ts
type FontSpec = Readonly<{
  family: string;
  weight?: number;
  style?: 'normal' | 'italic';
  src?: string;
}>;
type JizuraStyle = Readonly<{
  palette?: Readonly<{
    bg?: Color; fg?: Color; sub?: Color; accent?: Color;
    accent2?: Color; ink?: Color; dim?: Color;
  }>;
  fontSize?: number; track?: number; lead?: number; emphasisColor?: Color;
}>;
```

### フォントと計測

familyはtrim後の空文字、comma、引用符、backslash、制御文字を許さない。
font省略時は `{family: "Noto Sans JP", weight: 700, style: "normal"}`。
パッケージはフォントの自動ネット取得・バイナリ同梱をしない。
利用側で一致するFontFace/@font-faceを登録するか、srcを指定する。
srcは空でないURL（相対URLも許しdocument.baseURI基準）。RemotionのstaticFileの戻り値を使える。
同じfamily/weight/styleに異なるsrcを登録する競合はエラー。同一資源の非同期loadだけは共有可。
ロード完了・face存在を確認してからScene内の全本文を計測する。
`document.fonts.check()`だけでfallback成功を採用せず、対象faceの登録/load結果を確認する。
失敗・未登録・タイムアウトは `E_FONT` とし、旧fontsサービスのcatchして継続する挙動は移植しない。
元フォントにないglyphのfallbackまでは現在も検出できない。比較文字を収録した固定faceを用いる。
参考：[FontFaceSet.check](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/check)、
[FontFaceSet.loadとglyph coverageの制約](https://developer.mozilla.org/en-US/docs/Web/API/FontFaceSet/load)。

Cut.fontは **全置換**。family必須、weight/style省略は700/normal、Scene.src等を引き継がない。
Styleはpaletteをkeyごとにmergeし、その他はCutの定義済みkey→Scene→既定値の順。
undefinedは欠損、nullは禁止。明示0/falseは上書き値として保持する。
FontSpec、Style、paletteには未知keyを許さない。CSSPropertiesとは別の描画設定である。

| Style項目 | 既定・適用規則 |
| --- | --- |
| palette | bg=#111111、fg=#FFFFFF、sub=#B8B8B8、accent=#F5A50C、accent2=#16F4D4、ink=#111111、dim=#333333 |
| fontSize | 未指定ならcenter旧fitSizeとH*0.33の小さい方。指定は正の有限pxで、その値も上限に加える |
| track | 未指定ならcenterで生成。指定は有限0..1 em |
| lead | 未指定なら1.2。指定は有限0.5..4 em |
| emphasisColor | 未指定なら最終palette.accent |

center.params.trackが明示ならStyle.trackより優先する。
Style.trackの明示があれば自動生成trackを上書きする。
それ以外はcenterの生成値を使う。この「明示」の情報を解決済みplanに残す。
Styleとfontを先に解決してから計測し、centerの自動改行にもemphasis範囲を追従させる。
centerは明示改行を境界として保持し、各行に旧splitLines/splitWordsを適用する。
段階06で「単一Cut文字列は改行を保持」の契約を優先し、旧splitLinesの複数行全体の再分割とは区別した。
palette.bgはdecorの明暗判定用で、CutごとにSceneの基底背景を塗り直す指定ではない。
強調はglyphのfillをemphasisColorに変更するだけ。文字サイズ・font・時間・seedを変えない。
旧plannerの「強調が抽選の重みを変える」挙動は採用しない。
### 背景と解像度

Scene.background省略時はSceneの解決済みpalette.bg。nullなら透明、色なら全域を塗る。
`bg={null}`は背景effectなしであり、この基底背景の値に影響しない。
空Scene・時間の空白にもScene基底背景を使う。
Canvas属性width/heightをdesign解像度とし、devicePixelRatioは掛けない。
CSSはwidth/height=100%、display=blockで親領域へ表示する。親の縦横比を利用側で合わせる。
SceneにはCSS style、className、内部Canvas ref等を公開しない。
CSSによる拡縮は座標・計測・seedを変えず、Remotionの出力サイズも変更しない。
毎回identity transformでclearし、保存/復元とblend・alpha・clipの初期化を行う。


## 準備、再現性と制約

非空Sceneは対象faceを準備してから全Cutを計測し、現在frameを描く。読み込みtimeoutは15秒。
書き出しはfont/計測/描画完了まで待機し、Playerは準備中bufferingする。
失敗はpreviewのerror boundaryへ伝わり、書き出しも失敗する。
cleanupでScene所有faceと待機handleを解放し、caller登録faceは保持する。
空Sceneはfont不要。font不足のままfallback計測して成功扱いにしない。
[E_FONTの修復手順](REFERENCE-ERRORS.md)も参照する。

同じ入力・font資源・寸法/fps・browser/backendでの同frameは、逆seek、再mount、cache再生成で
履歴に依存しない。CSS表示拡縮は計測/seedを変えない。別font/OS/GPU/browserで同じ画素になる保証はない。
1080p文字端差、software WebGL2時の文字再現性・画像有効時性能は
[未解決の技術課題](RENDERING-ISSUES.md)。数値numCuts、grapheme組版、Cut重複/transition、
音声/LRC/BPM処理、AE/CEP連携は対応しない。
内部plan/geometry/cache設計と過去acceptanceは[履歴](API-HISTORY.md#非公開の計画と描画境界)へ分ける。
