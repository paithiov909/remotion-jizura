# Effect discovery (current alpha contract)

From the repository root, run the existing Player server:

```sh
npm run player:remotion -- --host 127.0.0.1 --port 3108
```

Open `http://localhost:3108/?catalog`. The list contains twelve built-in text/decor
effects, the package's native sliceGlitch, three caller-owned stage09 definitions,
and standard Remotion blur. The latter four require their explicit imports; the
package catalog does not register them. Legacy candidates are kept in a separate
[inventory](../../docs/remotion/EFFECT-CANDIDATES.md), outside executable search.

Search by name/ID/description text, group or implementation origin. Click a
candidate to inspect its description, conditions, limitations and parameters,
then seek/play the embedded real Player. The initial frame is its representative
frame. “描画例を開く” opens a drawing preview. Original seven-effect links select
the matching catalog entry via `?catalog&effect=group%2Fid`; no retired review route is used. Custom entries show the same three
definitions together. Native-image links select glitch or standard mode, while
their representative movie shows the combined stage10 example. It is not an
isolated movie for either effect.

`getEffectCatalog()` returns thirteen deeply frozen, serializable package entries.
`searchEffects(query?, entries?)` filters those by default; pass `exampleCatalog`
from `entries.tsx` to include caller examples and standard blur. All filters must match.
`id` is an exact NFKC/case-insensitive match, `name` a substring of ID/name,
`text` whitespace-separated AND substrings of ID/name/description/group/origin/backend/
execution requirements/constraints. `group` and `origin` use exact enum values.
Source order is retained. There is no ranking or automatic registration.
Import the appropriate factory and use its actual types to execute an effect.

```tsx
import {getEffectCatalog, searchEffects} from 'remotion-jizura';
import {exampleCatalog} from './entries.tsx';
const holds = searchEffects({group: 'hold', origin: 'builtin'}, exampleCatalog);
const caller = searchEffects({origin: 'caller-example'}, exampleCatalog);
const image = searchEffects({id: 'io.jizura.sliceGlitch'}, getEffectCatalog());
```

Task17 changes the alpha contract: catalog `tags/moods/movements/uses/suitability`
and query `tags/uses/conditions` are removed. Unknown query keys throw `TypeError`;
old filters must be replaced. Custom `factory.metadata.tags` remains unchanged and is
not copied into catalog search. `conditions` now describes factual execution requirements,
not preview size/text/seed or suitability categories. Every entry has a backend.
Package metadata contains no `visual` field or site asset/route. Local drawings use
[`presentation.ts`](presentation.ts), keyed by `group/id`, and the local-only `CatalogExample` type.
Task23 will create the static-site manifest, including demo inputs, media and rights.

`CatalogEntry.parameters` distinguishes seeded omitted built-in values from fixed
schema defaults. For built-ins, use `resolveScene` to obtain actual values, or set
all options explicitly. `usage: "ignored"` means a legacy shared parameter is
accepted but has no effect here. Kasumi uses n/right; checkerStrip uses
v/right/low/accent. Seeds are factory options, not those shared params.
Numeric `bounds: "input"` describes accepted bounds; `exclusiveMax` covers r<1.
`bounds: "editor"` is an editor range: standard blur radius is required and finite,
its schema says 0–100/default40, and the visual example passes 4 explicitly.
Neither a catalog record nor its default values are an executable declaration.

The local Vite server serves generated MP4s through `/catalog-media/stageNN/file.mp4`.
Generate them with the existing commands when missing:

```sh
node tests/catalog-samples.mjs
node tests/custom-browser.mjs --all
node tests/image-effects-browser.mjs --all
```

These need the stage04 Noto Sans JP font, Chrome and ffmpeg; see the
[fixed drawing prerequisites](../review/README.md) and [native image prerequisites](../image-effects/README.md).
The media route is local development middleware, not an asset-distribution system.
Static production builds do not bundle these ignored movies.

Focused catalog checks:

```sh
npm run check:remotion
node tests/catalog-browser.mjs --case=layout/center,hold/example.glyphWave,image/io.jizura.sliceGlitch,image/dev.remotion.effects.blur,layout/mixed
# Preserved full preview suite, opt-in only:
node tests/catalog-browser.mjs --all
node tests/consumer-validation.mjs
```

`catalog-browser.mjs` requires generated movies. Prior stage08/09/10 Player PNGs
are optional historical evidence. Generate movies first on a clean checkout. Both modes check all17 metadata/presentation records and origin/group/text filters.
Only the selected previews/links/frames and their movies run in focused mode;
`--all` checks all17. Selected raw pixels are compared with the original components
in the same current browser. Older-run pixel differences are recorded
separately: stage11 uses swangle for native images, while old text checks did not
specify that backend. This does not establish a general pixel tolerance.
It writes PNGs/UI screenshots and metadata to ignored `artifacts/remotion/stage17/catalog/`
and does not adopt new baselines. The consumer checks the real tarball's new search API/types without rendering or requiring the stage07 report.
Optional consumer drawing uses explicit selectors; see [validation boundaries](../../docs/remotion/TESTING.md).

## Stage13 additions

The current example catalog has17 entries: package13 (original7, native slice,
explicit-only mixed/slideLeft/shrink/jitter/brackets), caller3 and standard blur1.
New entries route to [FirstEffectBatch](../batch/README.md). Generate its five
single-effect movies and combined movie with `node tests/batch-consumer.mjs --all`.
The shrink preview/movie also uses breathe. `catalog-browser.mjs --all` verifies
all17 real previews against fresh original examples and writes evidence to
`artifacts/remotion/stage17/catalog/`; historical stage11/13/15 evidence is preserved.
The media handler accepts only authored stage08/09/10/13 movie paths.
