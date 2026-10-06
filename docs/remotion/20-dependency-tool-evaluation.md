# タスク20：Graphify等の依存解析の小評価（任意）

状態：未着手・任意。前提：[19](19-effect-triage-workflow.md)。21/22を待たせる必須タスクにしない。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、[19の確定手順/schema/manifest](effect-audits/README.md)。
対象を選ぶ際も固定manifestのkey/source revisionを用い、共通manifestや21の結果を変更しない。
[Graphifyの公式資料](https://github.com/Graphify-Labs/graphify)を実施時の版で確認する。
コードのlocal AST解析と文書/mediaのsemantic処理を区別する。

## 作業

1. rg/手読みで分かる数例を選ぶ。直接J.member、alias/closure経由、
   registration callbackと共通helper、frame historyやscratch依存を含める。
2. 少数のTS sourceに限定したlocal code解析を一時環境で試し、同じ依存調査結果と比較する。
   packageのruntime/devDependencyには追加しない。生成graphは`artifacts/remotion/`へ置く。
3. 見つかった正しい依存、欠落、偽のedge、source位置の欠落、EXTRACTED/INFERRED区分、
   実行時間、メモリ、再実行性、導入手間を記録する。動的callback依存の完全性を断定しない。
4. 導入/限定利用/見送りを判断する。有用なら再実行commandと読む範囲を21へ引き継ぐ。
   役に立たなければrg/手読みで続け、調査を延期しない。

## 完了条件・確認

- 同じ問いの手調査とtool結果を、具体的なsource/edgeで比較した表がある。
- 不採用も完了。版、取得元、実行範囲、コスト、理由がある。
- ツール実行ができなければ未検証と明記し、tool無しの19/21経路を保つ。
- sourceや文書を外部semanticサービスへ送信する設定を既定にしない。
  確認は限定解析の実行、local links/diff。effectの描画や実装は扱わない。

## 結果・引継ぎ

未実施。評価例・command/版・観測・採否・21への適用方法を記入する。
