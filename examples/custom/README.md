# Caller-owned effects and inspection

`effects.tsx` imports only the public package entry and defines one layout,
per-glyph hold motion, and back decor. `CustomEffects.tsx` applies them to the
fixed lyric/target `[0,60)` and keeps a fixed reference Cut `[60,120)`.
Definitions live outside React renders. No global registration is required.

- `offsetLines`: uses font-ready `fitText` and returns a placement.
- `glyphWave`: applies a wave to each glyph through a caller hold definition.
- `boxRule`: a palette-colored rule below the current logical glyph bounds.

Use [factory.metadata](effects.tsx) for descriptions, tags, and scalar schemas.
The shared [development adapter](../catalog/metadata.ts) derives local/site facts from this metadata.
Edit the English definition once, then inspect the resulting view.
Caller examples stay outside `getEffectCatalog()` and are not package exports.
Pass the factory's original declaration to its group. Custom declarations cannot
be reconstructed from a JSON ID. Persist scalar options, import the definition,
and call the factory again. Custom effects never enter automatic selection.

`inspectCustom()` uses `resolveScene()` before font preparation. Supply
`onInspect` to `CustomEffects` to get a detached measured snapshot after fonts,
layout, and the first draw. It includes resolved times, seeds, params, font/style,
and static placements/bounds. It does not contain executable code or a Canvas.
Snapshots have readonly types. Mutating their data cannot change the Scene plan.

Prepare Noto Sans JP and OFL as described in the [package README](../../docs/remotion/DEVELOPMENT.md#comparison-font-and-preview).
From the repository root:

```sh
npm run studio -- --port=3109 --no-open
```

Select `CustomEffects`. Change `amplitude` from 12 to 32, compare frame 24,
then frames 84/112 of the reference, and restore 12. `amplitude` is an example prop,
not a Scene prop. The Studio registration uses literal default props.

```sh
npm run check
node tests/custom-browser.mjs --all
node tests/custom-consumer.mjs --all
```

The browser harness requires local Chrome (`JIZURA_BROWSER` overrides
`/usr/bin/google-chrome`), ffmpeg/ffprobe and the fixed font. It uses two real
Players, reverse seeks, parameter edits, a same-ID function replacement, snapshot
mutation and StrictMode remounts. It exports baseline/edited JSON props, 22 PNGs,
a restored PNG and a 60-frame MP4 under ignored `artifacts/remotion/stage09/`.
`custom-result.json` records configuration, environment/font hash and exact PNG
hashes. MP4 is lossy. PNG equality does not imply lossless video.

The consumer harness first runs the public tarball import/type boundary,
then copies caller definitions and type cases to that independent installation.
It compiles them with strict TypeScript and compares 22 rendered PNGs to the
browser/export result. It requires npm registry access or the established cache,
and the existing `artifacts/remotion/stage09/custom-result.json`.
Use `--case=baseline` or `--case=edited` for one variant. Fixed scene rendering is a separate opt-in.
Read [validation boundaries](../../docs/remotion/TESTING.md).

See the [API contract](../../docs/remotion/REFERENCE-CUSTOM.md)
for lifecycle, schema, seeds and bounds limitations. Human design/motion acceptance remains separate from technical evidence.
An unlisted package implementation needs no site translation or media for technical completion.
