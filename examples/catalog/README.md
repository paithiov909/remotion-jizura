# Effect discovery (current alpha contract)

Run the Player server from the repository root:

```sh
npm run player -- --host 127.0.0.1 --port 3108
```

Open `http://localhost:3108/?catalog`.
The local [presentation table](presentation.ts) selects 17 drawing entries.
It selects twelve built-in text/decor effects, native sliceGlitch, three caller definitions, and standard Remotion blur.
The package catalog also contains implementations without local drawings.
Caller definitions and standard blur require explicit imports. The package does not register them.
Unported legacy effects are outside executable search.

Search by name/ID/description, group, or implementation origin.
Select an entry to read requirements, limits, and parameters, then seek or play its real Player.
The initial frame is the representative frame.
The drawing link opens its preview. Original seven-effect links use `?catalog&effect=group%2Fid`.
They do not use a retired review route.
Custom entries show all three caller definitions together.
Native image links choose glitch or standard mode. Their movie shows the combined image example, not an isolated effect.

`getEffectCatalog()` returns frozen package discovery records.
`searchEffects()` uses them by default. Pass `exampleCatalog` from [entries.tsx](entries.tsx) to search local drawing entries.
The shared [development adapter](metadata.ts) supplies package/caller/standard facts.
`entries.tsx` filters those facts by the local presentation keys.
Read the [Catalog reference](../../docs/remotion/REFERENCE-CATALOG.md) for record fields, matching rules, order, and English text-query compatibility.
Import each actual factory and its public types to execute an effect.

```tsx
import {getEffectCatalog, searchEffects} from 'remotion-jizura';
import {exampleCatalog} from './entries.tsx';
const holds = searchEffects({group: 'hold', origin: 'builtin'}, exampleCatalog);
const caller = searchEffects({origin: 'caller-example'}, exampleCatalog);
const image = searchEffects({id: 'io.jizura.sliceGlitch'}, getEffectCatalog());
```

Edit English implementation facts in their shared definitions, then inspect `getEffectCatalog()` and this derived view.
Use `resolveScene()` for actual text/decor defaults after seeds resolve.
Native image defaults remain in descriptors.
Read [Porting](../../docs/remotion/PORTING.md#addition-order-and-shared-sources) for source ownership and fixed/seeded or input/editor distinctions.
Catalog data does not create executable declarations.

The catalog has no suitability/tag filters or public preview routes.
Unknown query keys throw `TypeError`. Custom `factory.metadata.tags` stays in the custom definition API.
Package metadata contains no `visual` field.
Local drawings use [presentation.ts](presentation.ts) and the local `CatalogExample` type.
Static-site listing, inputs, media, and translations belong to the separate [site workflow](../../site/README.md).

Local Vite middleware serves generated MP4s at `/catalog-media/stageNN/file.mp4`.
Generate missing media through these commands:

```sh
node tests/catalog-samples.mjs
node tests/custom-browser.mjs --all
node tests/image-effects-browser.mjs --all
```

These commands need the fixed font, Chrome, and ffmpeg.
Read [fixed drawings](../review/README.md) and [native image prerequisites](../image-effects/README.md).
This route serves local development only. Static production builds do not bundle ignored movies.

Use these catalog checks when their scope is required:

```sh
npm run check
node tests/catalog-browser.mjs --case=layout/center,hold/example.glyphWave,image/io.jizura.sliceGlitch,image/dev.remotion.effects.blur,layout/mixed
# Preserved full preview suite, opt-in only:
node tests/catalog-browser.mjs --all
node tests/consumer-validation.mjs
```

`catalog-browser.mjs` requires generated movies. Generate them first on a clean checkout.
Both modes inspect all local metadata/presentation entries and origin/group/text filters.
Focused mode draws only selected previews and inspects their links/frames/movie bytes.
`--all` draws every local entry.
Selected raw pixels compare with the original components in the same current browser.
Backend differences do not establish a general tolerance.
Ignored PNGs, screenshots, and metadata use `artifacts/remotion/stage17/catalog/`.
Captures do not automatically become baselines.
The consumer checks actual tarball search APIs/types without drawings or the stage07 report.
Read [Testing](../../docs/remotion/TESTING.md) for optional consumer drawing selectors.

## Drawing entries

The 17 local entries include package drawings, three caller examples, and one standard blur example.
The six additional explicit motion implementations remain outside this presentation set.
The first five explicit-only entries use [FirstEffectBatch](../batch/README.md).
Generate its five single-effect movies and combined movie with `node tests/batch-consumer.mjs --all`.
The shrink preview/movie also uses breathe. It is not isolated shrink.
`catalog-browser.mjs --all` compares local previews with fresh original examples and writes stage17 evidence.
The media handler accepts only authored stage08/09/10/13 paths.
Listing, media preparation, package completion, publication, and human viewing remain separate.
