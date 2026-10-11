# 開発ガイド

[文書案内](README.md)、[ユーザーREADME](../../README.md)、
[現行API](API.md)。commandsはすべてrepository rootから実行する。
担当Issueの範囲で作業し、source/fixturesを保持する。

## Setupと出力

パッケージ紹介・モーションの静的サイトは[siteガイド](../../site/README.md)を参照する。
`site:media`で媒体を独立生成し、`site:build`でignoredの`artifacts/remotion/catalog-site/`へ出力する。
既存Player middlewareや過去の描画reportは不要。公開URLは未提供。

環境に導入済みのNode.js/npmとroot lockfileを使う。Node/npmのバージョンは固定しない。
依存パッケージのNode互換性要件は満たす必要がある。CIでは最新リリースのNodeを使う。
React/React DOM19.3.0、Remotion関連4.0.532を使う。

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
旧アプリは`legacy/jizura/`にありroot依存を共有する。npm workspaceでも別install先でもない。

root `dist/`はpackage buildだけ。HTML/bundle、PNG/movie、reports、ZIP/tarballは
ignored `artifacts/remotion/`（旧アプリ生成物はlegacy dist）へ置く。
比較font/OFLは入力用のignored `.cache/remotion/fonts/`へ分離する。
実行コード/公開型はretained legacyやexamples/testsをimportしない。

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
GitHub sourceはprivate。Pages公開・npm公開は、それぞれ指定されたIssueで扱う。

## 比較フォントとpreview

固定比較fontはNoto Sans JP可変TTF、weight700/normal（StaticOverrideは400）。
開発用helperが固定revision `295d98a7a0c17c68f1341eaeea354e7960ea70d3`からfontとOFLを取得し、
両方のSHA256を検証する：

```sh
npm run prepare:assets
```

期待SHA256：`c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`。
再配布時はOFLを保持する。packageはこのfontを同梱/自動取得しない。
Player、Studio、fontを使う描画harnessは起動時に同じhelperを呼ぶ。
`artifacts/`を削除してもfont入力には影響しない。`.cache/`も削除可能で、
次の起動時に再取得する（初回/削除後はネットワーク接続が必要）。
cacheがあればオフラインで再利用でき、hash不一致はエラーとして停止する。
通常check/描画0枚のconsumerと無指定/一覧/`--plan`では取得しない。
採取環境、GL/swangle/取得経路、許容条件は[PORTING](PORTING.md)を使う。

```sh
npm run player -- --host 127.0.0.1 --port 3108
# 別terminalでStudioを必要とするとき：
npm run studio -- --port=3107
```

Playerは`http://localhost:3108/`、catalogは`/?catalog`。
[固定catalog](../../examples/catalog/README.md)、[caller例](../../examples/custom/README.md)、
[画像例](../../examples/image-effects/README.md)、[batch例](../../examples/batch/README.md)を使える。
通常Studio entryは`examples/studio-entry.tsx`、描画entryは`examples/index.tsx`。
ReviewWorkbenchは[固定描画fixture](../../examples/review/README.md)。
公開catalog URLは未提供。local media middlewareとignored動画は静的配布の実装ではない。

Studio/still/render commandsは先にbuildする。CLIが必要とするbrowser/runtime librariesを用意する。
local Chrome指定を省くとRemotionがHeadless Shellを取得する場合がある。
空Sceneだけはfont不要。Remotion CLIを直接使う文字例は`npm run prepare:assets`を実行し、
上のpublic directoryとstaticFile名を一致させる。
E_FONTでは[入力・解決URLと修復手順](REFERENCE-ERRORS.md)を確認する。

## 選択した書き出しと検証

16GB hostではChrome/build/renderを重ねない。stillは逐次実行する。
例のframe80を必要とする場合：

```sh
npm run build
npm run prepare:assets
npm exec -- remotion still examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.png --frame=80 --public-dir=.cache/remotion/fonts --browser-executable=/usr/bin/google-chrome
npm exec -- remotion render examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.mp4 --public-dir=.cache/remotion/fonts --browser-executable=/usr/bin/google-chrome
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
build path変更なら通常check/legacy/spikeを行う。型/mock、実font/Chrome、PNG比較、
Remotion render/Studio/Player、consumer、人間の採用判断を別の証拠として記録する。
MP4の圧縮差をPNG一致と混同しない。旧fixture/baselineを成功のために更新しない。

## 作業記録と生成物

`artifacts/`は再生成可能な作業出力で、テストの恒久的な入力置場にはしない。
bundle、preview、Player build、decode途中のframesは確認後に削除できる。
比較元として指定したrunの画像/入力/結果、catalogの参照動画、未解決問題の観測画像は、
必要な確認が終わるまで保持する。古い生成reportを使う任意consumer/Studio比較では、
削除後に対応するworkspace描画を再実行してから比較する（[TESTING](TESTING.md)）。

タスクの範囲・状態・引き継ぎは[GitHub Issues](https://github.com/paithiov909/remotion-jizura/issues)を使う。
実行command、観測結果、証拠の範囲、残るリスクはIssueコメントまたはPR本文へ残す。
文書には現在の契約・手順・制約を記載し、実施ログやbatchメモを追加しない。
監査JSON/要約はignored作業ファイルで、[Issue保存・復元手順](effect-audits/README.md#issueへの保存と復元)に従う。
