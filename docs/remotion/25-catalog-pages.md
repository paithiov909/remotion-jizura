# タスク25：GitHub Pages公開と更新経路

状態：未着手。前提：[23](23-static-catalog.md)、[24](24-catalog-ux.md)。
このメモを指定する実行依頼はカタログ公開のタスク。今回の計画作成ではdeployしない。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、23/24の結果とmedia権利情報、
[private repositoryとPagesの公式条件](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。
現在のGitHub repository/Pages設定・契約プラン・既存workflowをread-onlyで確認する。

## 作業

1. private source repositoryを保った公開経路を確定する。契約上privateからPagesを使えるなら
   同repositoryからdeploy。使えなければ、site成果物だけの公開repository案を作り、公開先を具体化する。
   source repositoryをpublicに変更して解決しない。利用可否/権限が不足する場合は必要な情報を明示する。
2. 公開するHTML/JS/media/font/demoコードとLICENSE/OFL/THIRD_PARTY_NOTICESの対応を点検する。
   私有の検証report、source dump、環境情報や不要なlegacy bundleを公開assetへ混ぜない。
   demo歌詞/画像は公開可能なものを使い、不明な場合は自作の短文/図形へ置き換える。
3. site専用build/deploy workflowとasset生成・更新手順を作る。
   通常package CIで全mediaをrenderせず、必要対象の再生成とsite更新を分離する。
   大きな生成物をsourceにcommitせず、Actions artifact等でPagesへ渡す。
4. 配信URL/base path、workflow permissions、公開triggerを確定する。
   1回目の公開成果物をローカルで具体的に確認してからdeployする。
   明示された公開タスクの範囲で進め、私有sourceの公開やnpm/releaseは行わない。
5. 実URLで一覧、詳細直接アクセス/reload、検索、動画/poster、コード/外部リンクを確認する。
   18のユーザー文書と作業入口へ公開URL・更新方法を追記する。

## 完了条件・確認

- ブラウザからアクセスできるGitHub Pages URLと、実際のdeploy結果がある。
- source repositoryのprivate状態を維持し、公開物がsite/デモに限られる。
- 生成→build→deploy→実URL確認のcommands/実行ID/対象revision、更新/rollback手順がある。
- site build/static確認/公開HTTP・実browser確認、workflow検査、local links/diff。
  package/buildへの影響があれば規定のroot/legacy/spike checks。
- GitHub権限/契約で公開できない場合は公開未完了とし、準備済み成果物と必要な次操作を報告する。
  他サービスへのdeployやrepository公開化を独断で行わない。

## 結果・引継ぎ

未実施。公開先/契約確認、公開asset/notice、workflow、実URL/確認結果、更新・rollbackと27の入口を記入する。
