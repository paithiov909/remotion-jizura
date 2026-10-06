# タスク21：既存effectの分担調査（単位ごとに反復）

状態：未着手。前提：[19](19-effect-triage-workflow.md)の確定manifest/schema。
担当単位IDを必ず指定する。確定対象は[manifest](effect-audits/manifest.json)、
記録契約・読む順・検査は[手順](effect-audits/README.md)、開始文は[単位別依頼文](effect-audits/REQUESTS.md)。
[20](20-dependency-tool-evaluation.md)は任意。次：22へ結果を集める。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
19の結果と担当manifest、現在の公開/内部型、担当の旧effect source/関連helper/呼出側。
[候補資料](EFFECT-CANDIDATES.md)は出発点であり、粗分類を精査済み結果として再利用しない。

## 1スレッドの範囲

担当最大50件（複雑なものは19で小分け）のsourceを読み、各件の根拠付きA〜Dまたは判断不足を出す。
実装、描画実験、公開API命名、担当外の全件調査は行わない。

1. 定義と間接helper・planner/rendererの呼出側を読み、主要表現と必要な状態/入力/計測/描画境界を整理する。
2. 現在のcore/canvas/custom/native能力と照らし合わせ、A〜D、必要拡張、代替、意図した適応を記録する。
   ファイル/シンボル/行とsource revisionを付ける。名前やgroupだけで判定しない。
   CはRemotion側のcustom effects/custom presentations/既存標準機能等の実装先候補と、
   remotion-jizura内部のCanvas移植より便利な理由を示す。wrapperやSequenceを使うだけでCにしない。
3. 同じ原理の統合候補、共通の不足能力、個別検証の観点、難所、見送り再検討条件を記入する。
   統合候補が担当外ならkeyを参照するだけにし、その結果を上書きしない。
4. 担当全IDを出力し、判断不足は不足する情報を明示する。既存移植済みと新規候補を区別する。
5. 指定された`docs/remotion/effect-audits/results/<単位ID>.json`と同名の`.md`だけを保存する。
   JSONは19の`--init`で担当全IDを出力し、[要約template](effect-audits/SUMMARY-TEMPLATE.md)を使う。
   `node scripts/validate-effect-audits.mjs --slice=<単位ID> --require-complete`で確認する。
   共通manifest/schema、legacy source、shared annotations、通常package testsは変更しない。

## 完了条件・確認

- 担当IDに欠落/重複がなく、根拠・依存・分類確度・必要な次作業が全件にある。
- Bは不足能力、CはRemotionの拡張機構・標準機能の候補と選定理由/接続条件、Dは理由/再検討条件を示す。
- 判断不足が残っても隠さない。22へ追跡対象として渡す。必要なら担当を再分割した追加調査メモを提案する。
- schema/対象被覆/出典・local links/diffのみ。描画検証や移植成功は主張しない。
- 共通のREADME状態表は単位結果が受け渡された時点で集約担当が順次更新する。
  各調査担当は共通manifest/schema/sourceと担当外の結果を変更せず、状態更新を要約で引き継ぐ。

## 結果・引継ぎ

反復ごとの結果を指定slice資料へ記入する：単位ID、revision、件数/分類数、出典、command/結果、
共通拡張/統合候補、判断不足と必要な追調査。22の集約対象一覧へ渡す。

## 19からの確定引継ぎ（2026-10-06）

`legacy-effects-v1`は通常23単位860件＋特殊1単位2件。全24単位未調査。
manifestにはgroup/ID/index/pack、定義位置、旧注釈と12件の移植済み状態、担当全IDと出力pathがある。
source revision/hashは固定手順を参照。結果がない単位をvalidatorが未調査として報告する。
判断不足は分類null＋不足情報・次作業で保存し、Dに置き換えない。
Cはcustom effects/custom presentations/標準機能等の方式と内部Canvas案より適切な理由・接続条件が必須。
20は未実施で必須にしない。manifestの再生成・個別分類・移植/描画は19では実施していない。
