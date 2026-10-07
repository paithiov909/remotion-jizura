# タスク19：候補分類の手順・担当一覧の確定

状態：完了（2026-10-06、固定manifest/schema/validatorと24単位の開始手順）。前提：段階11/13と[共通計画](MAINTENANCE-PLAN.md)。15〜18の完了待ちは不要。
次：20（任意）、21の各調査単位。

## 開始時に読むもの

[AGENTS](../../AGENTS.md)、[README](../../README.md)、[作業一覧](README.md)、
[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、[候補資料](EFFECT-CANDIDATES.md)、
[11](11-effect-catalog.md)、[13](13-first-effect-batch.md)、[確定調査単位](https://github.com/paithiov909/remotion-jizura/issues/4)、
`scripts/inventory-legacy.mjs`、`scripts/legacy-catalog-rules.mjs`、旧registry/fixture、現在のcore/canvas/custom型。

## 分類schema

各effectの主分類は1つ。必要な副情報は別fieldへ置く。

| 主分類 | 判定の根拠 |
| --- | --- |
| A：直接移植 | 現在の内部rendererまたはcustom callbackで原型の主要表現を扱え、共通契約拡張が不要 |
| B：core等の拡張が必要 | geometry、描画hook、font metrics、複数入力等の不足が具体的。必要能力と依存先を示す |
| C：Remotionの拡張機構で再実装/標準利用 | remotion-jizura内部のCanvas描画・操作への移植より、Remotion側の仕組みとして実装するほうが適切。例：`@remotion/effects`のcustom effects、`@remotion/transitions`のcustom presentations、既存の標準effect/presentationの利用。候補の実装先と、その方式が便利な理由を示す |
| D：移植見送り | 運用依存、重複、非決定的な状態、音声/旧planner等。見送り理由と再検討条件を示す |

Cは、Remotion側の拡張機構で扱いやすい表現を選ぶ分類である。
画像加工ならcustom effects、前後の映像を使う場面転換ならcustom presentationsなどを候補にする。
CanvasImage/HtmlInCanvasは適用先・接続方法として、Composition/Sequenceは構成・時間制御として
必要に応じて記録するが、それらを使うだけでCと判定しない。
現在のcoreに能力がないだけならBも検討し、原型の主要表現と利用上の利点から実装先を比較する。
対象、alpha、backend、時間、前後入力等の確認項目は候補方式に応じて記録する。
再実装先の配布単位・公開API・依存追加は22以降の具体的な実装メモで決め、分類時に先行実装しない。

「未調査/判断不足」はA〜Dの代わりの進捗状態であり、Dへ押し込まない。
既存12件の移植済み情報は別fieldに保持し、A〜Dは移植方式の評価として付ける。
native sliceGlitchは旧fx/sliceとの完全一致ではないため、旧effectの実装済み扱いを自動で付けない。

## 作業

1. 860通常effectの`group/id`、登録順、pack、sourceのfile/定義位置を照合する。
   通常外のlayout/title・interludeを別枠にし、style/fontは調査件数に含めない。
2. [単位案](https://github.com/paithiov909/remotion-jizura/issues/4)からimmutableな担当manifestを確定する。
   group順の最大50件を基本に、複雑なsliceはpack/helperのまとまりを保ち20〜30件へ分割できる。
   必ず対象IDを列挙し、manifest version/hash・source revisionを記録する。
3. 各sliceの出力pathとstatusを指定し、source/理由/依存/不足能力/再実装先・標準代替/統合先/適応/
   比較観点/調査確度/実装状態を持つ機械可読schemaと短い要約templateを作る。
   Cにはcustom effects/custom presentations/既存標準機能等の候補方式と、内部Canvas移植より適切な理由を持たせる。
   結果は`docs/remotion/effect-audits/`等の追跡対象、生成集計/大きなgraphはignoredへ置く。
4. 「定義→callback→helper/alias/closure→planner/rendererの使用箇所→現在の能力」の読む順を文書化する。
   helperHintsだけで分類しない。動的登録・現在時刻・Math.random・DOM/audio・履歴stateも確認する。
5. 欠落/重複/未知ID/不正分類/出典欠落/古いrevisionを検出する軽い検査を用意する。
   調査結果がまだなくてもmanifest全860＋特殊2件の被覆を確認できる構成にする。
6. 21の依頼文を単位ID/manifest/出力先込みで用意する。共通ファイルを各調査者が変更しない運用を定める。

## 完了条件・確認

- 860件と特殊2件に重複なしで担当があり、各スレッドが対象を再選定せず始められる。
- 既存の粗分類/15件精査/12件移植済みを区別し、既存注釈の履歴を残す。
- A〜Dと判断不足の基準、出力schema、validator、source位置と読む順がある。
- inventory/manifest/schemaのfocused確認、local links/diff。描画/実装は行わない。
  新commandは本メモへ記録する。Node stub集計を描画検証と扱わない。

## 範囲外

全effectの精査、移植、core拡張、全graph導入、将来の公開factory名の確定。
Graphifyの採否は20で扱い、採用しなくても21を開始できるようにする。

## 結果・引継ぎ

2026-10-06：main、開始HEAD `6ba3ace2a97069ac226c6108b59a0b4eb5161113`、開始時クリーン。
11/13のsource/結果、現在のtypes/core/canvas/custom/native境界と旧registry/fixtureを確認した。
以下は対象固定と検査ツールの実装結果であり、個別分類・移植・描画の結果ではない。

### 固定対象と決定

[manifest](effect-audits/manifest.json)は`legacy-effects-v1`。
source revisionは開始HEAD、SHA256は
`beae55d5d2465fbf09744e296fee1838126f124487cc05407b545550bce9a396`。
全860通常件＋layout/title・interludeの2件へgroup/ID/index/name/pack/定義位置を付与し、
登録順とfixtureを照合した。旧案の通常23単位＋特殊1単位を範囲変更なしで確定。
全ID・JSON/要約の出力pathはmanifest、件数/範囲/初期statusは[担当表](https://github.com/paithiov909/remotion-jizura/issues/4)。
個別の複雑さは未調査なので恣意的な再分割はせず、必要な追調査は21から共通担当へ提案する。

[固定手順](effect-audits/README.md)へ判定基準、読む順、結果field、statusと証拠の限界を記録した。
A〜Dは今回付けていない。旧15件精査/845件粗分類と旧disposition/適応注釈を履歴fieldに保持し、
12件の移植済み状態を別fieldにした。native sliceGlitchで旧fx/sliceを実装済みにしない。
CにはRemotion方式・候補・内部Canvas案より適切な理由とtarget/alpha/backend/timing/inputsを必須化。
未調査と判断不足は分類null。判断不足をDへ移さない。

結果なしでも固定対象と129追跡sourceのhashを検査できる構成。
HEADは固定revisionの祖先関係で確認し、文書commitは許すがsourceの変更を拒否する。
固定manifestに可変statusを置かず、JSON未作成/未調査draft/判断不足/分類済みを結果から導出する。
全24単位/862件は未調査。移植済み12件も今回の調査担当に含む。

### 変更ファイル

- 新規：`scripts/effect-audit-model.mjs`（registry＋AST定義位置＋snapshot/担当/雛形）、
  `create-effect-audit-manifest.mjs`（ignored候補生成）、`validate-effect-audits.mjs`（構造・対象・出典・分類条件）、
  `test-effect-audits.mjs`（任意の正/負例検査）。新dependencyやpackage commandは追加しない。
- 新規：`docs/remotion/effect-audits/manifest.json`・`manifest.sha256`・`result.schema.json`・
  `README.md`・`REQUESTS.md`（24単位の依頼文）・`SUMMARY-TEMPLATE.md`・`results/README.md`。
- 更新：本メモ、`EFFECT-AUDIT-SLICES.md`、20/21/22の入口、共通README/MAINTENANCE-PLAN/AGENTS。
  package runtime/API/legacy source/固定fixture/通常tests/CIは変更していない。

### 新commandと実行結果

root Node26.10.0、既存Acorn8.18.0を使用。以下はすべて成功。
生成物/draftはignored `artifacts/remotion/task19/`に保存した。

```sh
node scripts/inventory-legacy.mjs --output=artifacts/remotion/task19/inventory
node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/task19/candidate
node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/task19/repeat
cmp docs/remotion/effect-audits/manifest.json artifacts/remotion/task19/repeat/manifest.json
node scripts/validate-effect-audits.mjs
node scripts/test-effect-audits.mjs
node scripts/validate-effect-audits.mjs --init=layout-01 --output=artifacts/remotion/task19/layout-01.json
node scripts/validate-effect-audits.mjs --slice=layout-01 --result=artifacts/remotion/task19/layout-01.json
node scripts/validate-effect-audits.mjs --init=layout-special --output=artifacts/remotion/task19/layout-special.json
node scripts/validate-effect-audits.mjs --slice=layout-special --result=artifacts/remotion/task19/layout-special.json
```

inventoryは通常860・特殊2、registry/order一致、旧注釈の集計を保持。
AST locatorは全862定義を一意に照合。一括登録/別名関数/object代入/factory代入を扱う。
manifest再生成はbyte/hash一致。初期validatorは862件/24単位の被覆を確認し、結果0・全単位未調査を報告。
layout-01の46件とspecialの2件の雛形/対象指定検査も成功した。
正例29（全24雛形＋synthetic A/B/C/D/判断不足）、不正例34を確認。
欠落/重複/未知ID・slice、不正enum、未調査へのD付与、古いrevision/hash/source、
出典欠落/不正path/範囲/シンボル、B/C/D必須情報、未知統合先等を拒否した。
不正sliceと全結果なしの`--require-complete`は実CLIでexit1を確認した。
これらsynthetic分類はテストfixtureだけで、追跡する調査結果に保存していない。

21の新入口は`--init=<単位ID> --output=<担当JSON path>`、
担当完了検査は`--slice=<単位ID> --require-complete`。
22の全体引継ぎ検査は`--require-complete`（全24JSON/要約、未調査0件を要求）。
ignored候補の`--result=<path>`では要約存在の検査を省く。詳細は固定手順へ記録した。

文書検査は`python3 /tmp/remotion-task19-doc-check.py`で変更/追加Markdown12本のlocal links194件
（anchor1件）、24開始依頼のID/出力pathを照合し、エラー0。
新4scriptの`node --check`と`git diff --check`も成功した。

### 制約と次の入口

inventoryはengine初期化に計測context stubを用い、計測回数0を要求する。
AST/source/schema検査は依存の完全性や分類根拠の妥当性を保証しない。
NodeのTypeScript stripはexperimental警告を出す。新たな登録形式はlocatorの別対応が必要。
129sourceの保守的な固定は、担当外のsource修正でも再固定が必要になり得る。
固定manifest/hash/schemaは21が変更しない。sourceが変わったら共通担当が別versionを設計する。

全effectの個別精査、Graphify評価、計測/描画/Remotion/consumer検証は未実施。
npm run check/check:legacy/spikeはruntime/build pathを変えていないため今回実行していない。
1080p/swangle/performanceの過去課題と人間レビュー履歴は保持し、今回解決していない。
次は[単位別依頼文](https://github.com/paithiov909/remotion-jizura/issues/4)で21の1単位を指定できる。
20は任意。分類集約22、移植26、静的site23以降は未実施。

2026-10-05：ユーザー補足を受け、CをRemotionの拡張機構としての再実装/標準利用と明確化した。
custom effects/custom presentationsを例示し、wrapperやSequenceの使用だけではCにしない基準を追記。
分類手順/manifest/schemaの実装は未着手のまま。
