# タスク23：独立した静的カタログの基盤

状態：未着手。前提：[17](17-catalog-contract.md)。21/22や次の移植を待たない。
次：24/25、27の掲載作業。

## 開始時に読むもの

[共通計画](MAINTENANCE-PLAN.md)、[AGENTS](../../AGENTS.md)、[README](../../README.md)、
[作業一覧](README.md)、[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、
[カタログ例](../../examples/catalog/README.md)、15〜17の結果。
`examples/catalog/`、PlayerのVite設定、media handler、17で確定したpackage metadata、既存例を調べる。

## 作業

1. パッケージの`dist/`と分離したsite source/entry/buildを設ける。
   root toolchain/lockfileを使い、出力はignored `artifacts/remotion/catalog-site/`等へ置く。
   Sites等の別ホスティングへ変更せず、GitHub Pagesの静的配布を想定する。
2. 一覧、名前/ID検索、group/origin等の事実による絞り込み、各effect詳細、安定した共有URLを作る。
   初回は既存17件を対象に、package12 text/decor＋native1、caller3、標準blur1を区別する。
   未移植候補は利用可能なeffectとして掲載しない。用途タグ・レビュー編集機能は作らない。
3. 動画/ポスターと固定demoコードを掲載する方式にする。一般ブラウザの閲覧に
   Remotion実行、ローカルserve、HTML-in-Canvas flag、生成済みの私有artifactを要求しない。
   native/標準画像effectの**利用側**に必要な環境は、そのeffectの説明で示す。
4. site掲載manifestを作り、effect key、source revision、入力/seed/font、解像度/fps/代表frame、
   単独か組み合わせか、poster/movie、説明、コード、制約と権利情報を記録する。
   package metadataにサイト専用URLや過去のstage pathを埋め込まない。
5. demo/media生成を技術検証から独立したcommandにする。新しいclean checkoutで
   必要assetを用意→対象demo生成→site buildまで辿れ、過去のstage検証reportを必須にしない。
   既存case/例は再利用できるが、全個別検証を動画生成の条件にしない。
6. Pagesのsubpathを想定したbase/relative URLを扱う。development middleware、
   localhost、絶対`/catalog-media`、workspaceパスに公開bundleを依存させない。
7. 27がeffectを追加する場所/手順、asset再生成の対象指定、missing media検査を文書化する。
   既存17件の古い例へのリンクは新詳細ページへ置き換え、組み合わせ例はその旨を表示する。

## 完了条件・確認

- 静的成果物だけをHTTPで配信して一覧/詳細/検索/動画が動く。ローカルHTTPは開発確認にのみ使う。
- 17件の掲載key/asset/コード/分類が揃い、深いURLを直接開いてreloadできる。
- Chromeに加え、利用可能な別browser engineで動画/画像中心の閲覧を確認する。
  実施できないbrowserは未確認と記録する。最新API採用より標準HTML/videoを優先する。
- fresh asset準備とsite build、subpath配信、missing asset/リンク、packageへの混入なしを確認する。
- build経路変更として`npm run check`、`npm run check:legacy`、spike build/test、
  site-focused確認、local links/diff。大量renderはconcurrency1で順次実行する。

## 範囲外

Pagesへの実deploy、source repository公開、デザインの最終承認、全effect追加、
利用者の編集/保存/レビュー依頼機能。24で見た目・操作を改善し、25で公開する。

## 結果・引継ぎ

未実施。site/media source、manifest、確定commands、17件の掲載/実表示、asset権利と再生成条件、24/25/27の入口を記入する。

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
