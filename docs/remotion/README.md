# remotion-jizura 文書案内

- [利用開始](../../README.md)：導入、Composition、フォント、effect指定。
- [API](API.md)：現在の公開契約と分野別reference。[公開入口](../../src/index.ts)と[公開型](../../src/types.ts)に正確なexportと型を定義。
- [開発](DEVELOPMENT.md)：setup、Player/Studio、pack、生成物の保存先。
- [検証](TESTING.md)：通常契約、公開consumer、対象指定の個別検証。
- [移植](PORTING.md)：追加手順、比較条件、技術完了と掲載の受け渡し。
- [batch実行](BATCH-WORKFLOW.md)：対象と共通拡張の依存をIssueで追い、実装・掲載を順次進める手順。
- [監査](effect-audits/README.md)：固定manifest/schema、source調査、結果の保存・復元。

タスクの範囲・状態・結果・引き継ぎは[GitHub Issues](https://github.com/paithiov909/remotion-jizura/issues)で管理します。
作業を始めるときは担当Issueと、その対象に必要な現行reference/sourceを参照してください。
変更ファイル、実行した確認、観測結果、残るリスクはIssueコメントまたはPR本文へ記録します。
文書は現在のAPI・手順・制約が変わった場合に更新し、タスク履歴や状態表を追加しません。

過去の完了済みタスク・計画・検証記録の原文は[履歴資料一覧](https://github.com/paithiov909/remotion-jizura/issues/36)のpermalinkから参照できます。
過去資料の手順・状態は保存時点のもので、現在の開発には上記の現行ガイドと担当Issueを使ってください。
