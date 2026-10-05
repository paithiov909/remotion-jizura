# タスク19：候補分類の手順・担当一覧の確定

状態：未着手。前提：段階11/13と[共通計画](MAINTENANCE-PLAN.md)。15〜18の完了待ちは不要。
次：20（任意）、21の各調査単位。

## 開始時に読むもの

[AGENTS](../../AGENTS.md)、[README](../../README.md)、[作業一覧](README.md)、
[初期計画](PLAN.md)、[拡張実績](EXTENSION-PLAN.md)、[候補資料](EFFECT-CANDIDATES.md)、
[11](11-effect-catalog.md)、[13](13-first-effect-batch.md)、[調査単位案](EFFECT-AUDIT-SLICES.md)、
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
2. [単位案](EFFECT-AUDIT-SLICES.md)からimmutableな担当manifestを確定する。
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

未実施。manifest version/hash、単位表、schema/validator、実行結果、21の開始依頼を記入する。

2026-10-05：ユーザー補足を受け、CをRemotionの拡張機構としての再実装/標準利用と明確化した。
custom effects/custom presentationsを例示し、wrapperやSequenceの使用だけではCにしない基準を追記。
分類手順/manifest/schemaの実装は未着手のまま。
