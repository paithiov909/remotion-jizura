# タスク22：分類結果の集約と移植順の決定

状態：未着手。前提：[19](19-effect-triage-workflow.md)と対象の[21](21-effect-audit.md)が揃うこと。
次：具体化したcore拡張タスク、26のbatchメモ。実装は行わない。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[確定manifest/schema](effect-audits/README.md)と全slice結果、20の採否（あれば）、16/17の結果（完了していれば）。

## 作業

1. `node scripts/validate-effect-audits.mjs --require-complete`で860通常件＋特殊2件の
   全24JSON/要約・被覆/revision・未調査0件を検査する。途中集計には完了flagなしで実行する。分類数、判断不足、矛盾、source不一致を集計する。
   全体完了を名乗る前に全担当結果を確認する。途中集約を行う場合は対象と残数を明示する。
2. sourceを再確認して分類の矛盾・統合候補を解決し、判断不足には狭い追加調査を割り当てる。
   未調査のまま見送りへ移したり、既存のgroup延期を個別精査済みと扱ったりしない。
3. Bの不足能力をまとめる。geometry/font metrics/paint hook/bg-camera/複数入力等を
   具体的な依存と対象effectで整理し、公開/内部拡張の要否と影響を比較する。
4. Aの低依存群、Bの共通拡張群、CのRemotion拡張機構での再実装/標準利用群、Dの理由/再検討条件を一覧にする。
   Cはcustom effects/custom presentations/既存標準機能等の候補方式を分け、内部Canvas移植との利点を比較する。
   類似表現の統合で調整値/APIを減らす場合も、原型の違いと適応を説明する。
5. 次の1〜3batchを各3〜6件程度で具体化する。難しいものは1件でもよい。
   対象key/source、狙う表現、必要helper/拡張、params案、個別検証条件、実装完了条件と掲載引継ぎを
   [26](26-effect-port-batch.md)に沿う独立メモへ記入する。将来の全factory名を一括確定しない。
   Cの実装メモではRemotion側の実装先、利用方法、配布単位/公開境界、必要な依存と検証を具体化する。
   全候補をremotion-jizuraの文字/decor用factoryへ組み込む前提にしない。
6. 共通拡張が必要なら1機能単位の別メモを作り、利用effectと固定少数の共通回帰を明示する。
   拡張と全effect移植を一つの巨大タスクにしない。B/Cの全拡張を先に実装する計画にも寄せない。

## 完了条件・確認

- 全件の主分類/調査状態、移植済みstatus、判断不足、根拠と共通依存が追跡できる。
- 次batchが再選定なしで始められ、core拡張の前提が明確。未解決は追加調査として残る。
- 860件すべてを即移植する方針を置かず、低コストの表現追加と共通能力の必要性を判断できる。
- 集計validator、local links/diff。実装やrenderを実行しない。

## 結果・引継ぎ

未実施。全件照合、分類数、矛盾解消/未解決、依存、次batch/coreメモと優先理由を記入する。

## 19からの確定引継ぎ（2026-10-06）

固定対象は`legacy-effects-v1`（通常23単位＋特殊1単位）。
各担当のJSON/要約のpathは[manifest](effect-audits/manifest.json)に固定され、
statusは結果から導出する。全24単位は未調査で、19の照合成功を分類完了と扱わない。
旧精査15/粗分類845件と移植済み12件は歴史fieldで、今回の分類へ自動変換しない。
source内容の変化はvalidatorが拒否する。必要なら別versionへの再固定/結果再照合を設計する。
判断不足が残る単位は対象key/不足情報/次作業を読み、追加調査へ回す。技術成立の認定ではない。
