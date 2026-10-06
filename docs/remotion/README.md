# Remotion向けパッケージの作業入口

> Repository layout changed on 2026-10-04. See the [migration record](REPOSITORY-MIGRATION.md) for current paths, commands and validation; earlier results remain historical evidence.

## 目的と現在地

2026-10-02に、このブランチの目的を旧JIZURAのv1.x移行から、
Remotion内のcanvasへJIZURAのリリックモーションを直接描画する独立パッケージの開発へ変更した。
移植元の整理は完了した。当時の子ワークスペースに独立パッケージの叩き台を作り、
7effectでRemotionのプレビュー・書き出し・外部利用を検証した。
同日に初期開発の共通計画と7段階の引き継ぎメモを作成した。
同日の段階01で[API契約](API-HISTORY.md)を確定した。段階02で[パッケージ雛形](../../README.md)と
Remotion依存を追加し、空SceneのStudio表示・PNG・MP4書き出しを確認した。
段階03でparser・時間配分・seed・宣言/parameter検証・計測前計画と計測サービス境界を実装した。
段階04で実フォント・文字計測と静止Canvas描画を接続し、Studio・PNG・参照pixel比較を確認した。
段階05でCut選択・進行/量子化評価を接続し、境界PNG・Sequence・逆順取得・短い動画を確認した。
段階06で7effectを接続し、参照283frameの画素差0と実PNG/動画・seek/cache再生成を確認した。
段階07でPartA/PartB・Player・外部tarballを検証し、初期7段階を完了した。
[全体の検証記録と制約](VALIDATION.md)・[利用手順](../../README.md)を参照。

2026-10-03に次の方針を採用した。AIがRemotionコードを組み、人間がデザイン・モーションを
見て直すフローに向け、表現の拡充・選択・局所調整・再現を優先する。
[拡張計画](EXTENSION-PLAN.md)と08〜14のメモを作成した。2026-10-04に14も実施し、08〜14の実装・技術検証は完了。
14の1080p画素差は独立した技術課題として引き継ぎ、ユーザーレビュー未確認は履歴として保持する。
旧版の完全互換は目標にせず、LRC/audio解析/拍スナップは利用側のツールで扱う。
AE/CEP連携は対象外。2026-10-04にパッケージをルートへ移し、旧版を
`legacy/jizura/` に保存した。[構造変更・private GitHub移行](REPOSITORY-MIGRATION.md)を参照。

## リポジトリ整理（2026-10-04）

