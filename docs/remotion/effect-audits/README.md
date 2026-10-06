# 旧effectの分担調査：固定対象と記録手順

[タスク19](../19-effect-triage-workflow.md)で確定した調査入口。
[21](../21-effect-audit.md)では単位IDを指定し、担当のJSONと短い要約だけを更新する。
[担当表](../EFFECT-AUDIT-SLICES.md)、[単位別依頼文](REQUESTS.md)、
[要約template](SUMMARY-TEMPLATE.md)を参照する。

## 固定対象と履歴

- [manifest](manifest.json)：`legacy-effects-v1`、通常860件＋特殊layout/title・interludeの2件。
  通常23単位＋特殊1単位。style/fontは含めない。group/indexは旧registryの順序、indexは0始まり。
  `slices[].keys`が担当の全IDであり、境界のIDや名前から対象を再選定しない。
- source revision：`6ba3ace2a97069ac226c6108b59a0b4eb5161113`。
  manifest SHA256：`beae55d5d2465fbf09744e296fee1838126f124487cc05407b545550bce9a396`。
  [hashファイル](manifest.sha256)でbyte固定し、旧/currentの追跡対象source129本を`sourceFiles`で固定する。
- 各entryの`source`はfile・symbol（IDまたは代入先）・1始まりの行範囲。
  通常は定義objectの範囲。`exit/slideOutL`・`exit/slideOutR`はfactoryへの代入位置なので、
  その位置から`slideOut`を読む。callback/helperの完全な依存図ではない。
- `historicalAnnotation`は[11/13の注釈](../../../scripts/legacy-catalog-rules.mjs)を保全する。
  旧通常集計の粗分類845件、source-reviewed15件、旧dispositionのported7件/selected5件は履歴。
  今回のA〜Dや調査進捗に変換しない。group単位の延期も個別のD判定ではない。
- `implementation`は旧7件＋13の5件だけが`ported`、計12件。`enter/slideL`の公開名は`slideLeft`。
  未移植の`publicName`は旧注釈の候補名を含み得るため、将来の公開名確定と扱わない。
  native `sliceGlitch`を旧`fx/slice`の移植済みにしない。

manifest/hash/schemaは共通の固定契約。21の担当者は変更しない。
sourceや現在の能力が変わった場合、旧manifestを上書きして検査を通さず、集約担当へ返す。
対象集合の変更は別versionのmanifest、source再固定だけでも新versionと結果の再照合が必要。
文書・調査結果だけのcommitではHEADが変わってもよい。固定revisionがHEADの祖先で、
固定sourceのbyteが一致することを検査する。129本はlegacyの補助コードも含む保守的な固定範囲。
新しい未追跡sourceを根拠にする場合も先に共通snapshotを再設計する。

## 読む順序

1. 担当keyの定義位置を開き、登録を確認する。
   [effects/index](../../../legacy/jizura/effects/index.ts)、
   [registry](../../../legacy/jizura/effects/registry.ts)、
   [初期化](../../../legacy/jizura/engine/index.ts)でpack・登録順・special・組み込み分岐を追う。
   一括登録、`reg`/`fx`/`bgReg`/`trReg`等の別名、factory戻り値、登録後のflags付与も読む。
2. `plan`/`render`/`apply`/`draw`/`get`などのcallbackを読み、
   alias、closure、共有factory、`J.member`の定義と間接呼出へ進む。
   `fx`のbuiltinにはcallbackがなく、rendererのdispatcherが原型になる。
   [旧layouts](../../../legacy/jizura/effects/core/layouts.ts)の`mainDraw`/`drawFx`と
   [旧text](../../../legacy/jizura/engine/text.ts)の文字計測・item描画まで追う。
3. [planner](../../../legacy/jizura/engine/planner.ts)と
   [renderer](../../../legacy/jizura/engine/renderer.ts)で実際の使用箇所を確認する。
   絶対/局所時間、入退場duration、beat/event、前後Cut、alpha、device pixels、scratch再利用を区別する。
   `sets`/旧font・audio・DOM等へ依存する場合はそのsourceも読む。
