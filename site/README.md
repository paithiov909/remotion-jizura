# パッケージサイト

パッケージ紹介と17件の固定モーションデモを、日本語・英語で提供する静的サイト。
文字/decor/独自定義15件は、詳細ページで再生を押したあとにPlayerとfontを読み込む。
HtmlInCanvasを使う画像2件は生成済みMP4を配信し、閲覧者のブラウザでは実行しない。
紹介・カテゴリ・検索結果は静止画のみ。初期言語は日本語。
公開URLはまだなく、Pagesのdeployは別途行う。

## clean checkoutから生成

repository rootで実行する。Node/npmは依存が対応するものを使用し、プロジェクトではpinしない。
Chrome、ffmpeg/ffprobeとRemotionが必要とするruntime libraryを用意する。
Chromeの場所を変えるときは`JIZURA_BROWSER`を設定する。

```sh
npm ci
npm run site:check
npm run site:media -- --all
npm run site:build
npm run site:test
```

初回は固定revision/hashのNoto Sans JPとOFLを取得する。既存の検証reportは不要。
生成・cacheは`.cache/catalog-site/`、静的成果物は`artifacts/remotion/catalog-site/`。
動画・ポスター・font・生成したHTML/TSX/manifestはignoredで、Gitにもtarballにも含めない。
Noto Sans JPは生成物の`media/OFL.txt`とともに配信する。

```sh
# 対象のポスターと、video方式の場合だけ動画を生成する。
npm run site:media -- --key=enter/pop,image/io.jizura.sliceGlitch
# 入力・実装・font・encodingが一致する媒体は再利用する。
npm run site:build -- --base=/
npm run site:test
# Pagesのrepository subpathを既定値とする。
npm run site:build -- --base=/remotion-jizura/
npm run site:dev -- --base=/
```

`site:dev`も先に媒体生成が必要。`site:build`は欠落・古い入力・hash不一致の媒体を拒否する。
エラーで示されたkeyを再生成する。共有描画source/lockfileの変更は全デモを無効化する。
生成は常にconcurrency1で順次実行する。16GB hostではChrome/render/build確認を重ねない。
生成を通常package check/CIの前提にはしない。

## デモを追加・更新

1. `manifest.mjs`へ安定した`group/id`、日英の名前・説明、固定入力/params、代表frame、
   `player`または`video`、例の種別と権利情報を記入する。現在は全件単独。
2. package metadataはbuild時の`getEffectCatalog()`から取得する。
   caller/標準Remotionの追加は`metadata.ts`で実装元と条件を記入する。
   サイトのURL・翻訳・mediaをpackage metadataへ混ぜない。
3. `source.mjs`で実行デモと表示コードを同時に生成する。
   独自定義は現在の`examples/custom/effects.tsx`のfactoryを使い、Sceneは新設した固定入力で作る。
   表示コードには必要なcaller定義も含まれ、そのままComposition/Playerへ渡せる。
4. `notesEn`、`parameterDescriptionsEn`と必要な日英UIを更新する。
   新しいkeyは媒体selector、静的URL、生成モジュールへ自動で反映される。
   掲載集合を変更した場合は`tools.mjs`/`test.mjs`の件数・分類の明示契約も更新する。
5. `site:check`→対象`site:media`→`site:build`→`site:test`を実行する。

原則として一つのeffectだけを有効にし、補助layoutは固定する。
組み合わせを追加するときはmanifestの例種別と画面表示を同時に拡張し、単独例として表示しない。
将来のRemotion拡張でも、普通のブラウザで実行できるものはPlayer、HtmlInCanvas等の特殊環境が
必要なものはvideoを選ぶ。大きな媒体をsource repositoryへ追加する運用にはしない。

## 出力と確認

`ja/`と`en/`、各カテゴリと`catalog/<group>/<id>/`に個別のHTMLを生成する。
JavaScriptが無効でも紹介・説明・コード・リンクはHTMLで読める。検索とPlayerはJavaScriptが必要。
`.nojekyll`、media、bundleを含む出力directoryだけをHTTP配信でき、Viteのmiddlewareは不要。

`build.json`はsource revision/fingerprint、掲載データ、生成入力・font hash・媒体hashを持つ。
source revisionはbuild時のHEADで、描画sourceの未commit変更もsource fingerprintに含む。
媒体ごとのrevisionは生成時のHEADであり、fingerprintを実装一致の検査に使う。
コード・公開リンク・font URLは指定baseを使う。`localhost`や`/catalog-media`には依存しない。

`site:check`は型・17件の翻訳/parameter/code/source対応を検査する軽い入口。
`site:test`は直近buildに対し、全HTML/リンク、15Player、2動画、deferred通信、検索/言語、
失敗/再試行、スマートフォン幅、キーボードをChromeで確認する。
結果とスクリーンショットはignored `artifacts/remotion/catalog-site-tests/`。
媒体/fontの取得失敗はポスターを残して再試行できる。デモmoduleの取得失敗はページ再読み込みで回復する。
別engineの検査は自動化していないため、Firefox/WebKitは別途確認して実施範囲をPRへ記録する。
この確認はサイトの閲覧・配信の証拠であり、legacyとのpixel一致や全環境の描画保証ではない。

公開時には、媒体生成から静的出力のPages artifact配布へ接続する。
repositoryのpublic化、Pages設定/deploy、npm公開はこのbuild commandでは行わない。
