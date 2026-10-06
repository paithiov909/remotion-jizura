# テキストとparseLines

[API入口](API.md)。公開型：`TextRange`、`ParsedChunk`、`ParseLinesOptions`。
`parseLines(raw: string, options?: ParseLinesOptions): readonly ParsedChunk[]`はDOM不要。
時間・seed・音声情報を生成せず、本文と強調範囲、行内の出力位置を返す。

### 正規化と構造

1. `raw`は文字列のみ。CRLFと単独CRをLFへ変換する。Unicode正規化は行わない。
   孤立surrogateと、LF・TAB以外のC0制御文字はエラー。
2. 入力行の番号は先頭空行を含む **0始まり**。各行をtrimし、空行を無視する。
   空行による時間・gap・間奏は作らない。
3. エスケープと強調を読み、本文と範囲を作る。本文の横方向空白の連続
   （TAB・全角空白等、正規表現 `\s` のうちLF以外）はASCII空白1個へまとめ、
   各Cutの前後をtrimする。範囲もこの正規化後の本文へ写像する。
4. `source.lineText`はその行の正規化済み本文。強調マーカーを除き、
   手動境界は空白を加えず除く（境界前後に実在する空白は通常の正規化対象）。
   `source.cut`は行内の0始まり出力順。sourceの位置は元の文字offsetではない。
5. emphasisのstart/endはCut本文の **Unicode code point** 単位の半開区間。
   空・重複・範囲外は禁止、隣接範囲は統合する。分割で強調が跨がる場合は各Cutへ
   交差範囲を写像する。繰り返す同じ語のうち、マークした出現だけが強調される。

`ParsedChunk`を直接渡す場合も同じ形と範囲を検証する。本文・lineTextは正規化済みで、
line/cutは非負safe integer。既に本文なので再度 `/` や `*` を構文として読まない。
単一Cutの文字列は同じ空白・強調・エスケープ規則で読むが、LFはCut内の改行として残す。
文字列Cutの非エスケープ `/` はエラー（分割したい場合はparseLinesを使う）。
構造化textとlineTextもLFを許す。全行が空白だけのCutはエラー。
Cut文字列にはsourceを付けず、内部のlineTextは自分の本文とする。

### 構文と分割

- `\*`、`\/`、`\\`だけをエスケープとして許す。不明なescape・末尾の `\` はエラー。
  JS/TSの文字列リテラルでは、parserへ渡すbackslash自体のエスケープが別途必要。
- `*…*`は空でない強調。ネスト・未閉鎖・空強調 `**`・空白だけの強調はエラー。
  強調はparseLinesの行/LFを跨げない。`*希望/朝*`は許し、両Cutの本文を強調する。
  手動境界を跨ぐ強調も、本文正規化後に空ならエラー。
- 非エスケープ `/`がある行は、それを唯一のCut境界とする。各部分を再自動分割しない。
  `/朝`、`朝/`、`朝//夜`、`朝/ /夜`は空Cutとしてエラー。
- `numCuts`の既定は `"auto"`。数値指定は現在も **非対応** とし、公開型はautoのみ。
  型を通らない入力も実行時に `E_NUM_CUTS` とする。正数でも受理しない。
  手動境界と各行の数値割当の相互作用を持ち込まず、まずautoを実装する。
- autoは既存[planner](../../legacy/jizura/engine/planner.ts)の `segments` の **script分類fallback** と
  `chunkText` を移植する。`Intl.Segmenter`は呼ばない。`segType`、utilの文字分類、
  漢字→ひらがな継続条件、chunkの結合、長いchunkの分割、末尾1文字の結合を保持する。
  長いchunkの `splitLines` は[layouts](../../legacy/jizura/effects/core/layouts.ts)の同関数とLatin判定を使う。
  `phraseChunks`は適用しない。実装をパッケージ内へ分離し、本文へのoffsetを保持する。
  chunk境界の空白は捨て、chunk内部は正規化済み空白を保持する。
  新parserはLRC・BPM・コメント・metadata・`|`注釈・末尾 `!`・間奏構文を認識しない。
  `#`、`[ti:...]`、`!`等は本文として残る。
- 最大は入力全体100000 code points、1出力Cut10000 code points、1Scene/parse結果1000Cut。
  超過はエラー。長い手動Cutを勝手に切り直さない。空入力は `[]`。

Intl/ICUの辞書差を避け、autoを本文だけの関数にするためfallbackを固定した。
これは旧ブラウザのIntl有効時との意図的な差で、旧parserとの全結果一致を要求しない。
code point処理は旧textと一致するが、結合文字・ZWJ絵文字をgraphemeとして扱う保証はない。
Unicode全文字の組版・禁則・双方向処理は対応範囲外。

### 正確な返却例

先頭と末尾にLFがあるテンプレートリテラル（先頭と末尾にLFあり）について、
`parseLines("\n新しい/朝が来た\n*希望*の朝だ\n", {numCuts: "auto"})`の期待値は：

```json
[
  {"text":"新しい","emphasis":[],"source":{"line":1,"cut":0,"lineText":"新しい朝が来た"}},
  {"text":"朝が来た","emphasis":[],"source":{"line":1,"cut":1,"lineText":"新しい朝が来た"}},
  {"text":"希望の朝だ","emphasis":[{"start":0,"end":2}],"source":{"line":2,"cut":0,"lineText":"希望の朝だ"}}
]
```

fallbackのsegmentは2行目について `希望の`・`朝だ`、chunkTextの漢字chunk結合で
5 code pointsの `希望の朝だ` が1Cutになる。先頭LFを省けばsource.lineは0・1になる。
`parseLines("*朝/夜*")`は `朝` と `夜` の2Cut、それぞれemphasis `[0,1)`。
エスケープしたslashを含む `朝\/夜` は `朝/` と `夜` の2Cut（manualではなくauto分割）。

型の形：

```ts
type TextRange = Readonly<{start: number; end: number}>;
type ParsedChunk = Readonly<{
  text: string;
  emphasis: readonly TextRange[];
  source: Readonly<{line: number; cut: number; lineText: string}>;
}>;
type ParseLinesOptions = Readonly<{numCuts?: 'auto'}>;
```

分割の参照アルゴリズムとの対応・受け入れ例は
[旧APIの記録](API-HISTORY.md#テキストとparser)。現在の公開型は[src/types.ts](../../src/types.ts)。
