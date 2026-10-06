# 入力エラーとフォント診断

[API入口](API.md)。

## エラー契約

`JizuraError extends Error`にreadonly `code: string`、`path: string`を持たせる。
同期入力エラーはparse/factory/Sceneの解決時にthrow、font等の非同期失敗も同じcode/pathで
previewへ表示し書き出しを失敗させる。messageの日本語/英語文言は固定しない。
pathは `raw`、`options.numCuts`、`children[2]`、`cuts[0].decor[1].params.v` 等。
複数不正はこの順で最初を報告：Scene→children→Cut（宣言順）→時間集合→font/計測。
Cut内はtext→数値/seed→font/Style→effect（layout, enter, exit, hold, decor, treat, bg, cam, fx, trans）。
フォント不要の全検証を済ませてから非同期資源を開始する。

| code | 対象 |
| --- | --- |
| E_INPUT | 不正型、必須値欠損、未知key、上限超過、Scene contextなし |
| E_TEXT | 不正構文/escape/Unicode/強調範囲、空Cut |
| E_NUM_CUTS | auto以外 |
| E_CHILD | 非対応children、Scene外Cut |
| E_NUMBER | frame/seed/サイズ/fps等の不正数値 |
| E_TIMING | モード混在、重複、範囲外、不足frame、入退場予算超過 |
| E_EFFECT | 未対応ID/group、group不一致、不正parameter/無効化 |
| E_STYLE | 不正font/Style/色（ロード前の形検証） |
| E_FONT | face未登録/load失敗/競合/timeout |

`JizuraError`はroot entryからimportする。独自callbackの不正出力もE_EFFECT。
[sliceGlitch](REFERENCE-IMAGE.md)の不正optionsと[searchEffects](REFERENCE-CATALOG.md)の
不正queryはTypeErrorで、JizuraError.code/pathを持つ保証はない。

E_FONTのmessageは影響するCut path、family/weight/style、入力srcと解決URLを含む。
元のbrowser errorはcauseへ残す。NetworkErrorだけでHTTP404とは断定しない。
URLが有効なfontを返すか、public directoryにfileがあるか、remote serverがCORSを許すかを確認する。
Remotionでは`staticFile()`のfile名と`--public-dir`を合わせる。
`--public-dir`はcommand実行workspaceからの相対path。src省略なら一致するfaceを先に登録する。
同family/weight/styleに別srcを登録しない。timeoutは15秒で、失敗を隠したfallback描画は行わない。
リポジトリ例のfont取得とStudio起動は[開発ガイド](DEVELOPMENT.md#比較フォントとpreview)。
