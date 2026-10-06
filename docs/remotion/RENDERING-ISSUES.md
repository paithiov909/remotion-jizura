# 保持する描画・性能課題

2026-10-05、タスク15でレビューUIから切り離した開発資料。
[14の当時の結果](14-review-loop.md)と[12のswangle制約](12-port-validation.md)は履歴として保持する。
問題を修正した記録ではなく、差を許容するgateや新baselineも設けない。

## 再現sourceと固定入力

- [Stage14Diagnostic](../../tests/diagnostics/Stage14Diagnostic.tsx)：旧ReviewLoopの描画だけを移動。
  単一HtmlInCanvas、pixelDensity1、blur→sliceGlitch順、背景/motifの合成、Cut-local画像window、
  fontSize `64 * min(width/640,height/360)`を保持する。
- [stage14-inputs](../../tests/diagnostics/stage14-inputs.tsx)：run-JaUVoLのoriginal/revisedのscalar入力を
  そのままsource化した。全4Cut/時間/seed/params、Scene/font/style、画像設定を含む。
  buildLoopCutsはcallerのglyphWave/boxRuleを[定義source](../../examples/custom/effects.tsx)から再構築する。
  関数・私有identityをJSONへ保存しない。
- [専用entry](../../tests/diagnostics/stage14-entry.tsx)：Diagnostic1080/DiagnosticPortraitのみ。
  通常Player/Studioに登録しない。保存/編集/復元/レビュー依頼のUIはない。
- [historical evidence](../../tests/diagnostics/stage14-evidence.json)：当時の環境、source hash、
  4条件のframe別画素差・mount/seek/render時間、600ms遅延font試験を保存した小さな記録。
  original/revised入力は当時のprops JSONと構造一致。元sourceはtask15直前のgit `1d8f836`から参照できる。

288frame/24fps、Cut区間はquiet `[0,72)`、arrival `[72,144)`、rise `[144,216)`、finale `[216,288)`。
画像はoriginalのfinale local `[0,36)`で背景込み、revisedは`[0,12)`で歌詞のみ。
revisedはarrival enter18→30、rise mixed→centerも含む。入力名は過去の固定識別名として残す。

## 1080p文字端のraw差（未解決）

当時の条件：Linux x64、Node26.10.0、React19.3.0、Remotion4.0.532、Chrome154、software WebGL2
`swangle`、preview DPR1、HtmlInCanvas pixelDensity1、24fps、1920×1080。
fontはNoto Sans JP700/normal、SHA256
`c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`。
font/OFLはignored `artifacts/remotion/stage04/assets/`。

original/revisedそれぞれframe36/180/224/240を比較。当時preview/exportで8〜206pixel、
同条件2回exportで13〜201pixelのraw差、maxRaw1/maxAlpha0を観測した。
主に文字端で、原因の完全分離は未実施。360×640の同じ8sampleは両比較raw差0。
640×360の100sample一致を1080pへ一般化しない。

previewはPlayer.seekTo→4RAF→Page.captureScreenshotでwrapper矩形をDPR1のPNG取得。
exportは保存scalar propsを毎回selectCompositionへ渡し、renderStillのPNGを取得する。
繰り返しexportは同じcomposition/propsで再度renderStill。
ffmpegでPNGをRGBAへdecodeし、描画元canvasをgetImageDataで読み戻さず比較する。
取得経路とbackendの差は別問題として扱い、丸め差の一般許容へ吸収しない。

## 画像有効時の性能（未解決）

当時のPlayer mount/font+計測準備は1080p104/115ms、縦長91/96ms。
seek＋4RAFはframe36/84/180/224/240/270を採取し、1080pの通常64〜106ms、
画像有効frame933〜1117ms、縦長の通常58〜67ms/画像有効150〜184ms。
4frameの2回exportは1080p original21.82秒/revised14.48秒、縦長6.24秒/5.66秒。
mount、4RAFを含むseek、renderer準備、純粋effect実行を分離した値ではなく、実時間fpsを示さない。

review専用caller font preloadとUIを廃止した。歴史のcold753ms/preload731ms＋mount118ms等の
600ms遅延font結果は小さなevidenceに残す。preloadは準備待ちを移しただけで総時間削減ではなかった。
通常のJizuraSceneのfont待機/buffering/所有Face cleanupは本体のまま保持する。
高解像度再現はpreloadなしの当時のrepresentative経路を保持する。

## 任意実行の入口

root lockfileで依存を用意し、[固定font取得](DEVELOPMENT.md#比較フォントとpreview)、local Chrome、ffmpegを準備する。
`JIZURA_BROWSER`でChromeの絶対pathを指定できる。画像fx用のflagは採用RemotionがChrome起動時に設定する。
各commandはbrowser1個、renderは逐次で実行し、他のChrome/build/renderを重ねない。

```sh
npm run build
node tests/stage14-diagnostic.mjs --candidate=original --size=1080 --frames=36,180,224,240
node tests/stage14-diagnostic.mjs --candidate=revised --size=1080 --frames=36,180,224,240
node tests/stage14-diagnostic.mjs --candidate=revised --size=portrait --frames=36,180,224,240
```

[runner](../../tests/stage14-diagnostic.mjs)と[Player採取](../../tests/diagnostics/stage14-browser.jsx)が
PNG3種、props、解決props、measured inspection、環境/source hash、mount/seek+4RAF/2export時間を
新規ignored `artifacts/remotion/stage15/diagnostics/run-*/`に残す。frame指定で小さく追試できる。
画素差は数値として保存し、差があっても「解決」「画素一致」と報告しない。
exit0は採取経路の成立を示すだけで、1080pの再現性保証ではない。

過去の生成証拠はignored `artifacts/remotion/stage14/run-JaUVoL/`とstage12のrunに残る。
大きなPNG/動画/bundleをtracked sourceへ移さず、過去のresult/latest-run pointerも更新しない。
通常/個別検証の全体整理は[16](16-validation-separation.md)、原因修正は別の指定scopeで扱う。
