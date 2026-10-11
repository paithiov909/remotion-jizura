# 通常回帰と対象指定の技術検証

全commandsはrepo rootで実行する。
`npm run check`は通常契約を検査する。新しいeffectの網羅的描画をCIへ追加しない。

静的サイトの`npm run site:check`は媒体生成なしの型・掲載対応検査。
`site:media`→`site:build`→`site:test`は独立したopt-inの媒体生成・静的配信/ブラウザ確認で、
通常package checksの前提にはしない。対象指定・base・実施範囲は[siteガイド](../../site/README.md)を参照する。

| 入口 | 対象・依存 | 実行量と意味 |
| --- | --- | --- |
| `npm run check` / `npm test` | root依存、TS/TSX、ESM/d.ts build。下記明示リスト | 共通契約・全factoryの軽い利用可能性。実font/期待画像の証拠ではない |
| `npm run check:consumer` | 実tarball、npm registryまたはcache、外部TS/import | フォント/Chrome/ffmpeg/旧report不要。公開型、exports、deep import拒否、全emitted import境界。描画0枚 |
| `npm run test:effect -- --effect=slideLeft` | build済みdist、Node、対象の旧reference | effect固有式/geometry/端点。実font/PNGの証拠ではない |
| `npm run validate:effect -- --case=slideLeft --stills-only` | build済みdist、固定font、Chrome、ffmpeg/ffprobe | 指定caseだけの実Player/direct Canvas/Remotion PNG、旧source参考、seek/remount/cache/edit/restore/clear/negative gate |
| `npm run test:effect -- --reference` | 旧util/layout/planner | 保全したparser/seed/parameter-call-orderの旧比較。通常から分離 |
| `npm run test:effect -- --harness` | port case定義とmetrics | blank/pixel/stale props拒否、開発caseの整合。通常から分離 |

通常ファイルは`node scripts/test-contracts.mjs --list`で確認する。
`scaffold.test.mjs`、`text.test.mjs`、`scene-plan.test.mjs`、`canvas.test.mjs`、
`frame.test.mjs`、`effects.test.mjs`、`custom.test.mjs`、`image-effects.test.mjs`、
`catalog.test.mjs`、`batch.test.mjs`、`availability.test.mjs`の11本だけを明示する。
Node font/geometryはmock/測定stub。共通rendererの少数代表契約を保持し、
`no-legacy.mjs`のmodule hookで間接importを含め旧referenceの読込を拒否する。
CIは通常check、描画0枚のconsumer、retained legacy/spike、pack dry-runを実行する。
legacy側には元の独自テストが残るが、Remotion通常テストへ旧比較を戻した意味ではない。

旧assertionの移動先は`effects-individual.test.mjs`、`batch-individual.test.mjs`、
`catalog-individual.test.mjs`、`image-effects-individual.test.mjs`、
`text-individual.test.mjs`、`scene-plan-individual.test.mjs`。`port.test.mjs`も個別harness側。
この名前をroot globで全実行しない。個別Node runnerは対象のtest名とcatalog IDを選択する。

## 対象選択

```sh
npm run build
npm run test:effect -- --list
npm run test:effect -- --effect=pop,slideLeft,sliceGlitch
npm run test:effect -- --batch=stage13
npm run validate:effect -- --list
npm run validate:effect -- --effect=pop --plan
npm run validate:effect -- --case=pop,slideLeft,image-glitch --stills-only
npm run validate:effect -- --batch=caller --stills-only
# 全件を必要とするときだけ明示する（重い描画を通常CIへ追加しない）。
npm run test:effect -- --all
npm run validate:effect -- --all
```

Nodeのbatchは`initial`（初期builtin）、`stage13`（追加builtin）、`native`（slice）。
描画batchは`initial`、`stage13`、`caller`、`native`。各batchの対象caseは`--list`で確認する。
無指定/`--list`はusageと一覧だけ。対象を指定せず`--stills-only`等を渡すとエラー。
`--plan`は選択caseだけを表示して終了し、font/bundle/Chromeは準備しない。
未知effect/case/batchは起動前に拒否する。

描画の`--effect`は主対象presetの全条件caseを選ぶ。例：`slideLeft`はslideLeft/slide-single/
slide-multiline、`sliceGlitch`はglitch/combined/reverse/independent。
callerのoffsetLines/glyphWave/boxRuleは同じcustom caseを共有する。
combined/batch等の複合caseは`--case`または固定batchで明示する。
同じcase内の補助layout/motion/decorとnegative gateは省略しない。
Node固有テストでもhelper/旧core・packをimport/registerする固定コストは残るが、対象外testのassertionは実行しない。
全case定義・model・reference・caller・標準blurを含むpreview/Remotion bundleの準備は
単独caseでも行うため固定コストが残る。実際の実行caseはconsoleとresult.selection.caseIdsへ保存する。

