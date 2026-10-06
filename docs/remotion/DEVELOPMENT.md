# 開発ガイド

[作業入口・担当タスク](README.md)、[ユーザーREADME](../../README.md)、
[現行API](API.md)。commandsはすべて`main`のrepository rootから実行する。
担当stageと必要な修正だけを実施し、source/fixtures/過去の証拠を保持する。

## Setupと出力

Node26.10.0/npm11.19.1、React/React DOM19.3.0、Remotion関連4.0.532、root lockfileを使う。
旧アプリの[toolchain記録](../../legacy/jizura/docs/v1x/BUILD.md)も参照する。

```sh
npm ci
npm run typecheck
npm run build
npm run check
npm run check:consumer
```

| command | 範囲 |
| --- | --- |
| typecheck | source/examples/compile-only型のstrict TS/TSX |
| build | root distへESM JavaScript/d.ts。React/Remotionはexternal |
| check / test | 共通契約・全factoryの軽い利用可能性。font/geometryはmock/stub |
| check:consumer | 外部実tarballのimport/types/exports/全emitted import境界、描画0枚 |
| check:legacy | 保全した旧アプリの型/契約/build。実Adobeではない |
| spike:build / spike:test | 保全したspikeのbuild/VM/muxer/AE mock。実Adobeではない |

通常11ファイルと対象指定の個別式/描画/consumerの選択は[TESTING](TESTING.md)。
`*:remotion`は互換aliasであり、新しい手順はrootの短いcommand名を使う。
旧アプリは`legacy/jizura/`にありroot依存を共有する。npm workspaceでも別install先でもない。

root `dist/`はpackage buildだけ。font、HTML/bundle、PNG/movie、reports/cache、ZIP/tarballは
ignored `artifacts/remotion/`（旧アプリ生成物はlegacy dist）へ置く。
実行コード/公開型はretained legacyやexamples/testsをimportしない。
構造変更の証拠は[REPOSITORY-MIGRATION](REPOSITORY-MIGRATION.md)。

## Local tarball

公開npm install commandはまだ提供しない。ローカルalphaを作る場合：

```sh
npm ci
mkdir -p artifacts/remotion/package
npm pack --pack-destination artifacts/remotion/package
```

`prepack`がbuildする。pack内容はdist/README/LICENSE/manifestで、詳細docsや例は含まない。
別アプリへこのtgzとexact peersをinstallする手順は[ユーザーREADME](../../README.md)。
`npm pack --dry-run`は内容確認用。packはnpm公開/releaseではない。
GitHub sourceはprivateで、公開URL/Pagesは25、npm公開は別判断。通常開発でdeploy/publishしない。

## 比較フォントとpreview

固定比較fontはNoto Sans JP可変TTF、weight700/normal（StaticOverrideは400）。
ファイルとOFLは次の固定revisionから取得する：

```sh
mkdir -p artifacts/remotion/stage04/assets
curl -fL 'https://raw.githubusercontent.com/google/fonts/295d98a7a0c17c68f1341eaeea354e7960ea70d3/ofl/notosansjp/NotoSansJP%5Bwght%5D.ttf' -o artifacts/remotion/stage04/assets/NotoSansJP.ttf
curl -fL 'https://raw.githubusercontent.com/google/fonts/295d98a7a0c17c68f1341eaeea354e7960ea70d3/ofl/notosansjp/OFL.txt' -o artifacts/remotion/stage04/assets/OFL.txt
sha256sum artifacts/remotion/stage04/assets/NotoSansJP.ttf
```

期待SHA256：`c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`。
再配布時はOFLを保持する。packageはこのfontを同梱/自動取得しない。
採取環境、GL/swangle/取得経路、許容条件は[PORTING](PORTING.md)を使う。

```sh
npm run player -- --host 127.0.0.1 --port 3108
# 別terminalでStudioを必要とするとき：
npm run studio -- --port=3107 --public-dir=artifacts/remotion/stage04/assets
```

Playerは`http://localhost:3108/`、catalogは`/?catalog`。
[固定catalog](../../examples/catalog/README.md)、[caller例](../../examples/custom/README.md)、
[画像例](../../examples/image-effects/README.md)、[batch例](../../examples/batch/README.md)を使える。
通常Studio entryは`examples/studio-entry.tsx`、描画entryは`examples/index.tsx`。
旧review/loop操作UIは廃止済み。ReviewWorkbenchは[固定描画fixture](../../examples/review/README.md)。
公開catalog URLは未提供。local media middlewareとignored動画は静的配布の実装ではない。

Studio/still/render commandsは先にbuildする。CLIが必要とするbrowser/runtime librariesを用意する。
local Chrome指定を省くとRemotionがHeadless Shellを取得する場合がある。
空Sceneだけはfont不要。文字例は上のpublic directoryとstaticFile名を一致させる。
E_FONTでは[入力・解決URLと修復手順](REFERENCE-ERRORS.md)を確認する。

## 選択した書き出しと検証

16GB hostではChrome/build/renderを重ねず、動画concurrency1、stillは逐次実行する。
例のframe80を必要とする場合：

```sh
npm run build
npm exec -- remotion still examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.png --frame=80 --public-dir=artifacts/remotion/stage04/assets --browser-executable=/usr/bin/google-chrome
npm exec -- remotion render examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.mp4 --concurrency=1 --public-dir=artifacts/remotion/stage04/assets --browser-executable=/usr/bin/google-chrome
```

`npm run still`/`render`はEmptySceneをartifacts/remotion/still.png、empty.mp4へ出力する。
`JIZURA_BROWSER`はoptional harnessのChrome path、`JIZURA_STUDIO_URL`は稼働Studio URLを指定する。
個別動画検証harnessはsystem ffmpeg/ffprobeも必要。外部consumerはnpm registry/cacheが必要で、
`JIZURA_NPM_CACHE`でcacheを指定できる。描画consumerは別途font/旧report等を要求するためTESTINGを読む。

```sh
npm run test:effect -- --effect=slideLeft
npm run validate:effect -- --case=slideLeft --stills-only
```

新effectを通常CIへ全件描画として追加しない。対象case/batchは[TESTING](TESTING.md)、
技術完了・個別比較・catalog掲載引継ぎは[PORTING](PORTING.md)と
[記録template](PORT-REVIEW-TEMPLATE.md)。人間へのレビュー依頼/回答待ちは完了条件ではない。

文書のみならlocal links/anchorsと`git diff --check`、README例の型確認を行う。
build path変更ならAGENTSのcheck/legacy/spikeを行う。型/mock、実font/Chrome、PNG比較、
Remotion render/Studio/Player、consumer、人間の採用判断を別の証拠として記録する。
MP4の圧縮差をPNG一致と混同しない。旧fixture/baselineを成功のために更新しない。

## 過去の契約と実測

[API-HISTORY](API-HISTORY.md)はタスク18開始時のAPI全文。PRNG導出、driftの内部cache、
plan/geometry説明、acceptance表、段階11の旧field契約を保全している。
現行利用referenceは[API](API.md)、全export対応は[EXPORTS](EXPORTS.md)。
初期検証は[VALIDATION](VALIDATION.md)、追加検証は各番号メモ、
1080p/swangle/性能制約は[RENDERING-ISSUES](RENDERING-ISSUES.md)。
古いworkspace/branch/commandsと当時のuser未確認記録は履歴であり、現行運用へ戻さない。