4. 現在の[宣言](../../../src/types.ts)、[custom型](../../../src/custom-types.ts)、
   [geometry](../../../src/canvas/geometry.ts)、[mixed](../../../src/canvas/mixed.ts)、
   [frame作成](../../../src/canvas/frame.ts)、[effect描画](../../../src/canvas/effect-frame.ts)、
   [custom描画](../../../src/canvas/custom-frame.ts)、[custom配置](../../../src/canvas/custom-layout.ts)、
   [motion](../../../src/effects/motion.ts)、[decor](../../../src/effects/decor.ts)、
   [native画像effect](../../../src/effects/slice-glitch.ts)と比較する。
   不足が内部経路か公開callbackのどちらにあるかを記録する。
5. 動的登録、`Date.now`/`performance.now`/`Math.random`、非seed乱数、DOM/font/audio、
   closureのmutable state、前frame履歴、scratch/cacheの再利用を確認する。
   固定frame・逆seek・再生成で成立するか、意図した適応で解消できるかを調査として記録する。

`rg`を入口に手読みする。inventoryの`helperHints`は直接の`J.member`だけで、
alias/closure/間接呼出の根拠にならない。AST locatorも定義位置の照合用であり、依存解析器ではない。
現行sourceにある静的登録形式を扱い、ID/name/groupの一致と定義位置の一意性を要求する。
Graphify等の評価は任意の[20](../20-dependency-tool-evaluation.md)へ分離し、導入を待たない。

## 判定基準

各effectの主分類は1つ。`progress`と移植済み状態は別に持つ。

| classification | 条件と必須記録 |
| --- | --- |
| A | 現在の内部rendererまたはcustom callbackで主要表現を扱える。共通契約拡張は不要。既存能力の出典と適応を示す |
| B | geometry、paint hook、font metrics、bg/camera、複数入力等の不足が具体的。`missingCapabilities`と依存先の`dependencies`を示す |
| C | Remotionのcustom effects/custom presentations/既存標準機能等の候補が、内部Canvas移植より適切。`remotion`で方式・候補・選定理由・接続条件を示す |
| D | 運用依存、重複、非決定的状態、audio/旧planner依存等から見送る。理由と`reconsiderWhen`を示す |

CanvasImage/HtmlInCanvasは接続方法、Composition/Sequenceは構成・時間制御であり、
それらを使うだけでCとはしない。現行能力の不足だけならBも検討する。
Cは`custom-effect`/`custom-presentation`/`standard-effect`/`standard-presentation`/
`other-extension`から方式を選ぶ。候補は将来API名ではなく実装先や既存機能を識別する文字列。
`target`/`alpha`/`backend`/`timing`/`inputs`を記入し、無関係な項目は理由付きで「非該当」とする。
利用上の利点と内部Canvas案との比較はreasonに書く。配布単位・API・依存追加は22以降に決める。

`uninvestigated`は未調査（分類null・確度uninvestigated）。
`insufficient`は調査したが判断不足（分類null・不足情報と次作業が必要）。
`assessed`だけA〜Dを持つ。判断不足をDへ押し込まない。
確度low/medium/highは根拠の網羅性の自己評価で、技術検証や目視採用を意味しない。

## JSONと要約の契約

[構造schema](result.schema.json)はJSON Schema2020-12。
[validator](../../../scripts/validate-effect-audits.mjs)はこのschemaで使う型/enum/const/anyOf/
required/additionalProperties/items/uniqueItems/minLength/minItems/minimum/patternを検査し、
さらに以下の意味・対象・source制約を検査する。一般用途のJSON Schema実装ではない。

トップにはschemaVersion、manifestVersion/hash、sourceRevision、sliceId、全担当entriesを持つ。
entriesはmanifestの担当順序と完全一致。未知fieldを追加しない。

