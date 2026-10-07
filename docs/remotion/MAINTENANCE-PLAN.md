# 段階14後の整理・移植・カタログ計画

作成日：2026-10-04。対象：`main`、リポジトリルート。
この文書と15〜27は**計画・引継ぎ**。2026-10-05に15〜17、2026-10-06に18/19が完了。20〜27は未実施。
[初期計画](PLAN.md)、[08〜14の実績](EXTENSION-PLAN.md)、
[作業一覧](README.md)の過去の結果を保持して、今後の方針を切り替える。

## 今回確定した方針

- 段階14のレビューループと、移植時に人間へレビューを依頼する運用を廃止する。
  実装者は技術検証と自身の判断で移植を完了する。人間の承認待ちを完了条件にしない。
- 人間は公開カタログを適時見て、必要な修正を別作業として指示する。
  レビューの依頼時期・回答期限・採用判定を管理するシステムは作らない。
- READMEはユーザー向けに書き直す。APIは入口を短くし、詳細仕様・開発資料を分離する。
- 旧effectを複数の調査単位で読み、直接移植、core等の拡張、Remotion側の再実装、見送りへ分類する。
  Remotion側の再実装は、`@remotion/effects`のcustom effectsや`@remotion/transitions`のcustom presentations等、
  Remotionの拡張機構として実装するほうが適切なものを指す。詳細な判定基準は19に記録する。
  分類をまとめてから次の移植群と必要な拡張を決める。
- パッケージの契約・effectの利用可能性と、個別effectの描画・旧版比較を分ける。
  個別検証は必要な対象を指定して実行し、通常check/CIへ全件を追加し続けない。
- 人間用カタログはGitHub Pagesの静的サイトにする。用途・雰囲気の自然言語タグと絞り込みを廃止する。
  名前/ID、実行group、実装元など、実装から得られる情報で探す。
- 移植の完了とサイト掲載の完了を分ける。実装者は最小の利用情報を更新し、サイト追加依頼を引き継ぐ。

## 現在の実装から分かったこと

調査時のHEAD：`2831f85`。開始時の作業ツリーはクリーン。
以下は2026-10-04の計画作成時のsource確認であり、15実施前の状態。過去の描画検証を再実行した結果ではない。

| 項目 | 現状と計画への影響 |
| --- | --- |
| レビューループ | `src/index.ts`にexportはなく、`examples/review-loop/`と`tests/loop-*`、Player/Studio登録にある。公開APIを削る作業とは分ける |
| 既存レビュー例 | `CatalogPreview`が08の`ReviewWorkbench`を描画部品として使用。15ではその描画依存を壊さず、操作UIと運用を廃止する |
| 通常テスト | `npm test`はbuild後に`tests/*.test.mjs`を全実行。`effects.test.mjs`/`batch.test.mjs`には旧実装との数式比較、`port.test.mjs`には開発harnessのテストが混在する |
| 重い検証 | `port-validation.mjs`などはすでに個別入口。`--case`はあるが無指定だと全44case/14動画へ拡大する。通常CIはこれらを実行していない |
| 現在のカタログ | package13件（text/decor12＋native画像1）、例17件（caller3＋標準blur1）。用途等が公開型・検索・必須metadata検査にも入っている |
| 静的公開の障害 | Player、font、`/catalog-media/`開発middleware、ignored生成動画に依存。現状のproduction buildだけでは一般ブラウザで使えるカタログにならない |
| 候補一覧 | 通常860件。登録順fixtureと集計scriptはあるが、大半はgroupからの粗分類。`helperHints`は直接`J.member`参照だけで完全な依存図ではない |
| ドキュメント | READMEは段階ごとの検証手順まで含む。APIは初期仕様と追補を積み重ねた構造で、公開契約と内部実装の説明が混在する |

## 別スレッドでの実行単位

番号は識別子。15〜27を番号順にすべて実施する必要はなく、前提欄で着手を決める。
21、26、27は単位IDを添えて繰り返す。各メモに範囲・完了条件・結果欄がある。

