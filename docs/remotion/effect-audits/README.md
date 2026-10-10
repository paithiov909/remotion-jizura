# 旧effectのsource監査：固定対象と記録手順

担当Issueで指定された単位IDのsourceを調査し、JSONと要約をローカル作業ファイルへ保存する。
結果・進捗・引き継ぎはGitHub Issueで管理する。resultsはgit管理しない。

## 固定対象

- [manifest](manifest.json)：`legacy-effects-v1`、通常860件＋特殊layout/title・interludeの2件。
  通常23単位＋特殊1単位。style/fontは含めない。group/indexは旧registryの順序、indexは0始まり。
  `slices[].keys`が担当の全IDであり、境界のIDや名前から対象を再選定しない。
- source revision：`6ba3ace2a97069ac226c6108b59a0b4eb5161113`。
  manifest SHA256：`beae55d5d2465fbf09744e296fee1838126f124487cc05407b545550bce9a396`。
  [hashファイル](manifest.sha256)でbyte固定し、旧/currentの追跡対象source129本を`sourceFiles`で固定する。
- 各entryの`source`はfile・symbol（IDまたは代入先）・1始まりの行範囲。
  通常は定義objectの範囲。`exit/slideOutL`・`exit/slideOutR`はfactoryへの代入位置なので、
  その位置から`slideOut`を読む。callback/helperの完全な依存図ではない。
- `historicalAnnotation`は[固定対象の注釈](../../../scripts/legacy-catalog-rules.mjs)を保全する。
  粗分類・source-reviewed・dispositionは入力資料の履歴field。
  今回のA〜Dや調査進捗に変換しない。group単位の延期も個別のD判定ではない。
- `implementation`は12件が`ported`。`enter/slideL`の公開名は`slideLeft`。
  未移植の`publicName`は旧注釈の候補名を含み得るため、将来の公開名確定と扱わない。
  native `sliceGlitch`を旧`fx/slice`の移植済みにしない。

manifest/hash/schemaは共通の固定契約。各単位の調査担当は変更しない。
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
依存解析toolの評価・導入をsource監査の前提にしない。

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
利用上の利点と内部Canvas案との比較はreasonに書く。配布単位・API・依存追加は集約・移植Issueで決める。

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
validatorは記録の整合性を検査し、出典の内容が分類を裏付けるかまでは認定しない。集約Issueで精査する。

resultsにJSONがない単位は未調査として表示する。固定manifestに可変statusを混ぜない。
draftがあっても分類件数に加えない。
短い要約は指定された`.md`へ下記項目を記入する。全体完了の判定には全24JSONと要約、
未調査0件が必要。判断不足は残数と追調査を明示すれば単位調査の引継ぎ可能で、分類全体完了とは区別する。

## 作業要約の項目

- 単位ID、manifest version/hash、source revision、担当JSONのpath。
- 担当件数とA/B/C/D/判断不足/未調査の件数（合計一致）。
- 主要source/caller/capability、共通拡張と対象key、統合候補、Cの方式・接続条件。
- 判断不足key、不足情報、狭い追調査、Dの再検討条件。
- 正確な検査command・結果、証拠の範囲、次の集約・検証作業。

source調査・schema確認と、実装・font計測・描画・採用判断を区別する。
共通文書へ状態表や結果ログを追記せず、Issueコメントへ渡す。

## 実行方法

repository rootで環境に導入済みのNode.jsとroot依存を使用する。通常package CIへ監査を追加しない。

```sh
# 固定sourceと対象の照合・現在のローカル結果を途中集計。
node scripts/validate-effect-audits.mjs
# 担当雛形。親directoryを作成し、既存fileは上書きしない。
node scripts/validate-effect-audits.mjs --init=layout-01 --output=docs/remotion/effect-audits/results/layout-01.json
# 担当完了。Markdown要約と未調査0件を要求。判断不足は残せる。
node scripts/validate-effect-audits.mjs --slice=layout-01 --require-complete
# 明示した別のignored JSONを検査（要約存在検査は省略）。
node scripts/validate-effect-audits.mjs --slice=layout-01 --result=artifacts/remotion/audits/layout-01.json
# 全24単位をIssueから復元した後、全JSON/要約・未調査0件を検査。
node scripts/validate-effect-audits.mjs --require-complete
# source/schemaとIssue保存・復元ツールの独立した検査。
node scripts/test-effect-audits.mjs
node scripts/test-effect-audit-issues.mjs
```

results directoryがないcheckoutは全単位未調査として扱う。ローカルで結果がないことは、
GitHub上のタスクが未着手であることを意味しない。進捗はIssueを確認する。
`--init`の出力は担当結果pathまたはignored `artifacts/remotion/`内に限定する。
不足/出典エラーやsource snapshotの不一致は非zero終了。未知の結果fileも拒否する。

## Issueへの保存と復元

GitHub CLI `gh`の認証と当repositoryのIssue読取・書込権限を用意する。
担当子Issueのtitleには `21-<sliceId>` が必要。以下の番号は担当Issueに置き換える。

```sh
node scripts/effect-audit-issues.mjs publish --slice=layout-01 --issue=12
node scripts/effect-audit-issues.mjs restore --slice=layout-01 --issue=12
node scripts/validate-effect-audits.mjs --slice=layout-01 --require-complete
```

publishは固定source/schemaと担当完了を検査し、JSON・Markdownの原文をgzip＋Base64で
40,000文字以下の分割コメントへ保存する。最後に読みやすい要約・検査結果・SHA256・
分割コメントIDを持つ完了記録を投稿する。同じ内容は再利用し、途中失敗は再実行できる。
完了記録のない投稿は引き継ぎ完了としない。

restoreは全コメントをページ取得して最新の完了記録を選び、分割の欠落・破損・slice・
SHA256とsource/schemaを確認してmanifest所定のJSON/Markdownへ復元する。
同じ内容の既存fileはそのまま使い、異なるfileは上書きせずエラーにする。
異なる作業版がある場合は担当者が内容を比較し、必要な版を退避してから復元する。
復元と完了モード検査を確認して子Issueを閉じ、親Issueと集約Issueへ受け渡す。
元の要約に古い作業pathや手順がある場合、現在の進め方はIssue本文とこの文書を使う。

manifestの再固定は個別監査で行わない。将来version検討用の候補は次で生成できる：

```sh
node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/audits/candidate
```

生成scriptはsourceのcommitを確認し、登録・定義位置をNode TypeScript strip/Acornで照合する。
experimental警告はあり得るが計測・描画は行わない。後のHEADではsourceRevisionが変わるため、
候補を自動採用せず別versionと既存結果の再照合を設計する。
