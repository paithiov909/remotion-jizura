# タスク16：通常回帰と個別effect検証の分離

状態：完了（2026-10-05、通常/対象指定/公開consumer分離・focused実検証）。前提：[15](15-review-retirement.md)完了。次：17、26の共通手順。

## 15からの確定引継ぎ（2026-10-05）

操作UIとreview/loop専用検証は撤去済み。公開exports、固定ReviewWorkbench/9入力、
custom/image/batch例、package本体のfont待機は保全した。
`node tests/catalog-samples.mjs`は固定描画/動画のみ（candidate指定可）、
`node tests/catalog-browser.mjs`は17previewの実比較。過去Player PNGは任意の履歴資料へ変更した。
`node tests/retirement-browser.mjs`はルート/登録のfocused確認、
`node tests/stage14-diagnostic.mjs`は指定frameの1080p/縦長技術再現のみで、通常checkには追加していない。
[15の結果](15-review-retirement.md)と[描画課題](https://github.com/paithiov909/remotion-jizura/issues/11)から現行入口を読む。
通常64Node契約、CI、port/consumerの分類はまだ変更していない。
PORTING/templateの現行人間依頼欄は15で撤去したが、runのuser=unconfirmed/candidate等は履歴として残る。
16で技術完了/掲載引継ぎtemplateとcommandの境界を確定する。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[12](12-port-validation.md)、[13](13-first-effect-batch.md)、[PORTING](PORTING.md)、
[既存template](PORT-REVIEW-TEMPLATE.md)。`package.json`、CI、全`tests/*.test.mjs`と
browser/consumer/port検証の起動経路を読み、実際の分類を確定する。

## 分離する責務

| 通常check/CIに残す | 対象指定の個別検証に移す |
| --- | --- |
| parser、整数時間、宣言収集、seed解決、公開import/型、不正入力の共通契約 | effect固有の数式・geometry・全parameter端点・旧source比較 |
| font準備/cleanup、plan不変性、frame scratch、共通seek/clearの代表契約 | 個々のeffectの実font/PNG/動画、複数seed/寸法、再seek/並列描画 |
| 全公開factory/IDの存在、宣言可能性、group/params接続、catalogとの軽い整合 | 全effectの組み合わせ・全catalog previewの画素照合、保存runとの再比較 |
| 検証が必要な共通renderer変更に対する固定少数の代表例 | 移植harness自体のgate/ケース整合、effect追加のたびに増える開発用ケース |

ファイル単位で盲目的に移さない。`batch.test.mjs`の自動候補/予約ID契約は通常側、
slideLeft/jitter/shrinkの旧式照合は個別側。`effects.test.mjs`にも旧実装importがある。
軽い全ID走査は件数に伴う増加を許すが、通常側へ各effectの網羅的検証を足さない。

## 作業

1. 現行test名/コマンド/依存/所要時間/分類を一覧にする。重いbrowser checksはすでにCI外であることを記録する。
2. 通常テストの選択を明示するかdirectoryを分離し、将来の追加がglobで通常実行へ紛れ込まない構成にする。
   harness開発用checksを個別入口に分け、通常checkで旧reference sourceを読み込まない構成を目指す。
3. 既存7件、新5件、native slice、caller例の個別検証を保持し、effect/case/batch指定で単独実行できるようにする。
   `--list`と対象指定の入口を残し、無指定は一覧/usageか明示エラーにする。全件は明示したopt-inだけにする。
   個別起動でも全case bundleを準備する等の固定コスト/残る依存があれば記録する。
4. tarball consumerの型/import確認と多数のrender比較を分離する。旧stage07 reportが必須でなくても
   公開境界を確認できるようにし、effect固有描画は対応する個別consumerへ残す。
5. CI・互換alias・開発案内を同期する。新commandは本メモの結果に記録してから後続へ渡す。
6. PORTINGと記録templateを更新し、技術完了→掲載依頼の流れにする。人間のレビュー欄やbaseline採用を
   完了gateにしない。旧templateは履歴として保全し、必要なら新しい検証/掲載引継ぎtemplateへ移す。
   任意の後日feedbackは実装statusと分離する。

## 完了条件・確認

- `npm run check`/CIに全effectの旧式・描画比較が含まれず、共通契約と利用可能性は検査される。
- 元の個別検証assertionは削除によって成功にせず、任意実行の場所へ保全する。
- 旧7件の1件、新5件の1件、画像1件を明示指定で実行し、対象外の個別caseが走らないことを確認する。
- 「名前の存在」と「期待される描画」が違う検証であると、一覧/結果/文書から分かる。
- `npm run check`、`npm run check:legacy`、`npm run spike:build`、`npm run spike:test`、
  分離後の公開consumer確認、上記focused個別検証、syntax/link/diff確認。重い処理は順次、render concurrency1。
- 通常checkと選択した個別検証の実測時間/実行対象を記録する。全件実行を今回の完了条件にしない。

## 範囲外

effectアルゴリズム変更、baseline再生成、一般許容差の追加、全860件のテスト、旧アプリ側のテスト再編。
site用media生成は23で検証コマンドから独立させる。

## 結果・引継ぎ

2026-10-05、mainで実施。開始HEAD `1d8f836`。タスク15のsource/doc変更と完了記録が
未コミットで揃っており、その差分を保全して開始した。別branch・別chat・並行agentは作らなかった。
本体`src/`、公開API、factoryアルゴリズム、依存/lockfile/版、legacy source/固定baselineを変更していない。

### 分類と移動対応

開始時はbuild後に`tests/*.test.mjs`を全実行する64Node契約。重いbrowser/port/consumer
描画は元からRemotion CI外だった。全64件のテスト名、各runnerのimport/起動経路、
CI、前提assetと旧report依存を読み、ファイルを丸ごと通常外へ出さず次の責務で分けた。
既存64件の実測秒数は再採取していない。分離後の対象と実測は下表、全入口の依存/分類は[TESTING](TESTING.md)。

| 元の通常テスト | 通常に保持 / 任意実行へ移動 |
| --- | --- |
| scaffold / canvas / frame / custom | 公開境界、font所有権/cleanup/失敗診断、整数時間/seed/計画不変性/scratch、caller schema/identity/不正出力等の共通契約を保持。font/計測はNode mock/stub |
| text | parser/構造/不正入力/制限を保持。旧plannerのscript fallback比較を`text-individual.test.mjs`へ。旧source不要のIntl禁止/強調の共通契約を追加 |
| scene-plan | 時間/宣言/seed isolation/部分override/不正入力を保持。旧utilとのhash/RNGおよび旧layout/decor parameter-call-order比較を`scene-plan-individual.test.mjs`へ |
| effects | 固定少数代表のframe scratch/seek/plan不変性とdecor seed独立を保持。center geometry/param、pop/drift旧式、fragment面積/cacheを`effects-individual.test.mjs`へ。pop/driftは元の各loop/assertionを別test名へ分割して単独選択 |
| batch | 初期自動候補/explicit-only/予約ID/不正params接続を保持。slideLeft/jitter/shrinkの旧式とmixed geometryを`batch-individual.test.mjs`へ |
| catalog | 全ID/SUPPORTED/metadataの軽い整合、検索、metadata gateを保持。全parameter端点のfactory実行を`catalog-individual.test.mjs`へ。指定IDだけ走査 |
| native image | descriptor key/backend/DOM不要のfactory契約を保持。固有parameter端点を`image-effects-individual.test.mjs`へ |
| port | 開発gate/case整合の元2assertionを`--harness`へ分離。明示対象/未知対象/複数selector/値付きboolean/無指定をfont/build前に判定する起動試験1件を追加 |
| availability（追加） | 全text/decor factory→宣言→resolveSceneのID/group/seed0/params/catalog接続、autoSelect、native descriptor/catalogを軽く走査。期待画像成立の証拠とはしない |

通常は`scripts/test-contracts.mjs`の明示11ファイル、最終51Node契約。
root globへ将来追加した固有testが自動混入しない。`scripts/no-legacy.mjs`のresolve hookで
通常の間接importも旧referenceへ到達できない。旧utilを意図してimportする確認で非zero拒否も実証した。
元assertionは上表の任意場所へ保全し、成功のためにbaselineや許容差を変えていない。

### 確定commandsと実行量

- `npm run check` / `test`と既存`*:remotion`互換alias：型/build・共通契約/軽い利用可能性。
  `node scripts/test-contracts.mjs --list`で実行ファイルを表示する。
- `npm run test:effect -- --list|--effect=ID[,ID]|--batch=initial|stage13|native`：
  Node固有式/geometry/端点。`--reference`は旧parser/seed、`--harness`は開発gate/ケース/起動試験。
  全件は`--all`だけ。無指定はusage/一覧。pop/driftの選択を分け、catalogの端点走査は指定effectに限定。
- `npm run validate:effect -- --list|--case=ID[,ID]|--effect=ID[,ID]|--batch=initial|stage13|caller|native`：
  個別実描画。`--plan`は対象だけ表示、無指定は一覧/usage、未知対象やselectorなしは起動前エラー。
  `--all`でだけ全44case。batchは固定ID列（15/21/3/5）で、後のcase追加によって拡大しない。
  `--effect`は主対象presetの条件caseを選択し、複合caseは`--case`/batchで選ぶ。
  console/result.selection.caseIds/case別秒数で実行範囲を追える。
- `npm run check:consumer` / `node tests/consumer-validation.mjs`：
  実tarballを外部`/tmp`へinstallし、公開JS/型/exports/deep import拒否/全emitted import境界を確認。
  実行に固定font/Chrome/ffmpeg/旧stage07 report不要、描画0枚。compile-only公開型を外部へコピーし、
  public-typesのrepo src importだけpackage importへ差し替える。私有planning-typesは外部へコピーしない。
  `--frames=80`または`--all`は別opt-inのstage07描画/旧scene reportとの厳密hash比較。
- `custom-consumer.mjs --case=baseline|edited`、`image-effects-consumer.mjs --case=lyrics|image|scene`、
  `batch-consumer.mjs --case=mixed|slideLeft|shrink|jitter|brackets|combined`：対象variant/candidateだけ描画。
  無指定/`--list`は一覧、`--all`で全件。内部の`--prepare-render`は実tarball/renderer依存を準備するだけで
  stage07の11PNGを連動実行しない。各consumerの型/import境界は共通で軽く全体を確認する。
- 保全したeffect/custom/image/catalogの固定browser suiteとimage Studio suite：
  `--all`を明示しないとusageだけ。元の全assertion/画像数/比較条件を保全する。
  単独caseの実検証はport入口へ集約した。共通rendererのcanvas/frame/scene、route/通常Studio、
  task15媒体生成とstage14技術再現は独立既存入口を維持する。

preview/Remotion bundleには全case/model/reference/caller/blurが入るため、単独caseにも
固定のbundle準備費用とroot依存が残る。対象外caseの実行/PNG/videoは行わない。
`--stills-only`は動画だけを省略し、既存parallel:true caseの1/2比較は保全した。
今回指定の3caseにparallel flagはなく、stillは逐次、動画はconcurrency1。
保全した旧固定effect suiteの歴史的並列2は明示`--all`の開発比較として通常外に残る。

### 変更ファイルと引継ぎ形式

- package.json、`.github/workflows/remotion.yml`、`scripts/test-contracts.mjs` / `test-effect.mjs` / `no-legacy.mjs`。
  CIへ描画0枚の実tarball公開境界を追加し、全effect描画/source比較をCIへ入れない。互換alias維持。
- 分類表の通常6ファイル、6個の新individualテスト、availability、port.test。
- `tests/port-validation.mjs`、`consumer-validation.mjs`、custom/batch/image-effects consumer、
  `explicit-suite.mjs`、effect/custom/image-effects/catalog browserとimage-effects-studioのopt-in guard。
- TESTING、PORTING、PORT-REVIEW-TEMPLATE、root README、examplesのcustom/image/batch/catalog/review README。
  command/依存だけを同期し、18の全面文書再編や17の用途タグ削除は行っていない。
- 本メモ、作業一覧、MAINTENANCE-PLAN、AGENTS、17/26の確定入口を同期。

新runは`review.json`の人間確認/baseline欄ではなく`handoff.json`へ
implementation（技術結果）/agentVisual/catalogIntake/laterFeedbackを記録する。
templateは技術完了判断と27への掲載情報（batchID/revision/import/source/reference/demo/固定入力/
条件/制約/command/artifact）を持つ。技術完了、掲載未着手、任意の後日feedbackを分ける。
baseline採用は任意の別判断。サイト完成や人間の回答を実装完了gateにしない。
過去の08〜14記録、旧templateのgit `1d8f836`、runのreview.json/user未確認/candidateは保持した。

### 実行結果・実測

`/usr/bin/time -p`のwall時間。Node26.10.0/Linux、React19.3.0、Remotion/effects4.0.532、
Chrome154。固定Noto Sans JP700/normal hashはPORTINGと同じ。
描画はDPR2/pixelDensity1、文字GL既定、native swangle、640×360/24fps。
Chrome/render/buildの重い処理を重ねず、描画中の軽いNode選択試験だけは実行した。

| 実行command | 結果 / 秒数 |
| --- | --- |
| `npm run check` | 最終strict TS/ESM/d.ts buildと51/51共通Node成功、skip0。1.44秒（Node runner0.36秒）。初回sandboxはspawnSync tsc EPERM、同commandの通常環境再実行を採用 |
| `npm run test:effect -- --all` | 固有13対象、旧parser/seed3、harness3（起動拒否確認を含む）成功。最終8.46秒。全件opt-inはNodeだけで、44case全描画は実行しない |
| `npm run validate:effect -- --case=pop,slideLeft,image-glitch --stills-only --output=artifacts/remotion/stage16/ports` | 最終3caseだけ、22代表PNGすべてpreview/export raw差0・alpha差0、旧参考16比較も差0。seek/remount/cache/edit復元/blank-clear/不変plan、古いComposition props/実PNGのnegative gate成功。31.57秒（内部31.00秒、case8.19/7.81/10.35秒＋準備） |
| `npm run check:consumer` | 実tarball77file/170import、公開型/JS/deep import拒否、外部実install、描画0枚。初回16.32秒、最終cache有り2.51秒。最終consumerはrenderer依存なし |
| `node tests/batch-consumer.mjs --case=slideLeft` | slideLeftだけ、fresh local対外部5PNG raw hash一致、60frame動画をconcurrency1で全decode。stage07 PNG0枚。50.18秒 |
| `node tests/custom-consumer.mjs --case=baseline` | baselineだけ11PNGが既存stage09結果と厳密hash一致。公開型、stage07 PNG0枚。53.43秒 |
| `node tests/image-effects-consumer.mjs --case=image` | 独立画像1PNGが既存stage10結果と厳密hash一致。公開型、stage07 PNG0枚。22.42秒 |
| `node tests/consumer-validation.mjs --frames=80` | stage07のframe80だけ実export、保存hash一致。18.14秒。全11frameは再実行していない |
| `npm run check:legacy` | 型/i18n/engine/effect契約、4target build、構文/862registry、日英各87buildのAE object-model mock成功。123.20秒。実Adobe/CEPではない |
| `npm run spike:build` / `npm run spike:test` | 保存spike build1.66秒、Node VM/muxer/AE object-model mock1.58秒、成功。実Adobe/CEPではない |
| `python3 /tmp/task16-source-check.py` / `git diff --check` | 変更/追加Markdown26本のlocal links397件（anchor23）、mjs31本の構文、変更sourceの末尾空白、diff成功。タスク15の保全差分も検査対象。checkerはrepo外の一時ファイル |

初回3case run-Ve2rGAも37.62秒/22PNG成功。選択policy/秒数出力を確定後の最終runは
ignored `artifacts/remotion/stage16/ports/run-yuCfDh/`。
result.json/selection/case.json/input/browser/PNG、negative gate、handoff.jsonを保持。
agentは3comparison PNGのframe16で本文・朝の強調・preview/exportの対応、edit位置/画像状態を目視し、
agentVisualへ記録した。連続動画鑑賞・新しい人間の採用判定は実施していない。

boundary evidenceはignored `stage16/consumer/consumer-result.json` / pack、
frame80選択の記録は`stage16/consumer-frame80-result.json`と外部`/tmp`のrender-result/PNG、
外部選択evidenceは`stage13/batch-consumer-result.json`（slideLeft）、
`stage09/custom-consumer-result.json`（baseline）、`stage10/image-effects-consumer-result.json`（image）。
旧同名resultは各入口の直近実行対象へ更新されるが、保存baseline/過去port runは上書きしていない。
final check/Node/ports/legacy/spikeのlogsとsource-check/legacy-guard JSONはignored stage16へ保存。

### 制約・次の入口

全44case/全fixed browser/catalog全preview/全consumer/Studioは再実行していない。
今回の分離は個別アルゴリズム/画像/全環境の認定を増やすものではない。
既知の1080p文字端差・画像有効時の高解像度性能・swangle文字逆seek差は[技術課題](https://github.com/paithiov909/remotion-jizura/issues/11)へ保持し、
一般許容差/baseline更新で吸収していない。実Adobe/CEP、別OS/GPU/fontは確認していない。
CI設定は更新し、同じcommandsをlocal実行した。remote GitHub Actionsの新runは起動していない。

次は[17](17-catalog-contract.md)：catalog公開型/schema/callersの整理で軽いavailabilityと外部consumerを更新する。
17完成後は18。26は16の確定commands/templateを使えるが、17/22と割当batchID等の前提が必要。
新effectのcase/個別testは任意側へ追加し、通常側の描画量を増やさない。
site媒体生成/掲載/Pages公開は23/27/25の別scope。タスク17以降の実装、commit/push/publishは行っていない。
