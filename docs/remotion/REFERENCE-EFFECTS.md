<a id="組み込みeffectとseed"></a>
<a id="effects-reference"></a>

# Built-in effects and seeds

[API entry](API.md). Import factories from the [public entry](../../src/index.ts).
A factory called with `{seed?, params?}` returns a validated readonly declaration.
Read the declaration, parameter, and group input types in [types.ts](../../src/types.ts).
For caller definitions, use the [custom reference](REFERENCE-CUSTOM.md).

<a id="effect選択parameterseed"></a>
<a id="effect-selection"></a>

## Selection, parameters, and seeds

<a id="グループごとの指定方法"></a>
<a id="group-inputs"></a>

### Inputs by group

Omitted or undefined inputs use these candidates in the stated order:

| Group | Automatic selection | Disable | Explicit input |
| --- | --- | --- | --- |
| layout | center | Unsupported | Built-in ID or declaration, or custom layout |
| enter | pop, wipe with equal probability | null for immediate display | Built-in ID or declaration, or custom enter |
| exit | drift | null for removal at end | Built-in ID or declaration, or custom exit |
| hold | breathe | null for no hold motion | Built-in ID or declaration, or custom hold |
| decor | One of kasumi, checkerStrip with equal probability | `[]` | Array of built-in IDs or declarations, or custom decor |
| treat/bg/cam/fx/trans | Disabled | null | Unsupported |

The [public input types](../../src/types.ts) define the supported explicit IDs for each group.
Other built-in effects and caller definitions do not join automatic selection.
There are no weights, history, mood rules, or suitability filters.
Decor arrays accept at most 16 entries and permit repeated IDs.
False, empty strings, `"auto"`, and legacy `"cut"`, `"still"`, or `"none"` values cause errors.
Decor null, a single string, and null or undefined array entries also cause errors.

The renderer draws back decorations, text including its subtitles and underlines, then front decorations.
Array order applies within each layer. It does not override an effect's layer.
Motion runs in enter, hold, then exit order on fresh frame data.
See [phase timing](REFERENCE-SCENE.md#phases) and [custom composition rules](REFERENCE-CUSTOM.md#custom-execution).

Factories validate and copy declarations without drawing random values or using DOM, fonts, or Canvas.
They do not modify caller objects. Explicit false and 0 remain values.
Built-in handwritten declarations are accepted, and an ID string is equivalent to `{group, id}`.
Custom declarations require the [original factory result](REFERENCE-CUSTOM.md#custom-definitions).
Unknown keys, incorrect groups or IDs, null parameters, invalid types, and values outside input bounds cause `E_EFFECT`.
Seed and omitted parameters resolve when the Scene plan is prepared.
Seed belongs to the factory configuration, not the text/decor parameter bag.

<a id="明示指定の追加params"></a>
<a id="effect-facts"></a>

## Read individual effect facts

Use [getEffectCatalog()](REFERENCE-CATALOG.md#catalog-records) for English names, descriptions, parameter meanings, units, requirements, and limits.
Its records distinguish fixed defaults from seeded defaults, input bounds from editor bounds, and effective fields from accepted but ignored fields.
Use [resolveScene()](REFERENCE-CUSTOM.md#scene-inspection) to read actual resolved text and decor parameters for your inputs and seeds.
The catalog describes effects. Import the factory separately to execute one.

The shared definitions own individual facts:

- Layout definitions: [center](../../src/canvas/center-definition.ts) and [mixed](../../src/canvas/mixed-definition.ts).
- Motion definitions: [enter, hold, and exit](../../src/effects/motion-definitions.ts).
- Decoration definitions: [kasumi, checkerStrip, and brackets](../../src/effects/decor-definitions.ts).

The [ordered built-in definitions](../../src/effects/builtin-definitions.ts) connect these sources to validation and catalog data.
Read parameter field shapes in [public types](../../src/types.ts), rather than using the catalog as an input validator.

<a id="layoutと組み合わせの制約"></a>
<a id="effect-composition"></a>

## Layout and composition rules

A layout creates measured text items. Motion acts on glyphs within those items.
Changing the layout can change item membership, glyph indices, motion seeds, and the resulting composition.
The definitions describe layout-specific fitting, track precedence, subtitles, item timing, and exit behavior.
Read each selected effect's `conditions` and `constraints` before combining it with another effect.

Disabling motion does not fix seeded layout or decoration values.
For a fixed still, explicitly set the layout inputs and disable unwanted motion and decor.
The [API example](API.md#effect指定) demonstrates this combination.
The [current logical box](REFERENCE-CUSTOM.md#custom-execution) is not an exact visible boundary after rotation, clipping, or fragmentation.
Canvas edges can clip drawing outside the design area.
Whole-image processing uses the separate [native image boundary](REFERENCE-IMAGE.md).

<a id="seedと再現条件"></a>
<a id="effect-seeds"></a>

## Seeds and reproducibility

The default Scene seed is 20260922.
An omitted Cut seed derives from the Scene seed and declaration index.
An explicit Cut seed is independent of the Scene seed and declaration position.
React keys, mount order, and frame request order do not supply seeds.

Selection and parameter generation are independent for each group.
Changing decor count or order does not affect enter or other groups.
An explicit effect seed fixes generated parameters and motion randomness without changing candidate selection.
An omitted decor seed depends on its array slot.
For local stability across insertion or reordering, set each decor seed explicitly.
Two decorations with the same ID and seed draw the same effect twice, which can change alpha.

Partial parameter overrides do not shift random positions for the remaining generated fields.
For reproduction, fix timing, text, fonts, Style, Cut seeds, effect seeds, and all resolved parameters.
Use the same definitions, dimensions, fps, and drawing environment.
Cut count changes automatic time allocation. Item count and order change motion item seeds.
The package does not guarantee compatibility with legacy history, weights, a single random stream, or project seeds.
