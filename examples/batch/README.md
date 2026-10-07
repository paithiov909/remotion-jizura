# First effect batch

`FirstEffectBatch.tsx` imports the mixed/slideLeft/shrink/jitter/brackets factories from the public package.
Register `FirstEffectBatch` (640×360, 24fps, 60 frames) or open
`/?batch&candidate=combined` with `npm run player -- --port=3108`.
The catalog's five records also select this component. Studio registers
`FirstEffectBatch` with literal candidate/amount/rotAmp default props.

Candidates are `mixed`, `slideLeft`, `shrink`, `jitter`, `brackets`, and `combined`.
They share explicit timing, seeds, font and parameters. Mixed uses one glyph per
item; slideLeft therefore enters those items together, and shrink contracts each
item at its own center. The shrink-only example also uses breathe to expose the
size/spacing interaction. The catalog's movie for shrink shows that combination.
`amount` adjusts jitter displacement; `rotAmp` adjusts mixed item rotation.

The harness prepares the fixed font/OFL in `.cache/remotion/fonts` automatically.
The first run (or a deleted cache) needs network access. Run from repo root:

```sh
npm run check
node tests/port-validation.mjs --case=mixed,slideLeft,shrink,jitter,brackets,batch --output=artifacts/remotion/stage13
node tests/batch-consumer.mjs --all
node tests/catalog-browser.mjs --all
```

The consumer command packs/installs in `/tmp`, checks public types and deep-import
rejection, compares six candidates × five PNG frames with local Remotion output,
and creates `artifacts/remotion/stage13/{candidate}.mp4` plus filmstrips (60 frames,
concurrency1). Use `--case=slideLeft` (or another listed candidate) to select one effect.
Fixed scene rendering is a separate opt-in; see [validation boundaries](../../docs/remotion/TESTING.md).
It needs the root dependencies, local Chrome, ffmpeg/ffprobe and npm cache/registry
access. No release is published. Catalog movie serving is development-only.

The port harness additionally covers 2/9/10/16 glyphs, long portrait input,
newlines/spaces/emphasis, bounds, one-frame Cut, quantized jitter and serial/parallel
rendering. New runs are technical regression candidates, never automatically
adopted baselines. Agent visual inspection and user design approval are recorded separately
in the assigned Issue or PR.
