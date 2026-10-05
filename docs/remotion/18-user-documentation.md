# タスク18：ユーザー文書の全面整理

状態：未着手。前提：[16](16-validation-separation.md)、[17](17-catalog-contract.md)。
このタスクは文書作業。実装契約を新たに変更しない。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[API](API.md)、[検証実績](VALIDATION.md)、[再配置記録](REPOSITORY-MIGRATION.md)、15〜17の結果。
`src/index.ts`と公開型を実仕様の根拠にする。

## 作業と文書構成

1. root READMEをパッケージユーザー向けに全面書き直す。
   何が描けるか、現在のalpha導入方法/対応peer、最小の動く例、font、時間、effect指定、
   詳細referenceへのリンクを中心にする。開発段階や多数の比較commandを本文から移す。
   npm未公開なら一般公開済みのinstall commandにしない。カタログURLは25完了まで未公開と書く。
2. APIを現在のexportの短い入口へ再編する。現行の行数/見出し/項目を数えてから、
   Scene/Cut/parser、built-in effects、custom/inspection、native image、catalog、
   errors等の詳細を必要に応じて別referenceへ分割する。API.mdは現行より明確に短くする。
   目安150〜250行だが、数字のために契約を削らない。
3. 公開契約として必要な既定値/null/0/seed/整数frame/FontSpec/Style/error/制約を保持する。
   内部geometry、PRNG導出の実装説明、移植acceptance、過去の決定履歴は開発/履歴資料へ移す。
   外部から観測できる再現条件は実装詳細と一緒に捨てない。
4. 旧APIの全文を履歴資料として保全し、既存の段階別anchorへの参照を履歴または新referenceへ更新する。
   PLAN/VALIDATION/番号メモの過去の実績を現在仕様へ書き換えない。
5. 開発入口・コマンドはdocs/remotion/READMEと専用ガイドへ集める。文書mapと全export→説明の対応を残す。
   15で廃止した運用、17で廃止した検索、古いbranch/workspace/commandの現行案内を除く。

## 完了条件・確認

- ユーザーがREADMEから導入・最小Composition・利用referenceへ進める。
- API.mdの変更前後の長さ、分割先、削除/移動理由が結果にあり、全公開export/重要契約が説明される。
- READMEのコード例を現在の公開型で確認する。既存compile-only確認で対応できなければ
  一時的な型確認だけを行い、文書のための新しい恒久テストは足さない。
- 変更文書のlocal file links/anchors、旧API参照先、`git diff --check`を確認する。
  文書だけの変更で実装・render検証を実施したとは記録しない。

## 範囲外

新API、npm公開、Pages公開、全旧文書の翻訳、effect追加。後のAPI変更は担当タスクがreferenceを追記する。

## 結果・引継ぎ

未実施。文書map、公開export対応、APIの変更前後の行数、確認command/結果、残るリンク先を記入する。
