# タスク18：ユーザー文書の全面整理

状態：完了（2026-10-06、ユーザー文書再編・公開型確認・履歴保全）。前提：[16](16-validation-separation.md)、[17](17-catalog-contract.md)。
このタスクは文書作業。実装契約を新たに変更しない。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[API](API.md)、[検証実績](VALIDATION.md)、[再配置記録](REPOSITORY-MIGRATION.md)、15〜17の結果。
`src/index.ts`と公開型を実仕様の根拠にする。

## 作業と文書構成

1. root READMEをパッケージユーザー向けに全面書き直す。
   何が描けるか、現在のalpha導入方法/対応peer、最小の動く例、font、時間、effect指定、
   詳細referenceへのリンクを中心にする。開発段階や多数の比較commandを本文から移す。
   npm未公開なら一般公開済みのinstall commandにしない。カタログURLは25完了まで未公開と書く。
2. APIを現在のexportの短い入口へ再編する。現行の行数/見出し/項目を数えてから、
   Scene/Cut/parser、built-in effects、custom/inspection、native image、catalog、
   errors等の詳細を必要に応じて別referenceへ分割する。API.mdは現行より明確に短くする。
   目安150〜250行だが、数字のために契約を削らない。
3. 公開契約として必要な既定値/null/0/seed/整数frame/FontSpec/Style/error/制約を保持する。
   内部geometry、PRNG導出の実装説明、移植acceptance、過去の決定履歴は開発/履歴資料へ移す。
   外部から観測できる再現条件は実装詳細と一緒に捨てない。
4. 旧APIの全文を履歴資料として保全し、既存の段階別anchorへの参照を履歴または新referenceへ更新する。
   PLAN/VALIDATION/番号メモの過去の実績を現在仕様へ書き換えない。
5. 開発入口・コマンドはdocs/remotion/READMEと専用ガイドへ集める。文書mapと全export→説明の対応を残す。
   15で廃止した運用、17で廃止した検索、古いbranch/workspace/commandの現行案内を除く。

## 完了条件・確認

- ユーザーがREADMEから導入・最小Composition・利用referenceへ進める。
- API.mdの変更前後の長さ、分割先、削除/移動理由が結果にあり、全公開export/重要契約が説明される。
- READMEのコード例を現在の公開型で確認する。既存compile-only確認で対応できなければ
  一時的な型確認だけを行い、文書のための新しい恒久テストは足さない。
- 変更文書のlocal file links/anchors、旧API参照先、`git diff --check`を確認する。
  文書だけの変更で実装・render検証を実施したとは記録しない。

## 範囲外

新API、npm公開、Pages公開、全旧文書の翻訳、effect追加。後のAPI変更は担当タスクがreferenceを追記する。

## 結果・引継ぎ

2026-10-06、main（開始HEAD `b3f2ac5`）で実施。開始時はmainがorigin/mainより1commit先行し、
タスク17のsource/tests/docs/presentationを含む未コミット変更があった。16/17の実装と結果が
このcheckoutに存在することを確認し、既存変更を保持した。このタスクの追加変更はMarkdownのみ。
package実装/公開型/版/peer/lockfile/build/CI/fixturesを変更していない。

### 文書map・分割と判断

| 文書 | 内容・移動理由 |
| --- | --- |
| [root README](../../README.md) | 525→152行。local alpha/未公開npm、exact peers、Composition登録付き最小例、font/時間/effectから詳細へ進む。段階史と大量比較commandsを開発側へ移した |
| [API入口](API.md) | **911→180行**、Markdown見出し29→10。全props/重要既定/無効化/frame/font/style/seed/error/制約を短い入口へ統合 |
| [Scene](REFERENCE-SCENE.md) / [Text](REFERENCE-TEXT.md) | 整数配置/phase式/量子化、font/Style/Canvas、parser/強調/escape/返却例/上限を保持 |
| [Effects](REFERENCE-EFFECTS.md) | 全12factory/入力union/params bounds、effective/ignored、明示追加、mixed/item/clip、seedと局所再現条件 |
| [Custom](REFERENCE-CUSTOM.md) | 定義/schema/metadata、pure同期callback、全context/output、元宣言identity、inspection条件 |
| [Image](REFERENCE-IMAGE.md) / [Catalog](REFERENCE-CATALOG.md) / [Errors](REFERENCE-ERRORS.md) | native画像defaults/bounds/Chrome条件、17の最小catalog/search/媒体分離、code/path/TypeError/フォント修復 |
| [DEVELOPMENT](DEVELOPMENT.md) / [TESTING](TESTING.md) | root toolchain/setup/pack、固定font/OFL、preview/export commandsと検証の入口。16/17の既存selectors/証拠境界は維持 |
| [EXPORTS](EXPORTS.md) | 文書mapと**値23・型61、計84export**の個別説明/ref対応。src/index.tsのstar/明示exportを展開して照合 |
| [API-HISTORY](API-HISTORY.md) | 開始時API **911行の全文をbyte一致で保存**。内部geometry/PRNG式、比較adapter、acceptance表、過去の段階11契約を保持 |

