# タスク17：カタログの用途タグと公開契約の整理

状態：完了（2026-10-05、公開alpha契約・最小検索・描画情報分離・focused技術確認）。前提：[15](15-review-retirement.md)、[16](16-validation-separation.md)。次：18、23、26。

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

2026-10-05、main、開始HEAD `b3f2ac5`、開始時の作業ツリーはクリーン。
15/16の完了結果、公開source/例/全search callers/compile-only型/consumerを確認して実施した。

### fieldと公開契約の決定

| 対象 | 決定・理由 |
| --- | --- |
| entry tags/moods/movements/uses/suitability | 廃止。自由な動作descriptionは保持。用途分類の代替fieldは作らない |
| query tags/uses/conditions | 廃止。現行はtext/id/name/group/originだけ。旧fieldを含む未知キーはTypeErrorで拒否し、古いfilterを黙って無効にしない |
| conditions | font-ready Canvas/Cut、caller factory import、CanvasImageまたはHtmlInCanvas、後者のChrome/flag、標準blurのWebGL2/import等の実行要件。640×360/短文/明示seedを必須要件とする旧記載は除いた |
| identity/kind/origin/status/autoSelect/backend/layer | 保持し、backendを全件必須にした。package13件/順序、自動候補7件、caller/native/standardの実行境界を維持 |
| parameters/provenance | 意味/unit/effective/ignored/seededまたはfixed/default/bounds等とsource/evidenceを保持。batch/native/caller/standardは実schemaから作る。初期shared boundsの手書き情報は既存検証に接続したまま |
| package visual | 削除。route/candidate/frame/composition/videoは例側の`presentation.ts`へ移し、group/idで利用情報と接続。package schemaは例・asset・site routeに依存しない |
| custom factory.metadata.tags | 09の独自定義契約として保持し、catalog検索へ転写しない。定義/inspection APIを削除する依存はない |

[現行catalog reference](REFERENCE-CATALOG.md)が現行alpha契約。
版は開発中の0.1.0-alpha.0のまま。段階11の契約/過去の用途queryと実測は履歴として保存した。
idはNFKC/case-insensitive完全一致、nameはID/nameのsubstring、textは説明・実行事実への
空白token AND substring、group/originはenum完全一致。全filter AND、source順を維持し、rankingなし。

### 26の利用情報と23/27の掲載情報

- **package / 26**：group/id/name/description/kind/origin/status/autoSelect/backend、必要なlayer、
  conditions/constraints、parameters、provenance.sources/evidence。公開factory/type/importと
  referenceを更新し、技術結果/固定demo/code/入力/組み合わせと未確認条件を27へ渡す。
  用途タグとサイトの完成は移植完了条件にしない。
- **site / 23・27**：group/idをkeyにsource revision、入力/seed/font hash、サイズ/fps/代表frame、
  単独/組み合わせ、poster/movie/URL、code/説明/notice/権利を管理する。
  現在の`CatalogExample`/`CatalogVisual`はローカル例の型であり、公開型ではない。
  [presentation](../../examples/catalog/presentation.ts)で17描画先を保持したが、
  静的site manifest/build/公開asset生成の実装は23へ残す。検証artifactを公開媒体へ自動採用しない。
- **18**：現行API追補と更新済みroot/catalog READMEを根拠に全面文書整理へ進める。
  17では用途検索/契約の案内だけを同期し、全README/APIの再編は行っていない。

### 変更ファイル

- package：`src/catalog-types.ts`、`src/catalog.ts`。公開export名とeffect実装は変更しない。
- ローカル例：`examples/catalog/entries.tsx`、新`presentation.ts`、`CatalogPlayer.tsx`。
  用途buttonを撤去し、名前/ID/説明とgroup/originの検索、ID/backend/autoSelect/要件/params/source表示へ変更。
- 検証：`tests/catalog.test.mjs`、`catalog-validation.mjs`、`catalog-types.tsx`、
  `consumer-validation.mjs`、`catalog-entry.jsx`、`catalog-browser.mjs`。
  利用情報gateと例のpresentation gateを分離し、旧field拒否を外部型/JSでも確認する。
- 文書：AGENTS、root/catalog README、API、11の履歴注記、TESTING、本メモ、作業一覧、
  MAINTENANCE/EXTENSION-PLAN、18/23/26/27の確定入口。
  package scripts/CI/toolchain/build経路/legacy source/fixtureは変更しない。

### 確定commandと実行結果

