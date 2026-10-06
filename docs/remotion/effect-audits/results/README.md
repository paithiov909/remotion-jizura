# slice結果の保存先

初期状態では調査結果はない。JSON未作成の単位は未調査としてvalidatorが報告する。
[固定manifestと手順](../README.md)、[依頼文](../REQUESTS.md)を参照。

21で指定された`<sliceId>.json`と`<sliceId>.md`だけを作成/編集する。
JSONは`--init`で全担当IDの雛形を作り、要約は[template](../SUMMARY-TEMPLATE.md)を使う。
集約者は各担当の結果を受け取って[共通状態表](../../README.md)を更新する。
