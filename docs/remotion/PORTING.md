<a id="effect追加技術検証の共通手順"></a>

# Effect additions and technical validation

This guide describes the development harness. It does not define a public API or saved project format.
Use it with [API](API.md), [Testing](TESTING.md), and the assigned Issue.
Keep batch specifications, dependencies, and implementation/listing status in Issues.
Use [Batch workflow](BATCH-WORKFLOW.md) to process several batches in sequence.

Preserve old sources and baselines.
Write each new run to a new directory under ignored `artifacts/remotion/stage12/run-*/`.
A baseline is an accepted reference for future comparisons.
A new capture is only a candidate until separately accepted.

<a id="実行と前提"></a>

## Execution and prerequisites

Run from the repository root with installed Node.js, root lockfile dependencies, local Chrome, and ffmpeg/ffprobe.
Use [Comparison font](DEVELOPMENT.md#comparison-font-and-preview) to prepare `.cache/remotion/fonts/NotoSansJP.ttf` and OFL.
Drawing harnesses fetch missing inputs and make sure that both hashes match.
The font SHA-256 is `c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`.
Do not silently substitute a different font in a fixed regression.
Set `JIZURA_BROWSER` to an absolute Chrome path if needed.
The harness starts and stops its servers. It does not need an existing Studio or Player.

```sh
npm run check
node tests/port-validation.mjs --list
node tests/port-validation.mjs --case=pop,slideLeft,image-glitch --stills-only
node tests/port-validation.mjs --case=combined,custom,image-combined
node tests/port-validation.mjs --case=combined --stills-only
node tests/port-validation.mjs --case=mixed,slideLeft,shrink,jitter,brackets,batch --output=artifacts/remotion/stage13
# Use the absolute path of a completed run. Compare raw PNGs without accepting a baseline.
node tests/port-validation.mjs --case=center,custom,image-combined --stills-only --compare-to=/absolute/path/to/artifacts/remotion/stage12/run-XXXXXX
```

Use `--list` and case definitions for video targets and all cases.
Only explicit `--all` runs every case. Without arguments, the command prints usage and lists.
A `video:true` case captures MP4 automatically.
`--stills-only` skips videos but keeps representative PNGs, seek/remount, deliberate failures, and selected parallel comparisons.
`--output` changes the parent path. Every execution creates a new run directory.
The harness does not cover every parameter and frame combination.

Run Chrome, builds, and rendering in sequence.
Cases with `parallel:true` compare concurrency 1 and 2 through sequential renders.
Text uses default GL (`gl:null`). Image effects use swangle, the software GL backend.
The harness closes one browser before opening the next backend. It owns only one browser at a time.
Each case records its conditions.

<a id="追加する順序とsource"></a>

## Addition order and shared sources

A shared definition owns an effect's input facts.
Read the [definition contract](../../src/effects/definition.ts) and [ordered definitions](../../src/effects/builtin-definitions.ts).
Center and mixed definitions live beside their canvas implementation.
[Motion](../../src/effects/motion-definitions.ts) and [decor](../../src/effects/decor-definitions.ts) definitions own their groups.
[Declarations](../../src/effects/declarations.ts) use these definitions for validation and resolution.
[Catalog adapters](../../src/effects/catalog-adapters.ts) derive discovery records from the same facts.

1. Record the original group/ID/path, formulas, dependencies, recognizable features, and intended adaptation in the Issue.
   Separate old planner/seed/project compatibility from reference drawing comparisons.
2. Add the executable implementation and its English shared definition.
   Define parameter meaning, units, bounds, fixed or seeded defaults, effective or ignored fields, requirements, limitations, and provenance there.
   Preserve random draw order, discarded draws, candidate order, and accepted inputs unless the specification explicitly changes them.
   Connect the factory, public types, and validation. For public additions, update `src/index.ts`, compile-only cases, and strict export assertions.
   Update guide procedures only when shared behavior changes. Do not copy per-effect parameter tables into Markdown.
3. Inspect `getEffectCatalog()` for the resulting individual facts. Use `resolveScene()` for resolved text/decor parameters with fixed inputs and seeds.
   Keep fixed defaults separate from seeded defaults and input bounds separate from editor ranges.
   Preserve automatic candidates unless the assigned specification changes them.
   Keep site URLs, media, translations, and suitability labels outside package records.
4. Add a unique case ID, conditions, and reasons to [port-cases.ts](../../tests/port-cases.ts).
   Connect the preset to its factory in [port-model.tsx](../../tests/port-model.tsx).
   Save scalar inputs and reconstruct declarations through imported factories.
   Case IDs belong to the harness. Do not reuse them as public Cut IDs or seeds.
5. Make sure that types, contracts, and invalid inputs pass first. Then run selected formula and drawing checks with the required fixed regressions.
   For public export changes, run the real tarball consumer. For build path changes, run root and prototype checks.
6. Inspect representative PNGs and sampled video frames.
   Use the [record template](PORT-REVIEW-TEMPLATE.md) in the Issue or pull request for results, agent viewing, limitations, and listing handoff.
   Record baseline acceptance separately. Mark technical completion and hand listing to its assigned Issue.

Caller definitions use public `defineLayoutEffect`, `defineMotionEffect`, or `defineDecorEffect`.
Their [factory metadata](../../examples/custom/effects.tsx) feeds the shared [development catalog adapter](../../examples/catalog/metadata.ts).
The local catalog and site read that adapter. Keep caller examples and standard blur outside `getEffectCatalog()`.

Native image factories use a separate descriptor boundary.
The [sliceGlitch descriptor](../../src/effects/slice-glitch.ts) owns fixed defaults and accepted bounds.
Read dependency descriptors for standard image editor schemas. Do not copy them into independent tables.
Pass image descriptors to `CanvasImage.effects` or one `HtmlInCanvas.effects` wrapper.
Do not pass them as text/decor declarations or add Scene/Cut image props.
Use the [Image reference](REFERENCE-IMAGE.md) for caller clocks, resource ownership, and browser requirements.

Technical completion does not require a site listing, translation, media, publication, or a human reply.
Inspect the resulting local catalog/site views only within their accepted listing and translation prerequisites.
Human viewing and later changes remain separate work.

<a id="ケースの選び方"></a>

## Case selection

| Responsibility | Representative cases | Focus |
| --- | --- | --- |
| Layout | center, long-wide, multiline-tall, latin, bounds-low/high | Short/long input, wrapping, newlines, emphasis indices, spaces, Latin, aspect ratio, size/track/offset |
| Motion | pop/wipe/drift/breathe, combined, one-frame, quantized | Entrance endpoints, hold, exit, D1, seed 0/uint32 maximum, motionFps, item centers and spacing |
| Decor | kasumi/checker, combined, custom, portrait | Back/front, null/current box, layer order, edges, transparency, meaningful parameter endpoints |
| Caller | custom, custom-low/high | Layout/motion/decor example, schema endpoints, zero amplitude/speed, thickness, accent, emphasis/newlines |
| Image | image-glitch/standard/combined/reverse, image-independent | Slice/blur, array order, transparent lyrics/independent images, amount endpoints, Cut-local time, disable/restore |

`representativeFrames` derives frames from Cut boundaries and phase times.
The Composition ends one frame after the Scene to avoid renderer clamping at the Scene end.
The visibility gate compares a middle anchor against a background-only image.
Allow intended invisibility before entrance, drift outside the box, and decoration at edges.

`geometry.box` is a logical boundary. It does not prove exact visible rotation, clipping, or fragment bounds.
Compare gaps and Scene-end alpha against independently created blank images.
For independent images, gaps keep the source image and disable processing only. Compare boundary pass-through.

Extend geometry capture in [port-entry.jsx](../../tests/port-entry.jsx).
After `createCanvasFrame` and `prepareEffectItems`, it saves state, step, box, motions, item centers, sizes, and track.
It also saves glyph positions, advances, colors, and `codePointIndex`.
Use these values for independent formulas and relations rather than copying new helper outputs as expected values.
The existing batch cases retain effect-specific gates and old adapters.

<a id="判定と比較の3種類"></a>

## Comparison types

| Comparison | Meaning |
| --- | --- |
| Old source reference | Only `legacy:true` cases call `drawReference`. Record PNG differences, but do not use them as a pass gate. [The adapter](../../tests/effect-reference.jsx) handles font, wrapping, emphasis, item seeds, current boxes, and fragment caches. This is not an independent old planner comparison |
| New implementation regression | Compare direct Canvas/Player/export, reverse seeks, cache recreation, StrictMode remounts, and parallel renders. `--compare-to` requires a completed run with the same environment and case inputs. Captures remain candidates until accepted |
| Different conditions | View different fonts, OS/backends, dimensions, text, or parameters side by side. Do not require raw equality. Reject cross-environment `--compare-to` rather than widening tolerance |

Ordinary raw pixel comparisons require zero differences.
Only image-effect/transparent-text Canvas PNG to Remotion screenshots allow maximum raw difference 1.
They also require alpha difference 0 and rounded premultiplied RGB difference 0.
Parallel and past-run comparisons of the same renderer require raw difference 0, including image effects.
These conditions do not define a general GPU tolerance.

MP4 uses lossy compression and composites transparency.
ffprobe and full decoding prove video validity, not equality with every PNG or visual acceptance.
Inspect alpha in PNGs.

Each case reloads saved `input.json` and calls [selectComposition](https://www.remotion.dev/docs/renderer/select-composition) with the same `inputProps`.
The harness compares resolved props, dimensions, and timing, then requires edits to affect actual previews and exports.
It also exports edited input through a stale Composition to prove that stale props can be detected.
Equality between two blank or identically wrong inputs does not pass.

<a id="失敗の再現と出力"></a>

## Failure reproduction and outputs

```sh
# Each command deliberately fails. Run these separately from successful commands.
node tests/port-validation.mjs --case=center --stills-only --inject=parameter
node tests/port-validation.mjs --case=center --stills-only --inject=empty
node tests/port-validation.mjs --case=center --stills-only --inject=pixels
node tests/port-validation.mjs --case=center --stills-only --inject=stale-props
```

These deliberate failure commands must exit with a nonzero status.
Read `result.json` status, `failure.stage`, and message first.
Then inspect case/browser records, original/edited inputs, and preview/export/legacy/stale-props PNGs.
Record `differentPixels`, `maxRaw`, `maxAlpha`, and `maxPremultiplied` instead of printing large pixel buffers.
The harness saves completed cases as it progresses.

The parameter injection fails at the factory, and empty injection fails at the anchor.
Pixels injection adds an intentional 20px red change.
Stale-props injection uses a real export and prop comparison with an old Composition.

Each run records environment/font hashes, case conditions/reasons, prepared snapshots, geometry, and frame state.
It saves PNG comparisons, `comparison.png`, videos, filmstrips, video metadata, parallel results, deliberate failures, and harness/adapter source hashes.
A filmstrip is a row of sampled video frames.
Its frame numbers appear in `video.sampleFrames`. Do not mistake an empty tile for the end frame.
Transparent videos composite onto black. Inspect PNG alpha separately.

`handoff.json` separates technical results, `agentVisual`, `catalogIntake`, and `laterFeedback`.
After viewing, record case/frame/artifact links in the Issue or pull request.
Keep small required fixtures and capture conditions in source.
Do not commit generated movies, large images, or reports. There is no bulk baseline update command.

Pixel diagnostics decode saved PNGs and read a separate CPU comparison canvas.
They avoid `getImageData` on the drawing source because Chromium has a [GPU-to-CPU readback heuristic](https://chromium.googlesource.com/chromium/src/third_party/%2B/master/blink/renderer/modules/canvas/canvas2d/base_rendering_context_2d.cc).
Keep text default GL and image swangle evidence separate.
[Issue #11](https://github.com/paithiov909/remotion-jizura/issues/11) owns swangle text reproducibility, high resolution, and performance problems.
Do not absorb known failures through general tolerances or changed baselines.

Direct Canvas and the public Player import the same emitted runtime.
Mixing source and dist runtimes separates font ownership and custom declaration WeakMaps.
Build before starting a harness. Do not rebuild while it runs.

<a id="個別effectのgate"></a>

## Individual effect gates

The first batch covers parameter endpoints, glyph counts 2/9/10/16, long/portrait input, and original emphasis indices.
It covers slideLeft single/multiline/D1 cases, shrink with breathe/mixed, and jitter zero/steps/quantization/parallel cases.
Brackets covers null/current boxes and pad/stroke endpoints.
[batch-gates.jsx](../../tests/batch-gates.jsx) uses old classification utilities and measured advances for independent geometry/alpha/seed/box formulas.

Old adapters run the original implementation independently.
They adapt single fonts, per-line `Style.fontSize` caps, emphasis, and motion item seeds.
Old brackets retains fixed pad 18 and stroke 2.2. Differences from new endpoint values are intentional.
Use `batch-consumer.mjs --case=ID` and `catalog-browser.mjs --all` for public consumer and catalog checks.
Record actual commands and results in the assigned Issue or pull request.
