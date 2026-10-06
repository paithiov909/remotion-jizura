# タスク26：選定済みeffectの小batch移植（batchごとに反復）

状態：未着手。前提：16、17、22の結果と、22で作った具体的なbatchメモ。
必要なcore拡張がある場合はその完了も確認する。サイト23/25や人間の確認は前提にしない。
次：27へ掲載依頼。担当batchIDと対象keyを必ず指定する。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[16](16-validation-separation.md)、[17](17-catalog-contract.md)、[22](22-triage-synthesis.md)の結果、
指定batch/対象21の資料、最新のPORTING/API、原型とhelper、必要なcore拡張メモ。

## 1スレッドの範囲

具体化した3〜6件程度（複雑なら1件）の表現だけを実装・検証する。
必要共通拡張が未完了なら、その前提を解決するタスクへ戻す。担当外の能力を先行実装しない。

1. 狙う表現、旧source、意図した適応、parameter/seed/frame/alphaの責務を確認する。
   A/Bは現在の公開/内部callbackへ、Cは指定batchで確定したRemotion側の拡張機構や標準機能へ接続する。
   Cではcustom effects/custom presentations等の実装先と利用方法を守り、文字/decor用factoryへ一律に取り込まない。
2. 指定batchで確定した公開境界に合わせてfactory/型/入力検証/export、最小の利用情報、referenceを更新する。
   自動候補の変更は具体的なbatchメモが指定した場合だけ行い、既存の順序/seed契約を保つ。
3. 通常checkには利用可能性と共通契約だけを追加する。
   固有式/geometry/params端点/実font/PNG/旧source比較は16で分離した対象指定の個別検証へ追加する。
4. 個別検証で原型の特徴、描画成立、seek/再生成、alpha/clear、必要paramsを確認する。
   比較条件と意図した差を記録し、旧完全pixel/seed/planner互換を無条件に要求しない。
   不明な差は記録し、成立しない表現を完了としない。
5. 公開追加をtarballの型/import/必要なfocused描画で確認する。担当者自身が代表PNGや
   動画frame列を見て、技術結果・目視範囲・制約を残す。人間へレビュー依頼を送らない。
6. 技術完了と判断したらbatch結果と実装状態を更新し、27への掲載引継ぎを残して終了する。
   siteの説明/動画生成/デザイン、自然言語タグ、ユーザー承認は担当しない。

## 掲載引継ぎの必須情報

- batchID、effect group/ID/公開import、source revision、package metadataとreferenceの位置。
- 表現の説明、scalar固定入力/seed/時間/font/寸法、demoコード、単独/組み合わせの意図。
- 個別検証commandと結果path、意図した適応、環境要件/制約/未確認条件。
- 技術状態＝完了、サイト掲載＝未着手。既存の検証画像/動画は参考資料で、公開assetとして自動採用しない。

## 完了条件・確認

- 対象の実装/型/入力検証/軽い利用可能性と個別検証が完了し、公開referenceが一致する。
- `npm run check`、`npm run check:consumer`（描画0枚）、対象指定の個別検証、local links/diff。
  build/core経路変更ならlegacy/spikeと固定少数の共通renderer確認。全effect検証を一括で走らせない。
- 実行commands、runtime/目視証拠、制約、27の掲載依頼があり、ユーザー未確認で待機していない。

## 結果・引継ぎ

指定batchメモへ日付/実装一覧/契約/変更ファイル/実行結果/意図した差/制約/27依頼を記入する。
この共通メモを各batchの結果で上書きしない。

## タスク16からの確定入口（2026-10-05）

[TESTING](TESTING.md)と[PORTING](PORTING.md)を使う。通常checkは明示11ファイル、
全公開factoryの軽い宣言/params/catalog接続、共通契約だけ。個別Nodeは
`npm run test:effect -- --effect=ID`、描画は`npm run validate:effect -- --case=ID`、
公開境界は`npm run check:consumer`。全件は明示opt-in、旧式/全preview比較を通常へ戻さない。
[技術・掲載引継ぎtemplate](PORT-REVIEW-TEMPLATE.md)で技術完了と27掲載を分ける。
本タスクの実装状態は未着手のまま。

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
