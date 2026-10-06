# effect調査単位：タスク19で確定

2026-10-04の割当案を、2026-10-06の[19](19-effect-triage-workflow.md)で確定した。
registry fixture/実際の登録順/全定義位置を照合済み。個別の分類調査は未実施。
[固定manifest](effect-audits/manifest.json)の`legacy-effects-v1`を唯一の担当対象とし、
[21](21-effect-audit.md)は単位IDを指定して実施する。
source revision/hash、出力schemaとvalidatorは[調査手順](effect-audits/README.md)、
各単位の完全な依頼文は[REQUESTS](effect-audits/REQUESTS.md)にある。

範囲のindexはfixtureのgroup内の**0始まり、両端含む**。各行最大50件。
group内で件数を均等に分け、末尾数件だけの調査スレッドが生じないようにした。
先頭/末尾のIDだけで担当を推測せず、manifestの`slices[].keys`で全IDを読む。
19では既存23単位の範囲を維持した。複雑さの個別精査は21なので、未調査のまま恣意的に分割しない。
21で難所が見つかったら追調査メモを提案し、共通担当が別versionを設計する。現versionを各担当者が再分割しない。

| 単位ID | group | index範囲 | 件数 | 先頭ID | 末尾ID | 状態 |
| --- | --- | --- | ---: | --- | --- | --- |
| layout-01 | layout | 0〜45 | 46 | center | staircase | 割当確定・未調査 |
| layout-02 | layout | 46〜91 | 46 | zigzag | depthStack | 割当確定・未調査 |
| layout-03 | layout | 92〜137 | 46 | typeSpecimen | ribbon | 割当確定・未調査 |
| layout-04 | layout | 138〜183 | 46 | pendulum | tyLineFocus | 割当確定・未調査 |
| enter-01 | enter | 0〜41 | 42 | cut | trackOut | 割当確定・未調査 |
| enter-02 | enter | 42〜83 | 42 | blurStagger | dither | 割当確定・未調査 |
| enter-03 | enter | 84〜124 | 41 | odometer | tyRubyDrop | 割当確定・未調査 |
| hold-01 | hold | 0〜25 | 26 | still | echoTrail | 割当確定・未調査 |
| hold-02 | hold | 26〜51 | 26 | glowFlicker | tyTrackStep | 割当確定・未調査 |
| exit-01 | exit | 0〜36 | 37 | cut | dissolve | 割当確定・未調査 |
| exit-02 | exit | 37〜72 | 36 | backspace | matrixOut | 割当確定・未調査 |
| exit-03 | exit | 73〜108 | 36 | tornadoOut | tyFoldVert | 割当確定・未調査 |
| decor-01 | decor | 0〜43 | 44 | brackets | lightLeak | 割当確定・未調査 |
| decor-02 | decor | 44〜86 | 43 | bokeh | indexTabs | 割当確定・未調査 |
| decor-03 | decor | 87〜129 | 43 | vines | tyBigPunct | 割当確定・未調査 |
| treat-01 | treat | 0〜30 | 31 | none | emphasisDots | 割当確定・未調査 |
| treat-02 | treat | 31〜61 | 31 | neonOutline | tyIndexSup | 割当確定・未調査 |
| bg-01 | bg | 0〜32 | 33 | none | tornPaper | 割当確定・未調査 |
| bg-02 | bg | 33〜65 | 33 | godRays | noiseField | 割当確定・未調査 |
| cam-01 | cam | 0〜35 | 36 | push | stepZoom | 割当確定・未調査 |
| fx-01 | fx | 0〜34 | 35 | chroma | negativeRing | 割当確定・未調査 |
| fx-02 | fx | 35〜68 | 34 | edgeDetect | splitSlide | 割当確定・未調査 |
| trans-01 | trans | 0〜26 | 27 | hrStaticCut | tyGridCells | 割当確定・未調査 |
| layout-special | layout（通常外） | 登録順外 | 2 | title | interlude | 割当確定・未調査 |

通常23単位/860件＋特殊1単位/2件。style/fontは除外。
各単位の出力先は`docs/remotion/effect-audits/results/<単位ID>.json`と同名の`.md`。
manifestに全出力pathを明記済み。statusは結果から導出し、JSON未作成は未調査。
2026-10-06の19完了時点では24単位/862件すべて未調査。
特殊2件の定義は`legacy/jizura/effects/core/layouts.ts`。通常外であることと位置を19で再確認した。
移植済み12件も担当範囲に含め、実装状態を別fieldにして分類全体の被覆を保つ。

## 開始方法

[単位別依頼文](effect-audits/REQUESTS.md)から担当1つを指定する。
開始前は`node scripts/validate-effect-audits.mjs`、担当JSONは`--init=<単位ID> --output=<担当JSON path>`で作る。
要約は[template](effect-audits/SUMMARY-TEMPLATE.md)を使う。
担当完了時は`node scripts/validate-effect-audits.mjs --slice=<単位ID> --require-complete`で確認する。
共通状態表への反映は結果を受け取る集約担当へ渡す。Graphify評価やサイト作成を待たない。

## 19の確定結果（2026-10-06）

旧案の件数・範囲・IDを変更せず、全860件＋特殊2件へ定義位置と固定担当を付与した。
旧15件精査/845件粗分類と12件移植済みはmanifestの履歴fieldで区別した。
機械照合はregistry/AST/source/schemaのみ。個別分類・依存graph・計測・描画は未実施。
