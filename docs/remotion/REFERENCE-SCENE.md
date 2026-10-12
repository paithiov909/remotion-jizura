<a id="scenecut時間フォントとstyle"></a>
<a id="scene-reference"></a>

# Scene, Cut, time, fonts, and Style

[API entry](API.md). Read the prop shapes and public types in [types.ts](../../src/types.ts).
A `Seed` is an integer from 0 to 4294967295. Zero is valid.
A `Color` accepts only #RGB or #RRGGBB and resolves to #RRGGBB.

<a id="sceneと宣言収集"></a>
<a id="scene-collection"></a>

## Scene and Cut declarations

Use a Scene inside a Remotion Composition or Player. A Scene requires the Remotion context.
`durationInFrames` is the required Scene length. The Composition does not supply it.
Omitted width and height come from `useVideoConfig()`. The same context supplies fps.
Width, height, and duration must be positive safe integers. Fps must be positive and finite.
The default Scene seed is 20260922.

A Scene accepts direct `JizuraCut` declarations, nested arrays, and Fragments.
It collects them in depth-first order and ignores `null`, `undefined`, and booleans.
Strings, numbers, DOM elements, Sequences, portals, and arbitrary components cause errors.
A Fragment accepts only children and a React key. Keys do not affect time or seeds.
Omitted children, empty arrays, and empty Fragments produce an empty Scene.

A Cut declares input. It creates no Canvas or DOM output and accepts no children.
A Cut outside a Scene causes an error.
Create Cut arrays in caller code instead of placing components that return Cuts inside a Scene.
Each Scene owns one output Canvas and independent drawing services.
Outside its interval, it clears the Canvas, including the base background.
It does not extend itself or change Composition or Sequence durations.

