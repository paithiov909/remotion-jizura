# タスク27：移植済みeffectのサイト掲載（batchごとに反復）

状態：未着手。前提：[23](23-static-catalog.md)と対応する[26](26-effect-port-batch.md)の引継ぎ。
公開更新には25の公開経路が必要。公開前でもsite sourceへの掲載作業はできる。
担当batchIDと掲載対象を必ず指定する。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
23/25の結果・掲載manifest・media生成手順、26の指定batch結果/掲載依頼、最新reference。

## 作業

1. 実装と公開importを確認し、固定demo/seed/時間/fontを掲載manifestへ登録する。
   現行metadataから実装情報を取り、動作/params/制約を短く説明する。用途タグは付けない。
2. 対象だけのmovie/posterを生成する。単独例で表現できない場合は組み合わせと必要な補助effectを明記する。
   原型比較や全個別検証をサイト掲載のために再実行しない。
3. 一覧/詳細/コード/共有URLを追加し、必要assetとnoticeを含める。
   旧ignored検証artifactをそのまま公開コピーせず、公開用入力・asset・権利を確認する。
4. 静的site buildと掲載対象の実表示、再生、名前/ID検索、リンクを確認する。
   公開済みなら25の通常更新経路で更新し、実URLを確認する。未公開なら掲載済み・公開待ちと記録する。
5. batchの掲載statusと引継ぎを更新する。人間の任意確認は、その後の別作業とする。

## 完了条件・確認

- 指定effectが一覧/詳細にあり、動きと利用コードがブラウザで確認できる。
- site manifest/metadata/referenceの整合とasset/URL、site build、focused表示、links/diff。
- 描画やAPIの問題を見つけたら具体的な対象/入力/frameで個別修正タスクへ渡す。
  本タスクで無関係なcore/effectを修正したり、26の技術完了を人間の承認待ちに戻したりしない。
- package変更なしなら通常package check/全effect検証を再実行する必要はない。

## 結果・引継ぎ

batch別の掲載記録へ追加key、asset/input/source revision、command/確認、公開URLまたは公開待ち、
発見した個別課題を記入する。人間の感想待ちを完了条件にしない。

## タスク17からの確定入口（2026-10-05）

[17の結果](17-catalog-contract.md#結果引継ぎ)と
[現行catalog reference](REFERENCE-CATALOG.md)を使う。
package `CatalogEntry`は実装情報のみ、検索queryはtext/id/name/group/origin。
用途field/queryとpackage visualは廃止し、conditionsは実行要件の説明へ限定した。
caller factory.metadata.tagsは定義APIに残るがcatalogへ転写しない。
ローカル17件の描画先は[例側presentation](../../examples/catalog/presentation.ts)のgroup/id keyにある。

26はpackage利用情報・公開reference・技術結果を更新して、固定demo/code/入力と組み合わせを27へ渡す。
23/27がsource revision、入力/seed/font/サイズ/fps/frame、movie/poster/URL、code/noticeを
site側で管理する。17はsite manifest/build/media生成/公開を実装していない。
本タスクの状態は未着手のまま。17の代表5件確認を全17描画/公開siteの検証とは扱わない。
