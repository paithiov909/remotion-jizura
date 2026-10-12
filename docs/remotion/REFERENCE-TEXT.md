<a id="テキストとparselines"></a>
<a id="text-reference"></a>

# Text and parseLines

[API entry](API.md). Read the public text types in [types.ts](../../src/types.ts)
and the `parseLines()` signature in [text.ts](../../src/core/text.ts).
The parser needs no DOM. It returns text, emphasis ranges, and source positions.
It creates no timing, seeds, or audio data.

<a id="正規化と構造"></a>
<a id="text-normalization"></a>

## Normalization and structured input

`raw` must be a string. CRLF and standalone CR become LF.
The parser does not normalize Unicode.
Unpaired surrogates and C0 control characters other than LF and TAB cause errors.
Input line numbers start at 0 and include leading empty lines.
The parser trims each line and ignores empty lines without creating time gaps or interludes.

The parser reads escapes and emphasis, then normalizes body text.
Runs of horizontal whitespace become one ASCII space, and each Cut is trimmed.
Horizontal whitespace includes TAB and full-width spaces matched by `\s`, except LF.
Emphasis ranges map to this normalized text.

`source.lineText` is the normalized body of the source line.
Emphasis markers and manual boundaries are removed.
A removed boundary adds no space. Existing spaces around it follow the normal whitespace rules.
`source.cut` is the zero-based output index within that line.
Source positions are not original character offsets.

Emphasis uses half-open start/end ranges in Unicode code points.
A code point is one Unicode character value.
Empty, overlapping, and out-of-range emphasis ranges cause errors. Adjacent ranges merge.
If a split crosses emphasis, each Cut receives its intersection with the range.
Only marked occurrences receive emphasis, even when the same word repeats.

A direct `ParsedChunk` must satisfy the same shape and range rules.
Its text and lineText must already be normalized.
Line and cut indices must be nonnegative safe integers.
The library does not parse `/` or `*` again in structured text.

A direct Cut string uses the same whitespace, emphasis, and escape rules, but preserves LF as line breaks within the Cut.
An unescaped `/` in that string causes an error. Use `parseLines()` to split into Cuts.
Structured text and lineText also accept LF.
A Cut with only whitespace causes an error.
Direct string Cuts have no source record and use their own body as internal lineText.

<a id="構文と分割"></a>
<a id="text-syntax"></a>

## Syntax and splitting

Only `\*`, `\/`, and `\\` are valid escapes.
Unknown escapes and a trailing `\` cause errors.
In a JS or TS string literal, escape the backslash separately before passing it to the parser.

`*…*` marks nonempty emphasis.
Nested, unclosed, empty `**`, and whitespace-only emphasis cause errors.
Emphasis cannot cross an LF input line.
`*希望/朝*` is valid and emphasizes both output Cuts.
Emphasis across a manual boundary must still contain text after normalization.

If a line contains an unescaped `/`, these slashes are its only Cut boundaries.
The parser does not split those parts automatically again.
`/朝`, `朝/`, `朝//夜`, and `朝/ /夜` cause empty-Cut errors.
`numCuts` defaults to `"auto"` and accepts only auto.
Numeric values cause `E_NUM_CUTS`, including positive values passed around the public type.

Auto splitting uses the fixed script-classification fallback and chunk rules in
[scripts.ts](../../src/core/scripts.ts) and [text.ts](../../src/core/text.ts).
It does not call `Intl.Segmenter` or apply `phraseChunks`.
It preserves script classification, Kanji-to-hiragana continuation, chunk merging, long-chunk splitting, and final single-character merging.
Long chunks use the adapted `splitLines` and Latin classification.
Spaces at chunk boundaries are discarded. Normalized spaces inside chunks remain.

The parser does not interpret LRC, BPM, comments, metadata, `|` annotations, trailing `!`, or interlude syntax.
`#`, `[ti:...]`, and `!` remain body text.
Limits are 100000 code points for all input, 10000 per Cut, and 1000 Cuts per Scene or parser result.
Excess input causes an error. Long manual Cuts are not split again to fit limits.
Empty input returns `[]`.

The fixed fallback avoids Intl/ICU dictionary differences.
Its output intentionally differs from legacy parsing with Intl enabled.
Code-point processing does not guarantee grapheme treatment of combining characters or ZWJ emoji.
Full Unicode layout, line-breaking restrictions, and bidirectional layout remain unsupported.

<a id="正確な返却例"></a>
<a id="text-output"></a>

## Exact output example

This input starts and ends with LF:
`parseLines("\n新しい/朝が来た\n*希望*の朝だ\n", {numCuts: "auto"})`.
Its output is:

```json
[
  {"text":"新しい","emphasis":[],"source":{"line":1,"cut":0,"lineText":"新しい朝が来た"}},
  {"text":"朝が来た","emphasis":[],"source":{"line":1,"cut":1,"lineText":"新しい朝が来た"}},
  {"text":"希望の朝だ","emphasis":[{"start":0,"end":2}],"source":{"line":2,"cut":0,"lineText":"希望の朝だ"}}
]
```

The second nonempty line has fallback segments `希望の` and `朝だ`.
Kanji chunk merging produces one five-code-point Cut, `希望の朝だ`.
Without the leading LF, source.line values become 0 and 1.
`parseLines("*朝/夜*")` returns `朝` and `夜`, each with emphasis `[0,1)`.
An escaped slash in `朝\/夜` produces `朝/` and `夜` through auto splitting, not manual splitting.
Read the exact returned fields in [ParsedChunk and TextRange](../../src/types.ts).
