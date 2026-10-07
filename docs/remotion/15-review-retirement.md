# タスク15：レビュー運用・UIの廃止

状態：完了（2026-10-05、操作UI廃止・描画/技術課題保全・focused実検証）。前提：段階14の結果と[新方針](MAINTENANCE-PLAN.md)。
次：16。公開API追加や新effectは扱わない。

## 開始時に読むもの

[AGENTS](../../AGENTS.md)、[ユーザーREADME](../../README.md)、[作業一覧](README.md)、
[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、[14の結果](14-review-loop.md)、
[08](08-review-workbench.md)、[カタログ例](../../examples/catalog/README.md)。
`src/index.ts`、`examples/player/main.tsx`、`examples/StudioRoot.tsx`、
`examples/review-loop/`、`examples/review/`、`tests/loop-*`とimport元を調べる。

## 作業範囲

1. 14の保存/転記/局所編集/before-after/レビュー依頼に関するUI、route、Composition、
   専用検証の廃止表を作り、使われている描画・font処理・再現ケースを分ける。
   レビューループは元から公開exportでないため、公開API削除を前提にしない。
2. 08の人間向けレビュー操作・保存/復元UIも廃止する。catalog/技術検証が使う
   `ReviewWorkbench`/固定入力は、操作機能を持たない描画例として必要な範囲だけ残すか移す。
   `ReviewPlayer`の削除と描画componentの保全を区別する。custom/image/batch例は必要な用途を確認する。
3. 14の1080p文字端差・画像有効時の性能について、再現に必要なscalar入力、font hash、
   frame、環境、対応sourceと取得経路を開発資料へ保存する。大きな生成物はignoredへ残す。
   例を削除する場合は再現用の最小componentを開発検証側に保全する。問題の修正は行わない。
4. 人間へレビューを依頼する手順と現行案内を撤去する。過去の08〜14結果には履歴であることと
   後継資料を添え、技術証拠・未確認statusを改変しない。削除した例への案内を更新する。
5. `onInspect`/`resolveScene`、caller effect、Remotion接続、package自身のfont待機等は保持する。
   review専用font preloadは、必要な技術再現部分を残したうえで廃止する。

## 完了条件・確認

- Player/Studioにレビュー依頼・編集往復専用の入口が残らない。公開exportsの不要な変更がない。
- 現在のカタログの全17entryに描画先があり、残す通常例を実ブラウザでfocused確認できる。
- 調査した依存と、廃止/保全/移動の一覧、未解決技術課題の再現入口が文書にある。
- `npm run check`、変更した例/routeのfocused実ブラウザ確認、ローカルリンクと`git diff --check`。
  build経路変更があれば`npm run check:legacy`とspike checksも行う。14の全検証を再実行する必要はない。

## 範囲外

core機能の削除、inspection廃止、新レビューUI、サイト化、1080pの修正、ユーザーレビュー依頼。
通常/個別検証の配置とコマンドは16で決める。不要になったUI専用検証の撤去は15で行える。

## 結果・引継ぎ

2026-10-05、mainで実施。開始HEAD `1d8f836`、作業ツリーはクリーンで、14の結果・実装と
固定font/ignored run-JaUVoLが存在した。公開source/exports、effect数/候補/params/seed、
本体font待機/cleanup/buffering、依存/lockfile/版、旧source/固定baselineは変更していない。

### 依存調査と廃止・保全・移動

| 対象 | 決定と理由 |
| --- | --- |
| `examples/review-loop/LoopPlayer.tsx` / `model.tsx`のレビュー指示・検索brief・applyReview等 | 廃止。before/after、局所修正button、Cut loop、storage/JSON転記/download/復元は公開APIでなく例専用 |
| `examples/review-loop/preload.tsx` | review専用preload helperを廃止。過去600ms遅延fontの値とsource hashは小さな歴史evidenceへ保全。本体Sceneのfont処理は保持 |
| `/?review-loop`、`ReviewLoop`/`ReviewLoop1080`/`ReviewLoopPortrait` | Player分岐と通常Studio登録を撤去。旧query単独は既存LyricsDemoへfallbackする |
| `examples/review/ReviewPlayer.tsx`、`/?review` | 人間向け候補/target-reference loop/復元UIとrouteを廃止 |
| `ReviewWorkbench.tsx` / `inputs.tsx`、同名Studio Composition | 操作機能のない固定描画として保持。CatalogPreviewとfresh referenceが7入力を使用、全9入力は固定技術fixtureとして保持。Studioの通常描画候補も残す |
| `tests/review-entry.jsx` / `review-browser.mjs` / `review-studio.mjs`、`tests/loop-entry.jsx` / `loop-validation.mjs` / `loop-studio.mjs` | 操作・保存・転記・source復元専用の検証を撤去。過去command/result/未確認statusは08〜14とmigration資料で履歴として保全 |
| 14の描画・scalar入力・caller再構築 | `tests/diagnostics/Stage14Diagnostic.tsx` / `stage14-inputs.tsx`へ最小再現を移動。original/revisedは過去propsと構造完全一致。通常Studio/Playerへの再登録なし |
| 14の1080p/縦長環境・source hash・frame差・性能・font試験 | 小さな`tests/diagnostics/stage14-evidence.json`と[RENDERING-ISSUES](https://github.com/paithiov909/remotion-jizura/issues/11)へ保全。大きいPNG/動画/bundleと旧resultはignored stage14へ残す |
| `custom` / `image-effects` / `batch` | caller factory/inspection、native画像境界とtarget選択、明示5effectの通常利用例に必要なので保持。レビュー依頼・保存往復UIへの依存なし |
| CatalogPreview / CatalogPlayer / getEffectCatalog / searchEffects | 17描画先を保持。旧7件の実リンクを`?catalog&effect=group%2Fid`へ変更し、initialEffectで対象を選択。公開metadataの`visual.route='review'`は既存描画種別として保持し、ブラウザrouteへ直結させない。公開契約/用途タグ整理は17へ残す |
| inspection / caller effects / HtmlInCanvas接続 | 公開export変更なし。`ReviewWorkbench.onInspect`も描画用callbackとして保持 |

固定catalog媒体生成はUIを伴わない`tests/catalog-samples.mjs`へ置き換えた。
過去Player PNGの再生成を要求できなくなるため、catalog-browserは過去PNGを任意の履歴比較にし、
同じ現在browserのfresh元componentとの17preview raw一致を引き続き必須にした。
当時のassertionを緩和したものではなく、旧PNGとの差は元から参考情報だけだった。
生成動画の提供byte照合はそのまま必須。出力先をstage15/catalogへ変え、stage13の結果を上書きしない。

### 変更ファイルと文書

- 通常入口：`examples/player/main.tsx`、`examples/StudioRoot.tsx`、`examples/catalog/CatalogPlayer.tsx`。
- 固定検証：`tests/catalog-samples.mjs`、`tests/retirement-browser.mjs`、
  `tests/catalog-browser.mjs`、`tests/catalog-entry.jsx`。
- 技術再現：`tests/diagnostics/Stage14Diagnostic.tsx`、`stage14-inputs.tsx`、
  `stage14-evidence.json`、`stage14-entry.tsx`、`stage14-browser.jsx`、`tests/stage14-diagnostic.mjs`。
- 現行案内：root README、`examples/review/README.md`、`examples/catalog/README.md`、
  `PORTING.md` / `PORT-REVIEW-TEMPLATE.md`、`RENDERING-ISSUES.md`。
  人間へ回答を求める欄/手順を撤去。旧templateはgit `1d8f836`と既存runの記録で履歴参照できる。
- 履歴と引継ぎ：08〜14メモ、EXTENSION-PLAN、REPOSITORY-MIGRATIONへ廃止/後継注記。
  過去の技術結果・user=unconfirmed/baseline=candidateは変更していない。
  本メモ、作業一覧、MAINTENANCE-PLAN、16の入口、AGENTSを現在の状態へ同期。
- 削除ファイルは上表の操作UI/専用検証と`examples/review-loop/README.md`。
  旧source/READMEはgit `1d8f836`で参照可能。通常テスト/CI再編と文書全面整理は未実施。

### 現行commandと実行結果

新しい任意command（package script/CIへ追加していない）：
`node tests/catalog-samples.mjs [--candidate=ID[,ID]] [--stills-only]`は固定9描画のPNG/動画、
`node tests/retirement-browser.mjs`は実Vite routeと通常Studio登録、
`node tests/stage14-diagnostic.mjs --candidate=original|revised --size=1080|portrait --frames=...`は
問題再現の指定frameだけを採取する。詳細/asset/取得経路は上記の後継資料へ記載した。

| 実行command | 結果・証拠の範囲 |
| --- | --- |
| `npm run check` | strict TS/TSX、ESM/d.ts build、64/64 Node契約成功。font Node契約はmock。初回sandboxでspawnSync tsc EPERM、同commandの通常環境再実行が成功 |
| `node tests/retirement-browser.mjs` | 実Vite7page（`/`、旧review/loop query、custom、image、batch、catalog effect指定）のfont準備/廃止control不在/console pageerror0、catalog17件とbreathe選択。browser評価した通常Studio11compositionにReviewLoop/Diagnosticなし、残す描画登録あり。ネイティブStudio UIの操作/save試験ではない |
| `node tests/catalog-browser.mjs` | 17metadata/17実previewがfresh元例とraw差0、3用途query/name/group検索、旧routeへのリンクなし、14movie URLの提供byte一致。既存用途契約は17まで保全 |
| `node tests/catalog-samples.mjs --candidate=center` | 固定center frame24 PNG、60frame/640×360/24fpsのH264 CRF1/yuv444p動画をconcurrency1で生成、ffprobe/全decode成功。全9動画の再生成は今回実行していない |
| `node tests/stage14-diagnostic.mjs --candidate=original --size=1080 --frames=180,224` | 移動後の実Player screenshot/2回renderStillを採取。frame180 preview/export57pixel・再export59pixel、frame224は48pixel/4pixel、maxRaw1/maxAlpha0。seek＋4RAFは約168ms/1036ms。差を解消済みとはしない |
| scalar入力のPython照合 | tracked original/revisedとrun-JaUVoLのprops JSONが構造完全一致 |
| `npm run check:legacy` | 型/i18n/engine/effect契約、4target build、構文/862実装registry照合、日英各87buildのAE object-model mock成功。実Adobe/CEP検証ではない |
| `npm run spike:build` / `npm run spike:test` | 保存spike build、Node VM/muxer/AE object-model mock成功。実Adobe/CEP検証ではない |
| `npm exec -- vite build --config examples/player/vite.config.mjs --outDir ../../artifacts/remotion/stage15/player` | 廃止routeを除いたproduction bundle成功。ignored stage15/playerへ出力 |
| `node --check`（catalog-browser/catalog-samples/retirement-browser/stage14-diagnostic）、`python3 /tmp/task15-doc-check.py`、`git diff --check` | mjs4本の構文成功。変更/追加Markdown20本のlocal links350件（anchor20件）、新規sourceの末尾空白、diffの空白検査はエラー0。一時checkerはrepoへ追加しない |

実環境はLinux、Node26.10.0、React19.3.0、Remotion4.0.532、Chrome154、固定Noto Sans JP700。
routeはDPR1/swangle、catalogはDPR2/swangle、固定sampleはGL既定、1080pはDPR1/swangle/pixelDensity1。
Chrome/render/buildの重い処理を重ねず、renderはconcurrency1か逐次still。
新再現runnerの初期試行はpreview用HTMLのbodyタグ不足等で初期化に失敗し、修正後上記採取が成功。
route試験も採用rendererにないwaitForFunction呼び出しをpage.evaluate内の待機へ修正した。

証拠：ignored `artifacts/remotion/stage15/routes/result.json`、`stage15/catalog/catalog-result.json`、
`stage15/diagnostics/run-vrwLkI/result.json`、`stage08/catalog-samples-result.json`。
担当agentはbreatheを直接指定したcatalog画面を目視し、本文/強調/一覧17件/通常controlsを確認した。
新しい全速動画鑑賞・人間の採用承認は実施しておらず、タスクの完了gateにもしていない。

### 未解決事項と16への入口

1080p文字端差、画像有効時の高解像度性能、12のswangle文字逆seek差は未解決。
過去のfont preload値を総時間短縮とはしない。今回は再現経路の保全とfocused採取のみ。
縦長/revisedの新再現runner全frame試験、全9固定動画再生成、14の全検証は実行していない。
新しい一般許容差、baseline再生成、本体描画/parameter修正は行っていない。

[16](16-validation-separation.md)は本結果、現行commands、package.json/CIと既存64Node契約から開始できる。
通常/個別/consumerの境界、無指定全case実行、技術検証→掲載引継ぎtemplateは16の未実装scope。
公開catalogタグ/型整理は17、ユーザー文書全面整理は18。effect追加、site公開は今回扱っていない。
