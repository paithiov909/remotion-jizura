# effect調査単位の案（タスク19で確定）

2026-10-04の通常registry fixtureを読むだけで作った割当案。精査結果ではない。
[19](19-effect-triage-workflow.md)で現行source/登録順を照合し、対象IDとsource位置を持つmanifestへ確定する。
[21](21-effect-audit.md)は確定manifestの単位IDを指定して実施する。

範囲のindexはfixtureのgroup内の**0始まり、両端含む**。各行最大50件。
group内で件数を均等に分け、末尾数件だけの調査スレッドが生じないようにした。
先頭/末尾のIDだけで担当を推測せず、19のmanifestで全IDを列挙する。
複雑な範囲は19で小分けし、親子単位を記録して二重割当を防ぐ。

| 単位ID | group | index範囲 | 件数 | 先頭ID | 末尾ID | 状態 |
| --- | --- | --- | ---: | --- | --- | --- |
| layout-01 | layout | 0〜45 | 46 | center | staircase | 割当案・未調査 |
| layout-02 | layout | 46〜91 | 46 | zigzag | depthStack | 割当案・未調査 |
| layout-03 | layout | 92〜137 | 46 | typeSpecimen | ribbon | 割当案・未調査 |
| layout-04 | layout | 138〜183 | 46 | pendulum | tyLineFocus | 割当案・未調査 |
| enter-01 | enter | 0〜41 | 42 | cut | trackOut | 割当案・未調査 |
| enter-02 | enter | 42〜83 | 42 | blurStagger | dither | 割当案・未調査 |
| enter-03 | enter | 84〜124 | 41 | odometer | tyRubyDrop | 割当案・未調査 |
| hold-01 | hold | 0〜25 | 26 | still | echoTrail | 割当案・未調査 |
| hold-02 | hold | 26〜51 | 26 | glowFlicker | tyTrackStep | 割当案・未調査 |
| exit-01 | exit | 0〜36 | 37 | cut | dissolve | 割当案・未調査 |
| exit-02 | exit | 37〜72 | 36 | backspace | matrixOut | 割当案・未調査 |
| exit-03 | exit | 73〜108 | 36 | tornadoOut | tyFoldVert | 割当案・未調査 |
| decor-01 | decor | 0〜43 | 44 | brackets | lightLeak | 割当案・未調査 |
| decor-02 | decor | 44〜86 | 43 | bokeh | indexTabs | 割当案・未調査 |
| decor-03 | decor | 87〜129 | 43 | vines | tyBigPunct | 割当案・未調査 |
| treat-01 | treat | 0〜30 | 31 | none | emphasisDots | 割当案・未調査 |
| treat-02 | treat | 31〜61 | 31 | neonOutline | tyIndexSup | 割当案・未調査 |
| bg-01 | bg | 0〜32 | 33 | none | tornPaper | 割当案・未調査 |
| bg-02 | bg | 33〜65 | 33 | godRays | noiseField | 割当案・未調査 |
| cam-01 | cam | 0〜35 | 36 | push | stepZoom | 割当案・未調査 |
| fx-01 | fx | 0〜34 | 35 | chroma | negativeRing | 割当案・未調査 |
| fx-02 | fx | 35〜68 | 34 | edgeDetect | splitSlide | 割当案・未調査 |
| trans-01 | trans | 0〜26 | 27 | hrStaticCut | tyGridCells | 割当案・未調査 |
| layout-special | layout（通常外） | 登録順外 | 2 | title | interlude | 割当案・未調査 |

通常23単位/860件＋特殊1単位/2件。style/fontは除外。
特殊2件の定義は`legacy/jizura/effects/core/layouts.ts`で今回確認した。
移植済み12件も担当範囲に含め、実装状態を別fieldにして分類全体の被覆を保つ。

## 依頼文の例

```text
タスク21のlayout-01を実施してください。
AGENTS.md、docs/remotion/MAINTENANCE-PLAN.md、19の結果、docs/remotion/21-effect-audit.md、
確定manifestのlayout-01を読み、指定IDだけを調査してください。
指定sliceの結果ファイルだけを編集し、実装・移植は行わないでください。
```