旧API全文SHA256：`d5190c7930771c24c8f406391ba6a5cc6f7f02aa93b36709ebdc959e718787f1`。
内部PRNG導出やdrift/cacheの履歴へ移す際も、Cut宣言index/decor slot/item順序/明示seed、
部分paramsが他の生成値をずらさない条件、font/環境依存を利用referenceへ残した。

01〜14/PLAN/EXTENSION/VALIDATIONのAPIリンクと旧段階anchorは履歴へ、現行17/23/26/27と
caller例は現行referenceへ更新。過去の実測/未確認/制約を現在仕様へ書き換えていない。
削除したroot READMEのdevelopment/integration anchorsはDEVELOPMENT/TESTINGへ移した。
API-HISTORY内の当時の文章/自己anchor/相対pathはそのまま保存し、改稿しない。
用途filterや廃止review-loopは現行案内へ戻していない。公開catalog URLは25まで未提供。
詳細docsは現在tarball非同梱のrepository資料であることもREADMEへ明記した。

### 変更ファイル

- 全面再編：root README、API。新規：API-HISTORY、DEVELOPMENT、EXPORTS、上記REFERENCE7本。
- 状態/引継ぎ：AGENTS、本メモ、作業一覧、MAINTENANCE-PLAN。
- リンク移動：01〜14、17/23/26/27、PLAN/EXTENSION-PLAN/VALIDATION/REPOSITORY-MIGRATION、
  PORTING/RENDERING-ISSUES、examples/custom・review README。上記を合わせMarkdown42本。
- 開始前からあったタスク17のpackage/UI/tests変更とcatalog README/TESTING変更はそのまま保持。
  このタスクで恒久テスト、package script、render媒体、baselineを追加していない。

### 確認commandと結果

| command | 結果・証拠の範囲 |
| --- | --- |
| `./node_modules/.bin/tsc --project artifacts/remotion/stage18/tsconfig.json` | README2/API2/native画像1の計5個の実TSXを抽出し、root tsconfigを継承して現在のsrc/index.ts公開型でstrict確認、exit0。build/描画/実tarball検証ではない |
| `python3 /tmp/task18-doc-check.py` | 変更/新規Markdown42本のlocal file links/anchors、末尾空白、全84export対応、旧全文byte一致、廃止API段階anchorの移動を確認、local links782件（anchor40件）、エラー0 |
| `git diff --check` | 既存タスク17差分を含むtracked diffの空白エラー0。未追跡文書の末尾空白は上のcheckerで検査 |

一時TSX/configはignored `artifacts/remotion/stage18/`、export一覧/before/doc-check JSONも同所。
生成/確認scriptsと開始時文書snapshotは`/tmp/`のみで、恒久テストを追加していない。
実装check、Node契約、legacy/spike、font取得/Chrome/Player/Studio/render、外部consumer、
目視と人間のレビューは**今回は実行していない**。型成功を描画成功とは扱わない。

### 制約と次の入口

1080p文字端差、swangle文字逆seek差、画像有効時性能は[技術課題](https://github.com/paithiov909/remotion-jizura/issues/11)のまま。
別OS/GPU/font/browser認定、npm/Pages公開、詳細docsのtarball配布は行っていない。
次は[19](19-effect-triage-workflow.md)の分類手順/対象manifest、または前提17を満たす
[23](https://github.com/paithiov909/remotion-jizura/issues/6)の独立site基盤。26は22/割当batch等が別途必要で、全export/referenceを
更新する担当作業として引き継ぐ。サイト媒体/掲載/公開は23/27/25の担当。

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
以上は17完了時（18着手前）の入口記録。17の代表5件確認を全17描画/公開siteの検証とは扱わない。
