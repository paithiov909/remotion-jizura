# Native image effects

`ImageEffects` wraps JIZURA in Remotion's public `HtmlInCanvas`, combining
standard WebGL2 `blur()` with Canvas2D `sliceGlitch()` in an ordinary `effects`
array. Scene/Cut props stay unchanged. The same slice factory runs on
`CanvasImage` using a caller-authored SVG, independent of lyrics and fonts.

Use Chrome 149+ with `chrome://flags/#canvas-draw-element` enabled for Studio and
Player. Remotion enables it for rendering. The browser harness uses
`{gl: 'swangle'}` for software WebGL2 blur, and `pixelDensity={1}`. Keep one
HtmlInCanvas wrapper: nesting is rejected by the pinned Remotion 4.0.532.

```sh
npm run studio -- --port=3110 --no-open
npm run player -- --port=3108
```

Choose `ImageEffects` in Studio, or open `http://localhost:3108/?image-effects`.
The fixed font is required for lyrics/scene. `@remotion/effects@4.0.532` is an
example dev dependency. A caller using standard blur installs it separately.
The packed library imports only its existing peers, including `remotion`.

| Input | Meaning |
| --- | --- |
| target=lyrics | Transparent lyrics/decor only. Put an unaffected backdrop outside the wrapper |
| target=scene | Process lyrics plus Scene background |
| target=image | Apply the same image effects to an SVG through CanvasImage |
| mode=combined / reverse | blur → slices / slices → blur |
| mode=standard / glitch / disabled | Only blur / only slices / both descriptors disabled |
| amount / blurRadius | Slice intensity / standard blur radius |
| offset | Sequence start. Effect time stays Sequence-local |

`imageEffectCuts` feeds both JIZURA and `resolveScene()`. Resolved `[12,48)` and
`[60,96)` intervals trigger the effects. Cut seed and `frame - cut.from` determine
the pattern. Gaps disable both descriptors. The image remains visible in gaps.
Transparent lyrics are empty. Local frame 120 unmounts the example Sequence.
Default Composition duration 144 leaves room for an offset 24 test.
`rate` controls an independent pattern clock. `Scene.motionFps` does not quantize it.
Read the [image reference](../../docs/remotion/REFERENCE-IMAGE.md) and [descriptor](../../src/effects/slice-glitch.ts) for defaults and bounds.
The caller owns this integration. `Cut.fx` does not provide image processing.

Keep literal `effects={[blur(...), sliceGlitch(...)]}` arrays for native editing.
Amount/seed/frame/fps/disabled are expressions here and Studio reports them as
computed. Edit intensity through Composition `amount`, or change caller code.
Player inputs,
Studio source and saved JSON are not automatically synchronized.

```sh
npm run check
node tests/image-effects-browser.mjs --all
# While Studio is running:
node tests/image-effects-studio.mjs --all
# After browser validation; needs stage10 image-effects-result.json. Select --case=image for one target:
node tests/image-effects-consumer.mjs --all
```

Requires the stage04 font, Chrome, ffmpeg/ffprobe, and npm cache/registry for the
consumer. Ignored `artifacts/remotion/stage10/` holds input JSON, Player/export PNGs,
`image-effects.mp4`, 1080p samples, environment/hash reports and Studio/consumer
results. The Studio checker restores source and detects concurrent edits.

Canvas PNG and Chromium screenshot comparisons can differ at transparent edges.
Use the backend-specific [capture/comparison conditions](../../docs/remotion/PORTING.md).
They do not define a general GPU tolerance. MP4 is lossy and checked separately.

A native descriptor is the configuration returned by the image factory.
The sliceGlitch descriptor schema owns its defaults and bounds.
`getEffectCatalog()` derives its discovery facts from that descriptor.
`resolveScene()` resolves text/decor inputs only. It does not resolve native image descriptors.
Edit image facts once at their descriptor, then inspect the derived view.
Read [shared source ownership](../../docs/remotion/PORTING.md#addition-order-and-shared-sources).
