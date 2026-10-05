# タスク15：レビュー運用・UIの廃止

状態：未着手。前提：段階14の結果と[新方針](MAINTENANCE-PLAN.md)。
次：16。公開API追加や新effectは扱わない。

## 開始時に読むもの

[AGENTS](../../AGENTS.md)、[ユーザーREADME](../../README.md)、[作業一覧](README.md)、
[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、[14の結果](14-review-loop.md)、
[08](08-review-workbench.md)、[カタログ例](../../examples/catalog/README.md)。
`src/index.ts`、`examples/player/main.tsx`、`examples/StudioRoot.tsx`、
`examples/review-loop/`、`examples/review/`、`tests/loop-*`とimport元を調べる。

## 作業範囲

1. 14の保存/転記/局所編集/before-after/レビュー依頼に関するUI、route、Composition、
   専用検証の廃止表を作り、使われている描画・font処理・再現ケースを分ける。
   レビューループは元から公開exportでないため、公開API削除を前提にしない。
2. 08の人間向けレビュー操作・保存/復元UIも廃止する。catalog/技術検証が使う
   `ReviewWorkbench`/固定入力は、操作機能を持たない描画例として必要な範囲だけ残すか移す。
   `ReviewPlayer`の削除と描画componentの保全を区別する。custom/image/batch例は必要な用途を確認する。
3. 14の1080p文字端差・画像有効時の性能について、再現に必要なscalar入力、font hash、
   frame、環境、対応sourceと取得経路を開発資料へ保存する。大きな生成物はignoredへ残す。
   例を削除する場合は再現用の最小componentを開発検証側に保全する。問題の修正は行わない。
4. 人間へレビューを依頼する手順と現行案内を撤去する。過去の08〜14結果には履歴であることと
   後継資料を添え、技術証拠・未確認statusを改変しない。削除した例への案内を更新する。
5. `onInspect`/`resolveScene`、caller effect、Remotion接続、package自身のfont待機等は保持する。
   review専用font preloadは、必要な技術再現部分を残したうえで廃止する。

## 完了条件・確認

- Player/Studioにレビュー依頼・編集往復専用の入口が残らない。公開exportsの不要な変更がない。
- 現在のカタログの全17entryに描画先があり、残す通常例を実ブラウザでfocused確認できる。
- 調査した依存と、廃止/保全/移動の一覧、未解決技術課題の再現入口が文書にある。
- `npm run check`、変更した例/routeのfocused実ブラウザ確認、ローカルリンクと`git diff --check`。
  build経路変更があれば`npm run check:legacy`とspike checksも行う。14の全検証を再実行する必要はない。

## 範囲外

core機能の削除、inspection廃止、新レビューUI、サイト化、1080pの修正、ユーザーレビュー依頼。
通常/個別検証の配置とコマンドは16で決める。不要になったUI専用検証の撤去は15で行える。

## 結果・引継ぎ

未実施。日付、廃止/保全一覧、変更ファイル、実行commandと結果、実表示、未解決事項、16の入口を記入する。
