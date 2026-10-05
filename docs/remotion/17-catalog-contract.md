# タスク17：カタログの用途タグと公開契約の整理

状態：未着手。前提：[15](15-review-retirement.md)、[16](16-validation-separation.md)。次：18、23、26。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[APIのcatalog契約](API.md)、[11](11-effect-catalog.md)、[13](13-first-effect-batch.md)。
`src/catalog-types.ts`、`src/catalog.ts`、`examples/catalog/`、関連test/consumerと全検索callersを確認する。

## 作業

1. 検索用の自然言語タグ・用途/雰囲気/動きの分類を廃止する。
   現行の`tags/moods/movements/uses/suitability`、queryの`tags/uses`、用途button、必須検査を対象とする。
   自由な動作説明文は残す。`conditions`は実行要件の事実へ整理し、用途分類の代替タグにしない。
2. ID/名前/text/group/origin等の最小検索と、params意味/default/bounds、
   実装元、backend、制約、autoSelect、sourceを整理する。実装から得られる値を優先する。
   packageの利用情報とsite固有のthumbnail/movie/route掲載情報を分離する。
3. `getEffectCatalog/searchEffects`と公開型の変更、旧fieldの扱いをalphaの契約変更として明記する。
   過去の契約を保存し、callers・compile-only型・consumer・一覧を同期する。
4. 15で残した描画例を用い、17件が使える状態を維持する。用途検索の削除で
   catalog自体やnative/caller/standardの実行境界を失わない。
5. 26の実装者が更新する最小のpackage利用情報と、27が更新するsite掲載情報を確定する。
   自然言語タグ作成やサイトデザインを移植完了の条件にしない。

## 完了条件・確認

- 用途・雰囲気タグの記入/検索がsource、公開型、UI、必須検査に残らない。
- factory.metadataのcaller用`tags`は独自effect定義契約であり、catalog用途フィルターと区別する。
  それだけを理由に09の定義APIまで削除しない。追加変更が必要なら具体的な依存と理由を記録する。
- 軽い利用可能性/metadata整合と最小検索の契約が通り、代表的な一覧/詳細が実表示できる。
- `npm run check`、`npm run check:consumer`（描画0枚の公開tarball確認）、変更したcatalogのfocused browser確認、local links/diff。
  build経路変更ならlegacy/spike checks。旧全previewの画素比較は通常checkに戻さない。

## 範囲外

ランキング/embedding/新しいタグ付け、site公開、effect追加、自動候補順変更。18の全面文書再編は行わない。

## 結果・引継ぎ

未実施。fieldの廃止/保持/移動、公開契約、変更/確認結果、18/23/26へ渡すschemaを記入する。

## タスク16からの確定入口（2026-10-05）

[TESTING](TESTING.md)と[PORTING](PORTING.md)を使う。通常checkは明示11ファイル、
全公開factoryの軽い宣言/params/catalog接続、共通契約だけ。個別Nodeは
`npm run test:effect -- --effect=ID`、描画は`npm run validate:effect -- --case=ID`、
公開境界は`npm run check:consumer`。全件は明示opt-in、旧式/全preview比較を通常へ戻さない。
[技術・掲載引継ぎtemplate](PORT-REVIEW-TEMPLATE.md)で技術完了と27掲載を分ける。
本タスクの実装状態は未着手のまま。
