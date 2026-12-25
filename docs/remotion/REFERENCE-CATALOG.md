<a id="catalogと検索"></a>
<a id="catalog-reference"></a>

# Catalog and search

[API entry](API.md). Read catalog field and query shapes in [catalog-types.ts](../../src/catalog-types.ts)
and function signatures in [catalog.ts](../../src/catalog.ts).
`getEffectCatalog()` returns the same deeply frozen JSON records for built-in text/decor and native image effects.
These records support discovery. They are neither executable declarations nor a factory lookup registry.
Import the actual factory to use an effect.
Catalog reads do not affect automatic candidates, candidate order, or seeds.

Caller definitions and standard blur remain outside the package catalog.
Development code can pass those records as the second argument to `searchEffects()`.
The [site adapter](../../site/metadata.ts) derives their facts from caller definitions and the installed blur descriptor.

<a id="レコード"></a>
<a id="catalog-records"></a>

## Read catalog records

Start with group and ID to identify a record, then read its description, conditions, and constraints.
Kind distinguishes layout, motion, decor, and image effects.
Origin identifies package, caller-example, native-image, or standard-image sources.
Every record specifies a backend. Decor records also specify their layer.
`autoSelect` states whether the effect participates in automatic selection.
The catalog does not prescribe preview dimensions, language, example seeds, or suitability.

Parameter records describe scalar fields and their units.
`usage=effective` means that the field affects drawing.
`usage=ignored` means that an inherited shared bag accepts the field without using it to draw.
A seeded default has no fixed value. Use [resolveScene()](REFERENCE-CUSTOM.md#scene-inspection) to inspect resolved text and decor values.
A fixed default records a scalar value from the owning definition or descriptor.

For numbers, `bounds=input` describes accepted input, while `bounds=editor` describes editor hints.
`exclusiveMax` marks an excluded upper bound. Integer constraints and enum values retain their source meaning.
Required runtime input and editor defaults are separate.
For example, standard blur requires a finite radius even though its descriptor supplies editor defaults and bounds.
The [site adapter](../../site/metadata.ts) records that distinction from the installed dependency.
Do not use the catalog as a parameter validator or reuse every fixed value as an omitted factory input.

The [shared effect definitions](REFERENCE-EFFECTS.md#effect-facts) own individual built-in facts.
The [native image descriptor](../../src/effects/slice-glitch.ts) owns image validation and fixed defaults.
Read `sliceGlitch({}).definition.schema` for its schema and defaults, then consult its catalog record for requirements.
`resolveScene()` does not resolve image descriptors.
Public types own exact fields and signatures. Catalog metadata supplies their implementation facts.

Provenance points to sources and technical evidence.
Evidence paths are repository-relative and do not promise that workspace documents ship in the package tarball.
If an evidence document was removed, use its permalink in the
[historical archive index](https://github.com/paithiov909/remotion-jizura/issues/36), or its matching path in the
[archived documentation commit](https://github.com/paithiov909/remotion-jizura/tree/d466deeb7297338ffe837cb7b111b53c3a70f489/docs/remotion).
Archive evidence describes its saved state. Use current references for the current API and procedures.

<a id="検索規則"></a>
<a id="catalog-search"></a>

## Search rules and English queries

All supplied query fields combine with AND.
ID uses exact matching after NFKC normalization and case folding.
Name uses substring matching against ID and name with the same normalization.
Text searches ID, name, description, group, origin, backend, conditions, and constraints.
Whitespace-separated text tokens also combine with AND.
Group and origin require exact enum values.

An empty query returns all entries. No match returns an empty array.
Results preserve input order, with no ranking or natural-language inference.
The result array is frozen. Caller entries passed in the second argument are not mutated or frozen.
Unknown query keys, incorrect types, and invalid enums cause `TypeError`.

```ts
import {getEffectCatalog, searchEffects} from 'remotion-jizura';
const holds = searchEffects({group: 'hold', origin: 'builtin'});
const slice = searchEffects({id: 'io.jizura.sliceGlitch'}, getEffectCatalog());
```

Catalog names, descriptions, requirements, limits, and parameter descriptions use English sources.
Text queries that matched old Japanese catalog prose can now return different results.
IDs, public shapes, the search algorithm, normalization, AND filters, and source order retain their contracts.
Use IDs or structural filters when selection must remain independent of prose language.

The catalog has no tags/moods/movements/uses/suitability fields or tags/uses/conditions query filters.
Conditions remain record descriptions, not a dedicated filter.
Custom factory.metadata.tags remains part of the custom definition API and does not transfer to the catalog.

<a id="ローカル例と公開サイトの境界"></a>
<a id="catalog-presentation"></a>

## Site presentation and development examples

Package records contain no visual, route, movie, or preview URLs.
Use the site to browse effects. Use [Studio](DEVELOPMENT.md#comparison-font-and-preview) to play and adjust development examples.
The [fixed workbench inputs](../../examples/review/README.md) support drawing checks independently of the site.

Browse the [motion catalog](https://paithiov909.github.io/remotion-jizura/).
The [package site](../../site/README.md) contains English and Japanese introductions and fixed demos.
Text demos load the Player after a playback action.
HtmlInCanvas image demos use generated video.
Site inputs, translations, media, displayed code, and notices remain separate from package metadata.
The [site manifest](../../site/manifest.mjs) owns the listing.
