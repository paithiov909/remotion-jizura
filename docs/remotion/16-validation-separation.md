# タスク16：通常回帰と個別effect検証の分離

状態：未着手。前提：[15](15-review-retirement.md)完了。次：17、26の共通手順。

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

未実施。移動対応表、確定commands、通常/個別の実行結果、runtime証拠、制約、17/26の入口を記入する。
