# 小batchの実装・掲載を続ける手順

初回の分類・集約の根拠は[集約 #5](https://github.com/paithiov909/remotion-jizura/issues/5)、以後の選定と実装仕様・状態・結果は
[タスク26 #9](https://github.com/paithiov909/remotion-jizura/issues/9)、掲載状態・結果は
[タスク27 #10](https://github.com/paithiov909/remotion-jizura/issues/10)で管理する。
batchごとのIssueは任意。共通拡張は1能力単位のIssueへ分け、利用batchから参照する。
この文書は実行手順であり、対象一覧や進捗台帳はIssueに置く。

## 選定・実装・掲載を繰り返す

一巡は「次の少数batchを選定→指定batchを実装→技術完了した分を掲載」とする。
選定と実装は別の依頼で対象を固定する。掲載の完了を待たず、次の選定へ進める。
初回の全件集約と次batch準備を終えた#5はcloseでき、その後の移植完了を待たない。
以後の選定理由・仕様変更は#9の新コメントと台帳へ記録し、#5を反復作業のためにreopenしない。
#9/#10は反復作業の親Issueなので、個別batchの完了だけではcloseしない。
必要になれば継続選定用の親Issueを1つ設け、#9から選定記録へ参照を張る。

選定時は前回の実装結果・未解決条件・現在のsource・依存commitを読む。
技術完了したkeyと別batchで予約済みのkeyを照合し、重複選定を避ける。
低依存のA、完成した拡張で扱えるようになったB、Remotionの標準機能・拡張機構を利用するCを、
表現の追加効果、実装/検証負担、helper再利用、必要依存で比較する。
過去の主分類だけで現在の実装可否を確定せず、対象keyのsourceと能力を狭く再確認する。
毎巡全件を再監査する必要はない。元監査と集約補正は固定時点の記録として保持し、
新しい適応・分類判断・標準置換・統合を選ぶ場合は旧keyとの対応と差を新仕様へ残す。

選定依頼は候補batch数と新規共通拡張の上限を明示する（例：3batch、1能力）。
共通拡張は具体的な利用effectと固定少数の受入/回帰を決めてから起こす。
仕様が確定し前提を満たすものを`ready`、前提未完了を`blocked`とする。
公開境界・適応・検証条件などが未確定の候補は調査対象として記録し、実装台帳の`ready`へ入れない。
指定batchの実装が終わっても、同じ実装依頼で未指定候補を選定・追加しない。

次の選定を依頼する例：

```text
次の移植batchを最大3つ選定してください。実装・renderは行いません。
Issue #5の集約、#9の最新台帳、前回の実装結果と現在のsourceを参照してください。
各batchは3〜6件程度、複雑なものは1件とし、
表現の追加効果、実装・検証負担、既存helperの再利用を比較してください。
新規の共通拡張は最大1能力まで具体化してください。
対象key、適応、公開境界、params、依存、検証・完了条件と選定理由を
#9の仕様コメントと台帳へ記録してください。
開始できるものをready、前提未完了をblockedとし、未確定候補は狭い追加調査へ残してください。
```

## 仕様と台帳

選定担当は#9へ仕様コメントを投稿し、permalinkを台帳から参照する。
1batchは3〜6件程度、複雑なものは1件。batchIDは公開factory名、catalog key、harnessの
`--batch`値とは別。まだ存在しないselectorを実行しない。
仕様には次を記入する。

- batchID、全対象key、監査slice/Issue、source revisionと定義file/symbol/行範囲。
- 原型の特徴、意図した適応、公開境界、paramsの意味/default/範囲、seed・時計の責務。
- helperと共通拡張Issue、依存を満たすcommit/PRと受入検査。依存なしも明記する。
- 個別case・式/geometry/端点/描画条件、固定少数の共通回帰、技術完了条件。
- 掲載group/ID、固定demo入力、単独/組み合わせ、媒体方式と掲載引継ぎ条件。

| batchID / 仕様 | 全対象key | dependsOn / 受入commit | 実装 | 掲載 | 結果・次作業 |
| --- | --- | --- | --- | --- | --- |
| 安定IDとpermalink | 省略しない | なし、または拡張Issueとcommit | ready / working / blocked / technical-complete | not-started / intake-ready / working / listed-awaiting-publish / published | 結果permalink・PR・未解決条件 |

実装台帳は#9、掲載台帳は#10を正とする。仕様変更は新コメントと理由を残し、参照を差し替える。
更新ごとにbatchIDと全keyを記録する。片方の完了で他方を自動完了にしない。
技術完了は#10の`intake-ready`へ渡す。公開URLがない掲載完了は`listed-awaiting-publish`とする。
再実装では旧掲載revisionと新revisionの掲載待ちを区別する。

## 複数batchを指定する

通常の依頼でもCodexの`/goal`で継続する依頼でも、stage、順序付きbatchID一覧、件数上限、
共通拡張を実装する権限、終了条件を固定する。一つの実行は26または27の一方を担当する。
次の依頼で他方を指定できる。未指定batchの追加、全候補の自動選定、B/Cの全拡張先行実装は行わない。

依頼文の例（山括弧内を実在するID・permalinkへ置き換える）：

```text
タスク26をBATCH-WORKFLOW.mdに従って進めてください。
対象は順に <batch-A>, <batch-B> の2batchだけ、仕様は <仕様permalink>。
共通拡張の実装は今回の範囲に含めません。
各batchを個別検証・agent目視・#9への結果記録・#10への掲載引継ぎまで完了し、
一つ終えてから次へ進んでください。サイト掲載は実施しません。
前提不足は具体的な不足と次作業を記録し、指定済みの独立batchがあれば進めてください。
指定batchがすべて技術完了した時点で終了してください。
```

```text
タスク27をBATCH-WORKFLOW.mdに従って進めてください。
対象は <batch-A>, <batch-B> の掲載引継ぎpermalinkにあるkeyだけ。
各batchの媒体生成・site検査・#10への結果記録まで順次進めてください。
公開はタスク25で許可された経路と範囲に従ってください。
公開経路が未提供の場合は掲載済み・公開待ちを終了条件としてください。
```

再開時は最新のIssue台帳・結果、実装commit、checkoutの差分を読む。前提Issueがclosedでも
必要APIと検査がcheckoutにあることを確かめる。失敗を成功扱いせず、独立対象の完了と
全指定対象の完了を分ける。継続機能の利用で終了条件を緩めない。
技術完了、PRのmerge、掲載は別状態。依存先PRのmerge状態と受入commitを確認し、
次batchは必要な変更を取り込んだcommitを起点にする。
依存PRを先に取り込む構成で進める場合は、基点commitとPRの依存関係を明示して記録する。

## タスク26：一つずつ実装する

1. [PORTING](PORTING.md)、[TESTING](TESTING.md)、対象reference/sourceを読む。
   Aは共通拡張不要という条件付きsource判断で、公開custom callbackだけでの実装可否、
   移植済み・描画済みとは別。原型と適応が両立しなければ狭い追加調査へ戻し、未調査をDへ移さない。
2. 未完了の共通拡張がある対象を`blocked`とし、必要Issue/API/検査を記録する。
   拡張が今回明示された範囲にあれば、拡張単位を別の変更・受入記録として完了してから戻る。
3. factory・型・検証・export・package metadata/referenceとfocused caseを追加し、selector一覧にも登録する。
   公開名は指定batch内で確定する。自動選択の追加は仕様が明記した場合だけ。
   通常checkは軽い利用可能性と共通契約、固有式/実font/PNGは対象指定の個別検証へ置く。
4. `npm run check`、描画0枚の`npm run check:consumer`、対象Node個別検証と描画harnessを順に実行する。
   core変更時は指定された固定少数の共通renderer回帰とlegacy/spike確認も行う。
   `--list`/`--plan`で対象を確かめ、無関係な全effect描画を走らせない。
5. PNGと動画の採取frame列を担当者が見て、式/実font/描画/consumer/目視の証拠を分ける。
   alpha/clear、逆seek・再mount・cache再生成、短Cut、seed/params端点、意図した差を確認する。
   既知の[課題 #11](https://github.com/paithiov909/remotion-jizura/issues/11)を許容差やbaseline更新で隠さない。
6. [記録template](PORT-REVIEW-TEMPLATE.md)で#9へ結果を投稿し、台帳を更新する。
   #10へbatchID・全key・実装commit・公開import・metadata/reference・固定demoコード/入力・
   検査commands/result path・制約・agent目視範囲を引き継ぐ。人間の任意確認や掲載完成は待たず終了できる。

旧監査manifestは旧/current sourceの固定snapshotを含む。current source変更後に過去の全体validatorが
source不一致を報告することはあり得る。旧manifest/hash/schemaや元の監査結果を上書きして通さない。
原監査の再検査・restoreは固定sourceが一致するcheckoutで行い、新実装状態はIssueと実装commitで追跡する。
新snapshotが必要なら別versionとして設計する。

## タスク27：技術完了した対象を掲載する

1. #10の引継ぎと実装commitを照合し、公開importと現行metadataを読む。
   未完了対象の媒体を先行生成しない。
2. [siteガイド](../../site/README.md)に従い日英説明、固定scalar入力/seed/font/時間/寸法、
   表示コード、単独/組み合わせ、権利情報を登録する。自然言語用途タグは追加しない。
3. `site:check`→対象key指定の`site:media`→`site:build`→`site:test`を順に実行する。
   `site:test`は直近build全体のブラウザ検査で、key selectorはない。
   共通source変更で対象外媒体も失効した場合はkeyと必要な再生成範囲を記録する。
   旧検証artifactを公開媒体へ自動採用せず、原型比較や全effect検証を掲載のために再実行しない。
4. 一覧/詳細/コード/検索/再生/共有URLを確認する。公開可能なら#8の許可された経路で実URLを確認する。
   未提供なら掲載済み・公開待ちとする。package変更なしならpackage全検査は不要。
5. #10へbatchID・全key・commands・結果・ブラウザ確認範囲・URL/公開待ち・制約を記録する。
   描画/API問題は入力/frameを添えて個別修正へ渡し、無関係なcoreを同時修正しない。

16GB hostではheavy Chrome・render・buildを重ねず、render concurrencyを明示する。
複数batchでも一つずつ実行し、同時に所有するbrowserは1つとする。
