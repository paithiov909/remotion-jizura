<a id="入力エラーとフォント診断"></a>
<a id="errors-reference"></a>

# Input errors and font diagnostics

[API entry](API.md). Import `JizuraError` from the [public entry](../../src/index.ts).
Read its class and exact fields in [error.ts](../../src/core/error.ts).

<a id="エラー契約"></a>
<a id="error-contract"></a>

## Error contract and order

`JizuraError extends Error` carries readonly code and path strings.
Synchronous input errors throw during parsing, factory creation, or Scene resolution.
Asynchronous font failures use the same code/path contract, appear in preview, and fail export.
Message wording in English or Japanese is not fixed.
Paths include `raw`, `options.numCuts`, `children[2]`, and `cuts[0].decor[1].params.v`.

For multiple invalid inputs, the library reports the first error in this order:
Scene, children, Cuts in declaration order, time collection, then fonts and measurement.
Within a Cut, the order is text, numbers and seed, font and Style, then effects.
Effects use layout, enter, exit, hold, decor, treat, bg, cam, fx, then trans order.
All input validation that needs no fonts finishes before asynchronous resources start.

| Code | Input or failure |
| --- | --- |
| E_INPUT | Invalid types, missing required values, unknown keys, exceeded limits, or missing Scene context |
| E_TEXT | Invalid syntax, escapes, Unicode, emphasis ranges, or empty Cuts |
| E_NUM_CUTS | A value other than auto |
| E_CHILD | Unsupported children or a Cut outside a Scene |
| E_NUMBER | Invalid frames, seeds, dimensions, fps, or other numeric input |
| E_TIMING | Mixed timing modes, overlap, out-of-range intervals, insufficient frames, or exceeded enter/exit budgets |
| E_EFFECT | Unsupported IDs or groups, group mismatch, invalid parameters or disabling, or invalid custom callback output |
| E_STYLE | Invalid font, Style, or color shape before loading |
| E_FONT | Missing faces, load failures, conflicts, or timeouts |

Invalid [sliceGlitch configuration](REFERENCE-IMAGE.md) and [searchEffects queries](REFERENCE-CATALOG.md#catalog-search) throw TypeError.
They do not guarantee JizuraError code or path fields.
Use code and path for error handling instead of matching message text.

<a id="font-diagnostics"></a>

## Diagnose font failures

An E_FONT message includes the affected Cut path, family, weight, style, input source, and resolved URL.
The original browser error remains in cause.
A NetworkError alone does not establish an HTTP 404 response.
The timeout is 15 seconds. The Scene does not hide failures with fallback drawing.

Make sure that the URL returns a valid font.
For a local font, make sure that the file exists in the public directory.
For a remote font, make sure that the server permits CORS.
Match `staticFile()` filenames to the Remotion `--public-dir` argument.
That directory is relative to the workspace where the command runs.

If src is omitted, register the matching face before preparing the Scene.
Do not register different sources for the same family, weight, and style.
Use the [development font and preview procedure](DEVELOPMENT.md#比較フォントとpreview) for repository examples.