| entry field | 内容 |
| --- | --- |
| key / progress / classification / confidence | 固定group/ID、進捗、主分類、調査確度 |
| implementation | manifestからコピーする既存移植状態・公開名・証拠。調査で変更しない |
| mainExpression / reason | 原型の主要表現と主分類の根拠。主観的な用途タグにしない |
| sources | file/symbol/line/endLine/role。固定snapshot内のfile、実在行、範囲内にsymbolがあること |
| dependencies / missingCapabilities | 間接helper/呼出先/契約依存と、具体的な不足能力。配列が空なら確認して不要だったことをreasonへ書く |
| remotion | C専用のmethod/candidate/reason/conditions。C以外はnull、代替案はalternativesへ |
| alternatives / consolidationTargets | 標準代替・別方式と、統合候補の既存key。担当外は参照だけで結果を変更しない |
| adaptations / comparisonFocus | 意図した旧版との差、比較する時間/seed/glyph/item/alpha/入力等。描画を実行した結果とは扱わない |
| uncertainties / nextActions / reconsiderWhen | 不足情報、次に必要な調査/検証/実装作業、Dの再検討条件（D以外null） |

assessedでは割当定義の全範囲を含むdefinition出典、callbackまたはbuiltin-dispatcher、
caller、capabilityの各roleを必須とする。helperは依存がある場合に加える。
同じ範囲に複数roleを付けてもよい。insufficientも担当定義の出典・理由・不足情報・次作業が必要。
未調査draftは空fieldを許すが、完了モードでは未調査を拒否する。
validatorは記録の整合性を検査し、出典の内容が分類を裏付けるかまでは認定しない。22で精査する。

resultsにJSONがない単位は未調査として表示する。固定manifestに可変statusを混ぜない。
初期状態は24単位/862件すべて未調査。draftがあっても分類件数に加えない。
短い要約は指定された`.md`へtemplateに沿って書く。全体完了の判定には全24JSONと要約、
未調査0件が必要。判断不足は残数と追調査を明示すれば21の引継ぎ可能で、分類全体完了とは区別する。

## 実行方法

既存のroot Node26.10.0と依存installを使う。package scripts/通常CIへは追加していない。
以下は全てrepository rootで実行する。新commandの導入記録は[19の結果](../19-effect-triage-workflow.md#結果引継ぎ)。

```sh
# 現在の固定対象とsourceを照合。結果ゼロでも全862件の被覆を検査する。
node scripts/validate-effect-audits.mjs

# 担当開始時に全IDの未調査雛形を作成。既存fileは上書きしない。
node scripts/validate-effect-audits.mjs --init=layout-01 --output=docs/remotion/effect-audits/results/layout-01.json

# 下書きの確認 / 担当完了時の確認（未調査を拒否、判断不足は残せる）。
node scripts/validate-effect-audits.mjs --slice=layout-01
node scripts/validate-effect-audits.mjs --slice=layout-01 --require-complete

# ignoredの候補結果だけを確認する場合（要約の存在検査を省く）。
node scripts/validate-effect-audits.mjs --slice=layout-01 --result=artifacts/remotion/task19/layout-01.json

# 22で全担当の引継ぎを照合。全JSON/要約と未調査0件を要求。
node scripts/validate-effect-audits.mjs --require-complete

# validatorの正/負例を再確認。通常package testsとは独立。
node scripts/test-effect-audits.mjs
```

`--init`のoutputは担当結果pathまたはignored `artifacts/remotion/`内だけ。
ignored出力の親directoryは先に用意する。追跡対象の初期draft/要約は調査担当が作り、
19では空の調査結果を完成済みのように保存しない。
`--slice`なしは全体の途中集計、指定すると担当だけのチェック。
不足/出典等は非zero終了。source snapshotの古さは対象指定に関係なく非zero終了。

manifest再作成は21では行わない。19の再現・将来version検討用の候補出力は次の入口：

```sh
node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/task19/candidate
```

生成scriptはsourceがHEADにcommit済みであることを確認し、現在の登録形式を読み候補を生成する。
初回確定revisionで再生成すれば同じbyte/hashになる。後のHEADでの実行はsourceRevisionが変わり、
自動採用しない。version変更の設計は共通担当の別作業。
NodeのTypeScript strip/Acornで定義位置を取得する。experimental警告は出るが、計測・plan・renderは実行しない。
