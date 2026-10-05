# タスク24：カタログのデザイン・操作の改善

状態：未着手。前提：[23](23-static-catalog.md)。次：25。
将来の細かな改善も、具体的な範囲を指定して別タスクにできる。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、23の結果とsite source。

## 作業

1. 一覧から動きの違いを比較できるposter/card、名称/group/origin、詳細ページの構成を整える。
   静止posterと再生の選択を分け、多数の動画を同時autoplayしない。
2. 名前/ID検索、事実filter、件数/空結果/リセット、browser back、共有URLを整える。
   自然言語用途タグを別名で復活させない。
3. desktop/狭い画面、keyboard/focus、contrast、reduced motion、video操作を確認する。
   一覧mediaの遅延読込を扱い、追加件数に比例して初期動画downloadが増えないようにする。
4. 詳細に動作説明、見えるdemo、最小コード/import、調整値/制約を分かりやすく置く。
   source hash、検証JSON、開発commandなどは通常の閲覧導線から開発資料へ移す。
5. package/caller/standard、単独/組み合わせの区別を保つ。
   代表例の成立を全font/縦横/paramsへの適性保証として説明しない。

## 完了条件・確認

- 探す→動きを見る→詳細/コード→共有する、の基本操作がdesktop/狭い画面で完了できる。
- 用途タグやレビュー承認の管理がない。人間が任意に確認できる静的カタログになっている。
- 代表ページの実browser操作とスクリーンショット、keyboard、network/media読込、リンク/assetを確認する。
- site build、変更範囲のfocused確認とdiff。package変更がなければ全effect検証を再実行しない。
  担当者の表示確認とユーザーの好みの確認を区別し、公開前のレビュー待ちを自動で置かない。

## 範囲外

effect移植、ranking/タグ付け、parameter編集アプリ、feedback投稿/通知、Pages deploy。

## 結果・引継ぎ

未実施。変更箇所、実操作/表示、media読込、制約、25で公開する成果物とcommandを記入する。