catalog-focused入口を追加：`node tests/catalog-browser.mjs --case=group/id[,group/id]`。
無指定/`--list`はusage、`--all`は保全した全17preview suite（通常CI外）。focusedでも全17件の
metadata/presentation gateとorigin/group/text検索を確認し、描画/対応動画だけを指定対象へ限定する。

| 実行command | 結果・証拠 |
| --- | --- |
| `npm run typecheck` | 最後のUIのID表示追加を含むstrict TS再確認成功 |
| `npm run check` | strict TS/ESM/d.ts build、通常51/51 Node契約成功、skip0。font/geometryはmock/stubで実描画の証拠ではない。初回sandboxのspawnSync tsc EPERM後、同commandを許可された通常環境で成功。Node runner0.32秒 |
| `npm run check:consumer` | 実tarball77file/170import、外部install（symlinkなし）、公開型/JS/旧query拒否/visual等の廃止/deep import拒否。描画0枚、2.33秒。既存ignored `artifacts/remotion/stage16/consumer/consumer-result.json` / packと外部 `/tmp/jizura-stage16-consumer-1MTLcS/`へ記録 |
| `node tests/catalog-browser.mjs --case=layout/center,hold/example.glyphWave,image/io.jizura.sliceGlitch,image/dev.remotion.effects.blur,layout/mixed` | 実Chrome/Player。全17metadata/presentation・origin4query（12/3/1/1件）・group/textfilter、指定5件の選択/代表frame/非blank/詳細ID/backend/params/source/リンク/再選択を確認。fresh元component対5PNG raw差0、対応4動画HTTP200/MIME/提供byte一致。console pageerror0 |
| `npm exec -- vite build --config examples/player/vite.config.mjs --outDir ../../artifacts/remotion/stage17/player` | catalogを含むPlayer production build成功、ignored出力。既存use-client/chunk-size/outDir警告あり。公開siteが完成した意味ではない |
| `python3 /tmp/task17-doc-check.py` / `git diff --check` | 変更Markdown14本のlocal links270件（anchor23）エラー0、変更mjs4本の構文成功。JSXはfocused Vite bundleで確認。diff空白エラー0 |

初回focused browserでは移動した標準blurのkeyを誤記して初期化が失敗した。
実descriptorの`dev.remotion.effects.blur`へ合わせて修正し、再実行成功。
初期化前pageerrorを明示検出する診断も追加した。未知query/旧fieldのnegative gateは通常テストに保持する。

実環境：Linux、Node26.10.0、React19.3.0、Remotion/effects4.0.532、Chrome154、
640×360/24fps、DPR2、native用software WebGL2 swangle、固定Noto Sans JP700。
font SHA256 `c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`。
5件はすべてframe24。ignored `artifacts/remotion/stage17/catalog/catalog-result.json`に
environment/17metadata/query/選択links/5preview/4videoを保存し、PNGとUI screenshotを同directoryへ採取。
担当agentはcenter/標準blur/mixedの一覧・詳細UI screenshotを目視し、17件一覧、検索、
要件/動作説明、本文と朝の強調、blurと混在glyphの実表示を確認した。人間の採用確認ではない。

### 未確認・次の入口

全17preview画素比較/全effect/source端点比較/Remotion export/新動画render/Studio操作/
consumer描画は再実行していない。今回の実描画は選択5件のPlayerで、既存動画は提供byteのみを確認した。
大量の個別描画は通常checkへ戻さない。build経路/legacyは変更していないためlegacy/spikeは再実行しない。
1080p文字端差、swangle文字再現性、画像有効時性能は[独立課題](https://github.com/paithiov909/remotion-jizura/issues/11)のまま。
18の全面文書整理、effect追加、site設計/manifest/build、Pages/npm公開は未実施。
commit/pushは行っていない。

次は[18](18-user-documentation.md)。[23](https://github.com/paithiov909/remotion-jizura/issues/6)も17の結果から独立開始できる。
26は16/17に加え22の選定・batch指定・必要core拡張が前提、27は23と対応26の引継ぎから開始する。

## タスク16からの確定入口（2026-10-05）

[TESTING](TESTING.md)と[PORTING](PORTING.md)を使う。通常checkは明示11ファイル、
全公開factoryの軽い宣言/params/catalog接続、共通契約だけ。個別Nodeは
`npm run test:effect -- --effect=ID`、描画は`npm run validate:effect -- --case=ID`、
公開境界は`npm run check:consumer`。全件は明示opt-in、旧式/全preview比較を通常へ戻さない。
[技術・掲載引継ぎtemplate](PORT-REVIEW-TEMPLATE.md)で技術完了と27掲載を分ける。
以上はタスク16完了時の入口記録。17の現在の結果は上記を参照。