`useCurrentFrame()` supplies the local frame from an outer Sequence.
The Scene uses this value directly and does not add the Sequence start again.
See the Remotion [Sequence](https://www.remotion.dev/docs/sequence) and
[frame](https://www.remotion.dev/docs/use-current-frame) contracts.
Existing integration evidence covers normal speed and integer frames.
Speed changes, trimming, and looping remain outside that evidence.

<a id="時間配分とframe評価"></a>
<a id="timing"></a>

## Time allocation and frame evaluation

Frame inputs must be safe integers. `from` must be nonnegative, and Scene and Cut durations must be at least 1.
NaN, Infinity, fractions, strings, negative inputs, zero durations, and sums beyond the safe integer limit cause errors.

If every Cut omits `from`, placement is sequential.
The library first reserves explicit durations.
It divides the remaining frames evenly among Cuts with omitted durations.
It assigns remainder frames to those Cuts in declaration order, then places all Cuts in declaration order.
Each omitted duration needs at least 1 frame.
If every duration is explicit, unused frames remain as a trailing gap.

If any Cut supplies `from`, every Cut must supply both `from` and `durationInFrames`.
Declarations can use any time order.
The plan sorts Cuts by start frame and retains the original declaration index for seed resolution.
Each interval `[from, from + duration)` must fit inside the Scene and must not overlap another Cut.
An end frame can equal the next start frame.
Leading, internal, and trailing gaps show only the base background.
An empty Scene also shows only the base background within its interval.

Scene and Cut intervals are half-open: the start is included, and the end is excluded.
The last active frame is `end - 1`.
Cut selection uses integer frames before motion time is quantized.

<a id="enterholdexit"></a>
<a id="phases"></a>

### Enter, hold, and exit phases

Let D be the Cut duration in frames and F be fps.
The library converts seconds with `Math.round(seconds * F)`.
An enabled automatic phase starts with a candidate of at least 1 frame:

- Enter: `max(1, round(clamp((D/F)*0.36, 0.12, 0.6)*F))`.
- Exit: `max(1, round(clamp((D/F)*0.38, 0.25, 0.7)*F))`.
- Disabled phases: 0 frames.

`enterDurationInFrames` and `exitDurationInFrames` accept explicit nonnegative safe integers.
A null effect accepts only an omitted duration or 0.
An explicit 0 retains the effect ID but skips that phase.
The enter and exit budget is D-1, which leaves one frame at rest without motion quantization.

The library reserves explicit phase durations without changing them.
An explicit sum above D-1 causes an error.
If automatic durations exceed the remaining budget, the library reduces them in proportion.
It floors each share and assigns remainder frames by descending fractional share.
Ties use enter before exit. Reduced automatic durations can be 0.
For D=1, both automatic durations are 0, and text appears for one frame.

Let l be the Cut-local frame, `t=l/F`, `dur=D/F`, `inDur=enterFrames/F`, and `outDur=exitFrames/F`.
With clamp restricted to 0..1, phase values are:

- `pIn = inDur === 0 ? 1 : clamp(t/inDur)`.
- `pOut = outDur === 0 ? 0 : clamp((t-outStart)/outDur)`, where `outStart=(D-exitFrames)/F`.
- `holdAmount = clamp((t-inDur*0.85)/0.25)*(1-pOut)`.

The renderer computes `outStart` from frames before converting to seconds to keep the exact exit-start frame at `pOut=0`.
Enter runs while its duration is positive and `pIn<1`.
Exit runs while its duration is positive and `pOut>0`.
Hold uses strength, not linear progress, and runs when its effect exists and `holdAmount>0`.
No extra frame with `pOut=1` is drawn. At the end, text and decorations disappear together.

The renderer applies enter, hold, then exit to a fresh copy of each item on every frame.
Transforms do not accumulate across frames.
Integer timing and the frame at rest replace the legacy planner's seconds and 0.92 duration cap.
Short Cuts do not guarantee a complete decoration entrance because decorations retain their own timing.

<a id="コマ打ち"></a>
<a id="motion-clock"></a>

### Motion quantization

`motionFps` defaults to `null`, which evaluates motion on every frame.
A supplied value must be finite, positive, and no greater than F.
For motion on twos in a 24fps Composition, use `motionFps={12}`.

The Scene selects the Cut with the original integer frame.
It then quantizes only Cut-local seconds to `floor((l/F)*motionFps + 1e-6)/motionFps`.
The drawing clocks `lt` and `ltb` use these seconds.
The step clock is `floor(t*24 + 1e-6)`, with t after quantization.
With null, `t=l/F`. Integer interval boundaries use no floating-point epsilon.

This differs from the legacy renderer's global quantization, Cut selection, and flicker clock capped at 24Hz.
Short Cuts can repeat poses or show no visible entrance under quantization.
The Scene still stops drawing the previous Cut at its end boundary.

<a id="フォントとstyle"></a>
<a id="fonts-style"></a>

## Fonts and Style

Read `FontSpec` and `JizuraStyle` in [public types](../../src/types.ts).
They describe drawing input, not CSS properties.
The resolved forms are [ResolvedFont and ResolvedStyle](../../src/core/style.ts).
These types describe callback and inspection data. They do not provide an API to modify the internal plan.

<a id="フォントと計測"></a>
<a id="font-measurement"></a>

### Font preparation and text measurement

`family` names one font family. After trimming, it must be nonempty.
Commas, quotes, backslashes, and control characters are invalid.
Weight is an integer from 1 to 1000, with default 700.
Style accepts normal or italic, with default normal.
The omitted font resolves to `{family: "Noto Sans JP", weight: 700, style: "normal"}`.
The package does not bundle fonts or download them automatically.

Register a matching FontFace or @font-face in caller code, or supply `src`.
`src` accepts a nonempty URL, including a relative URL resolved against `document.baseURI`.
It accepts the result of Remotion `staticFile()`.
Different sources for the same family, weight, and style cause a conflict.
Asynchronous loads of the same resource can be shared.

The Scene waits for the exact face to exist and load before measuring text.
`document.fonts.check()` alone does not establish that the requested face loaded.
Missing faces, failed loads, conflicts, and a 15-second timeout cause `E_FONT`.
The Scene does not continue with fallback measurement after these failures.
It cannot detect fallback for glyphs missing from a loaded font.
For comparisons, use a fixed face that contains the comparison text.

`Cut.font` replaces the whole Scene font.
It requires family and uses default weight and style when omitted.
It does not inherit the Scene source.
Style merges palette keys individually.
Other defined Cut Style keys override Scene keys, then defaults apply.
`undefined` means missing. Null and unknown keys cause errors. Explicit 0 and false remain explicit values where accepted.

The default palette is bg/ink=#111111, fg=#FFFFFF, sub=#B8B8B8, accent=#F5A50C, accent2=#16F4D4, and dim=#333333.
`fontSize` is a positive finite upper limit in design pixels.
A design pixel is a unit in the Canvas resolution.
`track` is finite from 0 to 1 em. An em is relative to the font size.
`lead` is finite from 0.5 to 4 em, with default 1.2.
`emphasisColor` defaults to the final palette accent.

Font and Style resolve before measurement.
For layout-specific fitting and track precedence, read the [effect definitions](REFERENCE-EFFECTS.md#effect-facts).
Cut `palette.bg` supports decoration color decisions and does not replace the Scene base background.
Emphasis changes glyph fill color only. It does not change size, font, timing, seed, or selection weights.
See [font diagnostics](REFERENCE-ERRORS.md#font-diagnostics) for repair steps.

<a id="背景と解像度"></a>
<a id="background-resolution"></a>

### Background and resolution

An omitted `Scene.background` uses the resolved Scene `palette.bg`.
Null gives transparency. A color fills the whole Canvas.
`bg={null}` disables a background effect and does not change this base background.
Empty Scenes and time gaps use the same base background.

Canvas width and height attributes define the design resolution.
The renderer does not multiply them by devicePixelRatio.
CSS uses width/height=100% and display=block. Match the parent aspect ratio in caller code.
The Scene exposes no CSS style, className, or internal Canvas ref.
CSS scaling does not change coordinates, measurement, seeds, or the Remotion output dimensions.
Every draw clears with an identity transform and resets blend, alpha, and clip state within save/restore.

<a id="準備再現性と制約"></a>
<a id="preparation-limits"></a>

## Preparation, reproducibility, and limits

A nonempty Scene prepares fonts, measures all Cuts, and draws the current frame.
Export waits for this work. The Player buffers during preparation.
Failures reach the preview error boundary and fail export.
Cleanup releases Scene-owned faces and wait handles while retaining caller-registered faces.
An empty Scene needs no font.

For the same input, font resources, dimensions, fps, definitions, browser, and backend, a frame does not depend on drawing history.
Reverse seeking, remounting, and cache rebuilding do not change this rule.
Pixel equality across different fonts, operating systems, GPUs, or browsers is not guaranteed.
The unresolved [drawing and performance issue](https://github.com/paithiov909/remotion-jizura/issues/11)
covers 1080p text edges, software WebGL2 text reproducibility, and image-effect performance.
Numeric numCuts, grapheme layout, overlapping Cuts, transitions, audio/LRC/BPM processing, and AE/CEP integration are unsupported.