`--stills-only`は動画だけを省略し、`parallel:true`のcaseは従来のconcurrency1/2比較を保つ。
16GB hostではChrome/build/renderを重ねず、stillは逐次。
並列比較が不要なfocused確認はpop/slideLeft/image-glitchなどparallelでないcaseを指定する。
固定font/hash/backend/取得経路/許容差は[PORTING](PORTING.md)を読む。baseline更新は行わない。
新runは`result.json`と`handoff.json`を生成し、技術結果、agent目視、掲載、後日feedbackを分離する。
実行結果・目視範囲・掲載引き継ぎはIssueコメントまたはPR本文に記録する。

## 外部consumerの描画と保全した固定suite

```sh
# 公開境界だけ。旧stage07 reportなしで実行できる。
npm run check:consumer
# stage07固定例の任意描画。指定frameの旧scene-result.json hashと照合する。
node tests/consumer-validation.mjs --frames=3,80
# 対象のvariant/candidateだけ。stage07の11PNGは連動実行しない。
node tests/custom-consumer.mjs --case=baseline
node tests/image-effects-consumer.mjs --case=image
node tests/batch-consumer.mjs --case=slideLeft
# 明示追加motionのtarball描画。過去stage reportには依存しない。
node tests/motion-consumer.mjs --effect=spin,fadeStagger,waveIn
node tests/motion-consumer.mjs --effect=wave,orbitSmall,dangle
```

motion-consumerは対象ごとに5枚の外部tarball PNGをfresh workspace PNGへraw一致で照合する。
`--effect`で対象を指定し、動画・旧planner互換はこのconsumerの検査に含めない。

各consumerの`--list`で一覧、`--all`で全variant/candidate。個別consumer無指定はusage。
型/import確認は全公開型を軽く確認し、個別描画だけを対象へ限定する。
customはbaseline/edited各11PNG、nativeはlyrics5PNG/image1PNG/scene1PNGを既存workspace reportへ
厳密照合するためstage09/custom-result.jsonまたはstage10/image-effects-result.jsonが必要。
batchは各5PNGを同環境のfresh local exportと照合し、各60frame動画をconcurrency1でdecodeする。
個別consumerは内部で`consumer-validation.mjs --prepare-render`を呼び、renderer依存を含む
実tarball環境を準備するが、stage07描画は実行しない。固定font/OFLはhash検証付きhelperで`.cache/remotion/fonts/`へ準備してpublicへコピーする。cache不足時のみネットワーク接続が必要。
`artifacts/`内の既存比較report/画像を削除した場合は、そのworkspace描画harnessを再実行する。
境界result/packはignored `artifacts/remotion/stage16/consumer/`、インストールは`/tmp/`。
既存個別consumerの証拠出力はstage09/10/13、同名resultは直近実行の選択対象だけを記録する。

| 保全した入口 | 明示opt-in・依存 |
| --- | --- |
| `effect-browser.mjs` | `--all`、初期effectの固定283比較＋実export。`JIZURA_EFFECT_COMPARE_ONLY=1`も`--all`が必要 |
| `custom-browser.mjs` | `--all`、caller定義/22PNG、固定fontとChrome |
| `image-effects-browser.mjs` | `--all`、native/標準blur/45PNG・動画・1080p、software WebGL2 |
| `catalog-browser.mjs` | `--case=group/id,...`でfocused、`--all`で全preview。全metadata/最小検索、選択previewと動画提供byte、既存生成媒体。[catalog契約](REFERENCE-CATALOG.md) |
| `image-effects-studio.mjs` | `--all`、稼働Studio/save backend/別bundle PNG |
| `canvas-browser.mjs` / `frame-browser.mjs` / `scene-browser.mjs` | 共通rendererの固定suite。通常CI外、実font/Chrome/ffmpeg、sceneは120frame全比較。無指定の既存入口を維持 |
| `studio-validation.mjs` / `retirement-browser.mjs` | 共通例/route/登録のfocused確認。通常CI外。Studio入口は稼働Studioが必要 |
| `stage14-diagnostic.mjs` | 指定candidate/サイズ/frameの技術課題。[再現資料](https://github.com/paithiov909/remotion-jizura/issues/11) |
| `catalog-samples.mjs` | 固定catalog媒体採取。検証分離とは別の入口。媒体生成は個別検証と分けて扱う |

固定effect/catalog suite無指定は一覧/usageだけ。assertionは全て保全し、個別case検証は
上のport runnerへ集約する。全case/全browser/全consumerの再実行は通常完了gateにしない。
所要時間は環境と対象で変わる。実行した範囲・command・秒数・結果は担当IssueまたはPR本文に記録する。

## source監査の検査

監査は通常package testsから独立している。[固定対象・記録手順](effect-audits/README.md)に従う。

```sh
node scripts/validate-effect-audits.mjs
node scripts/test-effect-audits.mjs
node scripts/test-effect-audit-issues.mjs
```

これらは対象被覆・schema・出典整合・Issue保存/復元の検査であり、font計測や描画は実行しない。