| ID | タスク | 前提 | 成果物 |
| --- | --- | --- | --- |
| 15 | [レビュー運用・UIの廃止](15-review-retirement.md) | 14の結果、本方針 | 廃止一覧、操作UI/登録の整理、描画部品と技術課題の保全 |
| 16 | [通常回帰と個別effect検証の分離](16-validation-separation.md) | 15 | check/CIの境界、対象指定による個別検証、移植完了・掲載引継ぎ手順 |
| 17 | [カタログの用途タグと公開契約の整理](17-catalog-contract.md) | 15、16 | 最小metadata/検索、用途フィルター廃止、型/consumer更新 |
| 18 | [ユーザー文書の全面整理](18-user-documentation.md) | 16、17 | README、短いAPI入口、詳細リファレンスと開発資料の分離 |
| 19 | [候補分類の手順・担当一覧の確定](19-effect-triage-workflow.md) | 本計画、11/13の結果 | 不変の対象manifest、分類schema、source位置、23通常単位＋特殊単位 |
| 20 | [Graphify等の依存解析の小評価](https://github.com/paithiov909/remotion-jizura/issues/3) | 19 | 任意。少数例による効果/精度/コストの評価と採否 |
| 21-単位ID | [既存effectの分担調査](https://github.com/paithiov909/remotion-jizura/issues/4) | 19。20は任意 | 担当範囲だけの根拠付き分類。実装しない |
| 22 | [分類結果の集約と移植順の決定](https://github.com/paithiov909/remotion-jizura/issues/5) | 対象の21完了 | 重複/未調査の照合、共通拡張の依存、少数batchの実行メモ |
| 23 | [独立した静的カタログの基盤](https://github.com/paithiov909/remotion-jizura/issues/6) | 17 | 再現可能なサイトbuild、動画/画像、一覧/詳細/安定URL、掲載manifest |
| 24 | [カタログのデザイン・操作の改善](https://github.com/paithiov909/remotion-jizura/issues/7) | 23 | 一覧比較、検索、スマホ/keyboard、説明とコード導線の改善 |
| 25 | [GitHub Pages公開と更新経路](https://github.com/paithiov909/remotion-jizura/issues/8) | 23、24 | 公開先/権利/asset確認、deploy workflow、実URL確認 |
| 26-batchID | [選定済みeffectの小batch移植](https://github.com/paithiov909/remotion-jizura/issues/9) | 16、17、22、必要なcore拡張 | 実装、個別検証、利用可能性の更新、27への引継ぎ |
| 27-batchID | [移植済みeffectのサイト掲載](https://github.com/paithiov909/remotion-jizura/issues/10) | 23、対応26。公開更新は25 | デモ・説明・掲載差分。必要なら通常のPages更新 |

最初は15→16→17→18を進める。分類側は完了済み19の固定manifest→21の各単位→22、サイト側は17→23→24→25。
20は有用性がある場合のみ行い、調査全体の必須前提にしない。
26はサイト完成や人間の感想を待たずに完了でき、27は後でまとめて着手できる。

別スレッドへ分けることは、同じ作業ツリーを同時編集する指示ではない。
現在の`main`で順次引き継ぐ。調査を独立して進める場合も、割当済み単位の結果だけを編集し、
共通manifest/schemaやsourceは変更しない。自動チャット作成・新branch・pushはこの計画の作業に含まない。

## 完了と証拠の扱い

実装者は対象source・意図した適応・検証条件・成功/失敗・未解決条件を記録する。
技術的に成立していない機能を完了としないが、ユーザー未確認を理由に待機もしない。
実装・掲載・人間からの任意feedbackの状態を別に持つ。人間の採用を実装完了の承認gateにしない。

通常checkに残すのは整数時間、宣言/seed、公開境界、font待機/cleanup、frame scratch等の共通契約と、
全公開effectの軽い利用可能性チェック。全件のpixel/数式/param端点/旧版比較は個別検証側に置く。
新effectの追加に伴う軽い全件走査は許すが、全effectの描画量に比例する通常回帰は増やさない。
移植時のseek/再描画/比較検証は残し、必要な対象を明示して実行する。

過去のsource、固定fixture、比較手順と結果は保存する。API再編や例の廃止では、現在の案内と
歴史資料を区別してリンクを更新し、過去の未解決事項を解決済みにしない。
08〜14のユーザー承認未確認は履歴として残るが、追加レビューの依頼タスクには変換しない。
1080p文字端の差・swangle文字の再現性・画像有効時性能は独立した技術課題として保持する。
15では削除前に最小再現入力と環境を保存し、具体的な修正が必要なときに別scopeで扱う。

## 外部候補と公開条件

[Graphifyの公式README](https://github.com/Graphify-Labs/graphify)はlocal AST解析と
EXTRACTED/INFERRED edgeの区別を説明する。20でJIZURAの登録関数、alias、closure、helperへ
実際に有効かを評価する。ツールの説明だけから依存解析の完全性を認定しない。今回導入していない。

private source repositoryを維持してPagesで公開する。
[GitHubの公式説明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)では、
private repositoryのPages利用は契約プランに依存する。アカウントの利用可否は今回未確認。
25で確認し、使えない場合はサイト成果物のみを公開する別repository案を具体化する。
source repositoryのpublic化、旧JIZURA側の変更、npm公開はこの目的に含めない。

## スレッドへの依頼例

```text
mainでタスク15を実施してください。
AGENTS.md、README.md、docs/remotion/README.md、docs/remotion/PLAN.md、
docs/remotion/EXTENSION-PLAN.md、
docs/remotion/MAINTENANCE-PLAN.mdとdocs/remotion/15-review-retirement.mdを読み、
前提の実装と結果を確認して、このタスクの範囲だけを実施してください。
担当メモの結果欄とdocs/remotion/README.mdの状態を更新してください。
```

21には担当単位ID、26/27には22で作ったbatchメモを併記する。
指定が欠けた反復タスクは全件実行せず、担当対象を確定してから進める。

## 今回の計画作成結果

2026-10-04：課題メモを15〜27の実行単位へ整理した。source・package scripts・CI・例・
既存引継ぎ・通常860件のfixtureを読み、文書のみを変更した。分類調査、Graphify導入、
UI廃止、テスト再編、文書の全面書き直し、effect追加、サイトbuild/deployは未実施。
`python3 /tmp/jizura-maintenance-doc-check.py`で変更/追加Markdown23本のlocal links289件
（anchor5件）、13メモと調査案23単位/860件の被覆を確認し、エラー0。
`git diff --check`も成功。詳細は[作業一覧](README.md)の今回の計画結果へ記録した。
実装テスト/描画は実行していない。

## タスク15の実装結果（2026-10-05）

[15の結果](15-review-retirement.md)：08/14の操作・保存往復・レビュー依頼を廃止し、
Playerのreview/loop分岐と14の通常Studio3登録、専用操作検証を撤去した。
公開exports/候補/font処理、固定ReviewWorkbench/9入力と17catalog描画先は保全した。
既存metadataのreview描画種別はAPI変更せず保持し、実リンクをcatalogの対象entry選択へ変更した。

1080p課題は[RENDERING-ISSUES](https://github.com/paithiov909/remotion-jizura/issues/11)と固定入力/独立開発entryへ移し、
frame180/224でmaxRaw1/maxAlpha0の差と画像有効seek約1.04秒（4RAF含む）を再採取した。
差の解消や一般許容差の導入は行っていない。08〜14の技術結果/未確認statusは履歴として保持する。

通常64Node、実Player/カタログ17描画と通常Studio登録、legacy/spike/production buildを確認。
通常/個別/consumerの分離、用途契約/文書全面整理は未実装。次の入口は[16](16-validation-separation.md)。

## タスク16の実装結果（2026-10-05）

[16の結果](16-validation-separation.md)：通常checkを明示11ファイルの共通契約/利用可能性へ限定し、
旧source読込をmodule hookで禁止。旧式/geometry/端点とharnessのassertionは対象指定の任意入口へ保全した。
描画はeffect/case/固定batch指定、全件は明示opt-in。実tarballの型/import境界を描画から分離してCIへ追加した。
新run/templateは技術完了・agent目視・27掲載・後日feedbackを分ける。旧review/baseline履歴は維持した。

通常51Node、分離したNode assertion、旧/新/画像の指定3caseだけの実22PNG raw差0、
外部consumerの選択描画、legacy/spikeを確認。詳しい秒数/commands/依存/制約は16と[TESTING](TESTING.md)。
1080p/swangle問題、用途契約整理、全effect描画、site作成/公開は対象外。次は[17](17-catalog-contract.md)。

## タスク17の実装結果（2026-10-05）

[17の結果](17-catalog-contract.md)：catalog用途/雰囲気/動きタグと適性仮説、
用途button/必須検査を撤去した。検索はtext/id/name/group/originだけとし、未知queryキーを拒否。
conditionsは実行要件、backendは全件必須。独自factory.metadata.tagsは09の契約として維持する。
package13件の利用情報からvisualを除き、例側のgroup/id別presentationで17描画先を保持する。

通常51Node、実tarball77file/170importの公開型・境界（描画0枚）、実Chromeの17metadata/
実装元4queryとgroup/text検索、代表5Player PNGの同browser元例とのraw差0、4動画byte一致を確認した。
site manifest/media/buildは実装していない。18は現行API追補を文書整理へ、23はpackage利用情報と
local presentationを独立siteへ、26/27は技術完了とsite掲載の別schemaへ引き継ぐ。

## タスク18の文書整理結果（2026-10-06）

[18の結果](18-user-documentation.md)：root READMEを525→152行、API入口を911→180行へ再編した。
Scene/Text/Effects/Custom/Image/Catalog/Errorsの7reference、開発ガイド、84export対応表を分離。
旧API全文はbyte一致で保全し、過去の段階anchorを履歴、現行catalog/例をreferenceへ付け替えた。
観測可能な時間/seed/null/0/font/Style/error/制約を維持し、内部PRNG/geometry/acceptanceは履歴へ残す。

README/API/native画像の一時TSX5本は現在の公開型で成功。変更Markdownのlinks/anchors、
全export対応、旧全文一致、diff空白を確認した。新しい恒久テストやcommand/APIは追加していない。
実装/描画/consumer検証、site作成/公開、分類は未実施。次は19または23、26は22等の前提が別途必要。

## タスク19の対象固定・手順結果（2026-10-06）

[19の結果](19-effect-triage-workflow.md)：`legacy-effects-v1`へ通常860＋特殊2件と24担当単位を固定。
registry/fixture・定義位置を照合し、旧注釈の履歴と移植済み12件を別fieldへ保全した。
全担当ID、JSON/要約path、source revision/hash、構造schemaと意味/出典validator、24開始依頼を確定。
新たなA〜Dは付けず、結果ゼロでも全被覆を検査し、全24単位/862件を未調査として報告する。

Cの方式・選定理由と接続条件を必須化し、wrapper/SequenceだけではCにしない基準を保持。
source変更は拒否、文書だけのcommitは許す。共通manifest/schema/sourceは各21担当が変更せず、
statusは結果から導出し、必要な再固定は共通担当が別versionを設計する。
正例29/不正例34、同revisionのmanifest再生成byte一致、通常/special雛形を確認。
AST/Node stub/source/schema検査のみで、分類精査・計測・描画・Graphify・site公開は未実施。
次は[単位別依頼文](https://github.com/paithiov909/remotion-jizura/issues/4)の21を1つ指定できる。20は任意のまま。
