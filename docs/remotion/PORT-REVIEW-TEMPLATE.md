# 移植・技術検証記録template

[共通手順](PORTING.md)で採取したrunに対応する記録。IssueコメントまたはPR本文へコピーして記入し、結果文書をリポジトリに追加しない。技術完了、担当者の目視、
掲載依頼/掲載完了、任意の後日feedbackを分離する。人間の回答・baseline採用・サイトの完成は
実装完了gateにしない。該当しない項目は理由、未実施項目は未確認と書く。
新runのhandoff.jsonはこの記録への入口で、成功runだけで移植全体を自動完了にしない。

## 対象・入力

- effect group/ID、公表名、source/参照source：
- 原型の特徴、適応の理由と影響：
- case ID / case.json / input.json / run絶対path：
- frame/区間、seed、解決params、font hash、サイズ/fps/motionFps/backend：

## 実装・技術検証

- 状態：未実施 / 失敗 / 成功（command・日付・result.json）：
- 型/契約、不正入力：
- seek、再mount、cache再生成、並列render：
- 描画成立（anchor、alpha、clear、geometry診断とその限界）：
- 旧source参考：adapter補正、画素差、説明できた/未分離の差：
- 新実装回帰：比較先、同環境/入力、raw差、candidate/採用済み：
- 別条件評価：条件の差。回帰比較と混同しない：
- 生成PNG/動画/JSON：動画成立・lossy差と画素一致を区別：

## 担当agentの目視

- 状態：未確認 / PNG確認 / 動画採取frame列確認 / 連続再生確認：
- artifactとcase/frame、読める範囲、原型の特徴、動き/強調/組み合わせ：
- 意図したはみ出し/不可視、clip/可読性の懸念：
- 局所変更・復元で分かったこと：

## 任意の回帰基準記録

- 状態：candidate / 採用 / 不採用。採取だけで採用にしない：
- 採用者/理由/条件/参照artifact（source fixtureが必要なら出所/採取条件）：
- 未確認条件、制約、次の作業・担当Issue：

## 技術完了の判断

- batchID / 全対象key / source revision / 実装commit / 担当Issue・仕様permalink / 実装状態：未実施・失敗・技術完了：
- 共通拡張Issue / 受入commit・検査 / 依存なし：
- 原型の特徴と意図した適応、必要な検証の成立、残る制約と判断理由：
- 通常check/公開consumerと対象指定の固有検証command・日時・秒数・結果path：
- agent目視範囲と未確認条件（人間の確認待ちは設けない）：

## 掲載Issueへの引継ぎ

- 掲載状態：未着手 / 引継ぎ済み / 掲載済み・公開待ち / 公開済み。掲載担当Issue・batchID・全key・実装結果permalink：
- effect group/ID/公開import、package metadata/reference/source位置：
- 表現の説明、scalar固定入力/seed/時間/font hash/寸法/fps、最小demoコード：
- 単独/組み合わせの意図、実行要件・意図した差・clip等の制約：
- 個別command/result/参考PNG・動画。検証媒体は公開assetへ自動採用しない：
- 次の作業と未確認条件。依頼情報を引き継いだら実装作業は終了できる：

## 任意の後日feedback

- 状態：なし / 別issueあり。issueと対象effect・必要な修正scope：
- feedbackの有無で上記の技術完了状態を書き換えない。新修正は別作業として判断する：