ルート化・旧版保持・パス更新・単一lockfile・CI更新とprivate GitHub公開は完了。
10case/77 PNGの変更前後一致、実Player/Studio・外部tarball利用を確認した。
[整理・検証記録](REPOSITORY-MIGRATION.md)を参照。
[paithiov909/remotion-jizura](https://github.com/paithiov909/remotion-jizura) はprivate・既定 `main`。
履歴を維持し、GitHubからの新規cloneとCIも通過した。旧JIZURAリポジトリは変更していない。

## 各スレッドの作業入口

[初期計画](PLAN.md)と[旧API全文](API-HISTORY.md)は01〜07以降の仕様・実績を残す。
現行利用契約は[API入口](API.md)と[全export対応](EXPORTS.md)、setup/commandsは[開発ガイド](DEVELOPMENT.md)、
通常と対象指定の検証は[TESTING](TESTING.md)へ集める。
08〜14は完了した開発の履歴である。今後は[段階14後の整理・移植・カタログ計画](MAINTENANCE-PLAN.md)
と15〜27の担当メモを読む。番号順の一括実行ではなく、各メモの前提で着手を決める。
別スレッドは引継ぎ単位であり、同時編集・自動スレッド作成は想定しない。

| 段階 | 作業メモ | 前提 | 状態 |
| --- | --- | --- | --- |
| 08 | [既存7effectの最小レビュー環境](08-review-workbench.md) | 初期01〜07 | 完了（比較9案・保存/復元・実Player/Studio/PNG/動画、ユーザー目視は未確認） |
| 09 | [独自effect・構成確認API](09-custom-effects.md) | 08完了 | 完了（公開独自3例・構成確認・実Player/PNG/外部consumer、ユーザー目視は未確認） |
| 10 | [Remotion標準effects接続の試作](10-remotion-effects.md) | 09完了 | 完了（HtmlInCanvas接続・独自slice・実Player/Studio/PNG/動画/外部consumer、ユーザー目視は未確認） |
| 11 | [選択カタログ・移植候補の整理](11-effect-catalog.md) | 10完了、09のmetadata | 完了（12件検索/実表示・旧860件照合/分類・13の5件確定・外部consumer、ユーザー目視は未確認） |
| 12 | [共通の移植・検証手順](12-port-validation.md) | 11完了、09/10の実測 | 完了（23case/実PNG・7動画・並列/回帰比較・失敗診断、ユーザー目視は未確認） |
| 13 | [最初の小さな移植群](13-first-effect-batch.md) | 12完了、11の対象確定 | 完了（新5件・21case/149PNG・外部consumer・17件catalog、ユーザー目視は未確認） |
| 14 | [AI生成コードからのレビュー体験](14-review-loop.md) | 13完了 | 完了（4Cut/12秒・3修正/保存復元・100PNG一致/実Studio/動画、1080p微差未解決・ユーザー目視未確認） |

初期開発の結果：

| 段階 | 作業メモ | 前提 | 状態 |
| --- | --- | --- | --- |
| 01 | [API仕様の確定](01-api-contract.md) | 共通計画・移植元の整理 | 完了（API文書・結果記録） |
| 02 | [パッケージ雛形とRemotion例](02-package-scaffold.md) | 01完了 | 完了（空Scene・実書き出し） |
| 03 | [parser・時間配分・ScenePlan](03-scene-plan.md) | 02完了 | 完了（Node契約・計測stub） |
| 04 | [フォント準備と静止Canvas描画](04-static-canvas.md) | 03完了 | 完了（実フォント・静止PNG・pixel比較、フォント失敗診断を追補） |
| 05 | [Remotionのframeと描画の接続](05-remotion-frames.md) | 04完了 | 完了（frame評価・境界/Sequence・実書き出し） |
| 06 | [少数effectの移植](06-effect-port.md) | 05完了 | 完了（7effect・参照画素差0・実書き出し） |
| 07 | [利用例・書き出し・外部利用検証](07-scene-validation.md) | 06完了 | 完了（PartA/PartB・Player・120frame・外部tarball） |

新しいスレッドには、段階番号と対応するメモを指定する。開始依頼の例：

```text
mainでタスク15を実施してください。
AGENTS.md、README.md、docs/remotion/README.md、docs/remotion/PLAN.md、
docs/remotion/EXTENSION-PLAN.md、docs/remotion/MAINTENANCE-PLAN.md、
docs/remotion/15-review-retirement.mdを読み、
前提の実装と結果を確認したうえで、指定された範囲だけを進めてください。
完了後は作業メモの結果欄とdocs/remotion/README.mdの状態を更新してください。
```

他のタスクは番号・メモを置き換え、指定された前提結果も読む。21/26/27には担当slice/batchIDを添える。
同じ作業ツリーで引き継ぐ場合は現在の差分を確認し、別の作業ツリーでは前提の変更が
取り込まれていることを確認する。メモを読むだけで実装が存在すると判断しない。

## 参照順

1. `legacy/jizura/engine/index.ts`：エンジンの生成と初期化順。
2. `legacy/jizura/engine/renderer.ts`：canvasのフレーム描画。`legacy/jizura/engine/text.ts` の文字計測や
   `legacy/jizura/engine/planner.ts` の計画処理と合わせて依存関係を確認する。
3. `legacy/jizura/effects/index.ts` と `legacy/jizura/effects/types.ts`：グループ、登録順、コールバックの契約。
4. `legacy/jizura/effects/core/` と `legacy/jizura/effects/packs/`：移植対象の実装。
5. `legacy/jizura/tests/baseline/v1/registry.json` とプロジェクト・プラン・PNG：ID、順序、選択結果、描画の比較資料。
6. [エフェクトの追加契約](../../legacy/jizura/docs/EXPRESSION_PACKS.md)と[旧エンジン移行結果](../../legacy/jizura/docs/v1x/04-engine-modules.md)：
   既存の公開境界と動的な内部状態の制約。

## 残す資料の位置づけ

- `legacy/jizura/engine/`・`legacy/jizura/effects/` と比較テストを移植元の中心として残す。
- ブラウザUI、i18n、WebMCP、AE/CEP、既存ビルドや検証ツールは、現時点では
  依存関係や元の挙動を調べる資料として残す。将来のパッケージにすべて含めるという意味ではない。
- [旧移行計画](../../legacy/jizura/docs/v1x/README.md)の01–07の結果と、その後の未実施タスクを区別する。
  モックの成功は実機AEの互換性の証明ではない。
- 旧製品の多言語READMEと変更履歴は `docs/legacy/` にまとめる。
- `legacy/jizura/VERSION` と `legacy/jizura/package.json` は旧アプリの参照ビルド用。
  ルートの `package.json` は現在の `remotion-jizura`、版は `0.1.0-alpha.0`。npm公開は未決定。

## 段階14後のタスク

2026-10-04の課題メモから[新計画](MAINTENANCE-PLAN.md)を作成した。
人間へのレビュー依頼/承認待ちを移植運用から外し、カタログの任意確認と後日の個別修正へ切り替える。
15で14/08の操作UIと依頼運用を廃止した。公開APIのinspection/custom/native機能、固定catalog描画と技術課題の再現を保つ。
旧source/fixtureと過去の証拠、1080p/swangleの描画/性能制約は保持する。
15〜18は完了。通常/個別/公開consumerの検証、用途タグとcatalog描画path、ユーザー文書を整理した。
2026-10-06に19の対象固定・分類手順・validatorも完了。20〜27は未実施。
個別の分類調査、追加移植、静的site作成/公開はまだ行っていない。

| タスク | メモ | 前提 | 状態 |
| --- | --- | --- | --- |
| 15 | [レビュー運用・UIの廃止](15-review-retirement.md) | 14の結果/新方針 | 完了（2026-10-05、操作UI/route撤去、17描画先保全、1080p再現移動、実Chrome/64Node/legacy/spike） |
| 16 | [通常回帰と個別effect検証の分離](16-validation-separation.md) | 15 | 完了（2026-10-05、通常51Node/公開tarball分離、対象指定3case22PNG、個別consumer/legacy/spike） |
| 17 | [カタログの用途タグ/公開契約の整理](17-catalog-contract.md) | 15/16 | 完了（2026-10-05、最小検索/型・描画情報分離、51Node/描画0枚tarball、17metadata/代表5Player PNG差0） |
| 18 | [ユーザー文書の全面整理](18-user-documentation.md) | 16/17 | 完了（2026-10-06、README/API再編、旧全文保全、84export対応、型/リンク確認・描画未実施） |
| 19 | [分類の手順/担当一覧確定](19-effect-triage-workflow.md) | 11/13/新計画 | 完了（2026-10-06、862件/24単位の固定manifest・schema/validator、正29/負34例、描画未実施） |
| 20 | [依存解析toolの小評価](20-dependency-tool-evaluation.md) | 19 | 任意・未着手 |
| 21-単位ID | [既存effect分担調査](21-effect-audit.md) | 19 | 未着手（確定manifestの通常23単位＋特殊1単位） |
| 22 | [分類結果集約と移植順決定](22-triage-synthesis.md) | 対象21が揃う | 未着手 |
| 23 | [静的カタログ基盤](23-static-catalog.md) | 17 | 未着手 |
| 24 | [カタログのデザイン/操作改善](24-catalog-ux.md) | 23 | 未着手 |
| 25 | [GitHub Pages公開/更新経路](25-catalog-pages.md) | 23/24 | 未着手 |
| 26-batchID | [小batch移植](26-effect-port-batch.md) | 16/17/22/必要core拡張 | 未着手・batchは22で確定 |
| 27-batchID | [移植済みeffectのサイト掲載](27-catalog-intake.md) | 23/対応26、公開更新は25 | 未着手 |

次の入口は[21](21-effect-audit.md)の指定1単位（[依頼文](effect-audits/REQUESTS.md)）、
または[23](23-static-catalog.md)の静的catalog基盤。
18のreference/mapから現行の利用契約を参照できる。
分類側は19→21の各単位→22、site側は17→23→24→25で進められる。
[確定担当一覧](EFFECT-AUDIT-SLICES.md)はfixtureを最大50件ずつ分けた範囲で、精査結果ではない。
19でsource位置/全ID/出力先を確定済み。[固定手順](effect-audits/README.md)に従って21へ渡す。20は必須にしない。
26の完了は人間/公開siteの完成を待たず、27への掲載依頼を残す。

### 今回の計画結果（2026-10-04）

現在のmain/HEAD `2831f85`、開始時クリーン。公開exports、examples、package scripts、CI、
既存handoff、通常860件fixtureと特殊layout2件を確認した。15〜27の13メモ、共通計画、
調査単位案を作成し、AGENTS/作業入口/過去資料への方針追補を行った。
コード、dependencies、lockfile、package版、baseline、root README/API本文は変更していない。
分類精査、tool導入、check/テスト再編、render、site build/deployは未実施。
`python3 /tmp/jizura-maintenance-doc-check.py`で変更/追加Markdown23本のlocal links289件
（うちanchor5件）、13メモの結果欄、調査案23単位/860件の重複なし被覆・件数・先頭/末尾IDを確認した。
欠落・不正・末尾空白0。`git diff --check`も成功。一時checkerはrepositoryへ追加しない。
実装check、Node契約/個別描画検証、renderは実行していない。最初の実行入口は15。

### 分類Cの補足（2026-10-05）

ユーザー補足を受け、19の分類CをRemotionの拡張機構での再実装/標準利用と明確化した。
`@remotion/effects`のcustom effects、`@remotion/transitions`のcustom presentations等を例示し、
wrapper/Sequenceの使用だけではCにしない基準を記載した。共通計画、21/22/26の引継ぎも同期した。
19を含む各実装タスクの状態は未着手のまま。今回も文書のみの変更で、分類や実装は行っていない。
前回の一時checkerは残っていなかったため、今回の対象用checkerを`/tmp/`に作成した。
`python3 /tmp/jizura-triage-clarification-doc-check.py`で対象Markdown6本のlocal links100件と
末尾空白を確認し、エラー0。`git diff --check`も成功。実装/render検証は実施していない。

### タスク15の結果（2026-10-05）

mainで08/14の人間向け操作UI、review/loop route、14の通常Studio3登録と専用操作検証を撤去した。
固定ReviewWorkbench/9入力、17catalog描画先、custom/image/batch例、公開API/font処理は保持した。
旧7件のcatalogリンクは対象entryの直接選択へ変更し、1080p問題を固定scalar入力/独立開発entryへ移した。
人間への依頼案内を外し、過去の08〜14技術結果と未確認statusは履歴として保存した。

strict TS/ESM/型buildと64Node、実Vite7route/通常Studio11登録、catalog17preview raw差0と14動画URL、
center1件のPNG/60frame動画decode、legacy/spike、production Player buildを確認した。
移動した1080p frame180/224はmaxRaw1/maxAlpha0の未解決差を再採取、画像有効seek＋4RAFは約1.04秒。
[15の詳細結果](15-review-retirement.md)に廃止/保全一覧、実commands、生成証拠、未実行範囲を記録した。
[技術課題の再現](RENDERING-ISSUES.md)を保全し、通常/個別検証の分離は[16](16-validation-separation.md)へ残す。

[整理記録](CLEANUP.md)・[旧アプリのREADME](../../legacy/jizura/README.md)

### タスク16の結果（2026-10-05）

mainで通常共通契約/利用可能性と対象指定の固有式/実描画/旧比較を分離した。
通常11ファイル/51Node、旧source読込拒否、個別effect/case/固定batch、無指定usage/全件opt-inを確定。
外部tarballの型/import境界は描画0枚でCIへ追加し、個別consumerは対象だけの描画を保持した。
旧/new/nativeの3case22PNGはraw差0、外部選択PNG/動画とlegacy/spikeも成功。
技術完了→27掲載のtemplateと新handoff.jsonを確定し、過去review/未確認statusを保持。
[16の詳細](16-validation-separation.md)に変更対応表/実commands/秒数/証拠/未実行範囲、
[TESTING](TESTING.md)に選択入口/依存を記録。次は17、26は17/22/割当batch等の前提が別途必要。

### タスク18の結果（2026-10-06）

root READMEを利用者向け152行、APIを180行の入口へ整理した。
[7詳細referenceと全export対応](EXPORTS.md)、[開発ガイド](DEVELOPMENT.md)を追加し、
[旧API全文](API-HISTORY.md)を911行/byte一致で保持。過去の仕様anchorは履歴へ移した。
[18の詳細結果](18-user-documentation.md)に文書map/84export/変更前後/commands/未実行範囲を記録。
一時TSX5本の公開型、文書links/anchors、履歴一致、diff空白は成功。実装/描画検証は実行していない。
19の分類手順または23の静的catalogから次の担当作業を開始できる。npm/Pages公開は未実施。

### タスク19の結果（2026-10-06）

[19の結果](19-effect-triage-workflow.md)：`legacy-effects-v1`へ通常860件＋特殊2件を固定し、
registry/fixtureとASTで登録順/pack/全定義位置を照合。通常23＋特殊1単位の対象全IDと出力pathを確定した。
旧15件精査/845件粗分類、12件移植済みは今回のA〜Dと別に保持。全24単位/862件は未調査。
構造schemaと出典/分類条件/source revision検査、担当JSON/要約template、24開始依頼を用意した。
再生成byte一致、正例29/不正例34、通常/special雛形と対象指定検査を確認。リンク/diff結果は19に記録する。
計測・描画・全effect精査・Graphify評価・site作成/公開は未実施。次は21の単位を指定できる。
