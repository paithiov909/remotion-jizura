<a id="独自effectとinspection"></a>
<a id="custom-reference"></a>

# Custom effects and inspection

[API entry](API.md). Keep caller definitions in your TS files and import them where needed.
Read generic definitions and context shapes in [custom-types.ts](../../src/custom-types.ts).
Read snapshot types and the `resolveScene()` signature in [inspection.ts](../../src/inspection.ts).

<a id="定義宣言metadata"></a>
<a id="custom-definitions"></a>

## Definitions, declarations, and metadata

`defineLayoutEffect`, `defineMotionEffect`, and `defineDecorEffect` create factories from caller definitions.
Define each factory once outside React render.
Call it with `{seed?, params?}`, then pass the returned declaration to the matching Cut group.
Motion definitions use enter, exit, or hold. Decor definitions choose back or front.
Definition and declaration creation use no DOM, Canvas, font loading, or random draws.

IDs start with a letter and accept letters, digits, `.`, `_`, and `-`, with a maximum of 128 characters.
Each group has its own ID namespace.
Different definitions with the same group and ID in one Scene cause `E_EFFECT`.
Repeating the same definition is valid.
Built-in IDs within the group are reserved.
Different Scenes can use different definitions with the same ID without sharing a mutable global registry.

Pass the original declaration that the factory returns.
ID strings, handwritten objects, object spreads, and JSON copies cannot restore executable caller code.
Incorrect groups, unsupported IDs, and invalid parameters cause `E_EFFECT`.
Metadata, schema, and declarations are copied from caller input and frozen.
The factory's readonly `.metadata` describes its group, ID, name, description, tags, schema, `autoSelect: false`, and optional decor layer.

Custom effects do not participate in automatic selection. There is no candidate registration API.
Inspection includes metadata only for custom effects.
For built-in facts, use [getEffectCatalog()](REFERENCE-CATALOG.md).
Custom metadata tags remain part of the definition API and do not transfer to the catalog.

A schema accepts at most 64 scalar parameters: numbers, booleans, or enum strings.
Each field requires a fixed default and description. Units are optional.
Number fields require finite min/max and accept an optional integer constraint.
Enums require nonempty values without duplicates. Defaults must satisfy their field rules.
Unknown keys, null, incorrect types, nonfinite numbers, and values outside bounds cause `E_EFFECT`.
Omitted or undefined values use defaults. Explicit 0 and false remain values.

Parameter types derive from the schema.
Custom defaults are fixed and independent of the inherited built-in parameter bags.
The schema supports input validation and metadata.
It does not provide automatic GUI generation.

<a id="計測と実行"></a>
<a id="custom-execution"></a>

## Measurement and execution

Callbacks must be synchronous and depend only on the supplied frame and input.
They must not depend on an external clock, Math.random, previous frames, or mutable closure state.
The library freezes context data and validates output. It cannot enforce purity in caller code.
There are no resource setup or cleanup hooks for these callbacks.
The Scene owns fonts, measurement and glyph caches, and drawing wait handles, then releases them during cleanup.
Do not retain Canvas resources or start asynchronous work in callbacks.

The shared context supplies dimensions, normalized text and emphasis, resolved font and Style, seed, parameters, and `random(index)`.
Random indices must be nonnegative safe integers.
Each index and seed produce a stateless value in `[0,1)`.
Layout and decor receive the effect seed.
Motion receives itemSeed, derived from the effect seed and item index.
Adding or reordering items changes motion item seeds.
Inspection reports the first item's itemSeed.

Layout runs after font preparation.
Use `measureText()` for dimensions and `fitText()` for a size that fits the supplied bounds.
`fitText()` also applies resolved `Style.fontSize` as an upper limit.
Track defaults to resolved Style.track, then 0.06.
Return 1 to 64 text placements. Read their fields in [TextPlacement](../../src/custom-types.ts).
Coordinates and size use design pixels, scales must be positive, and track accepts 0..1 em.

The library places the whole body at each placement with glyphs and emphasis colors, then determines static geometry and a box.
Explicit line breaks and emphasis remain intact.
Built-in center reflow, subtitles, and underlines do not apply implicitly to custom layouts.
Arbitrary glyph insertion, vertical text, and items with different body text are unsupported.

Motion runs for each measured glyph.
Its context includes glyph and item indices, localFrame, quantized seconds, fps, Cut duration, and phase values.
Progress is pIn for enter, pOut for exit, and holdAmount for hold.
The callback follows the [frame phase conditions](REFERENCE-SCENE.md#phases).
A one-frame Cut has no motion callback. Disabled enter/exit effects and phases of 0 frames also skip their callbacks.
Hold runs only when enabled and its strength is positive.

Return null or a [GlyphTransform](../../src/custom-types.ts).
Displacement uses design pixels, rotation uses degrees, scale must be nonnegative, and alpha accepts 0..1.
In enter, hold, then exit order, displacements and rotations add, scales and alpha multiply, and hide values combine with OR.
Custom transforms act on glyphs after built-in geometry changes.
They can combine with built-in pop, wipe, breathe, and drift.
Write enter formulas that return to rest at progress 1, exit formulas that disappear at 1, and hold formulas that rest at 0.

Decor receives frame data, a Canvas2D context, and the current box.
The box is null when all glyphs are hidden.
Draw order is back decor, text, then front decor, with array order within each layer.
The library wraps each callback in save/restore.
Balance any additional save/restore calls inside your callback and return void synchronously.
Use standard Canvas2D drawing methods.

The box is the union of logical glyph rectangles after movement, scale, hiding, and zero alpha.
It does not describe the exact visible boundary after rotation, clipping, or fragmentation.
Whole-Canvas pixel processing belongs to [image effects](REFERENCE-IMAGE.md).

<a id="構成取得と局所変更"></a>
<a id="scene-inspection"></a>

## Scene inspection and local edits

`resolveScene()` synchronously validates all input that needs no fonts and returns a prepared snapshot.
Exclude children and onInspect from its Scene input.
Scene width and height override the supplied configuration dimensions. Fps comes only from that configuration.
Pass the same Cut props that you use in the rendered Scene.

```tsx
import {JizuraScene, JizuraCut, resolveScene} from 'remotion-jizura';
import type {JizuraCutProps, JizuraSceneProps, SceneInspection} from 'remotion-jizura';

const sceneProps = {durationInFrames: 60} satisfies Omit<JizuraSceneProps, 'children' | 'onInspect'>;
const cutPropsArray = [{text: '新しい*朝*', seed: 1234}] satisfies readonly JizuraCutProps[];
const prepared = resolveScene(sceneProps, {width: 640, height: 360, fps: 24}, cutPropsArray);
const handleInspection = (inspection: SceneInspection) => {
  console.log(inspection.stage, inspection.cuts);
};
export const InspectedScene = () => (
  <JizuraScene {...sceneProps} onInspect={handleInspection}>
    {cutPropsArray.map((cut, index) => <JizuraCut key={index} {...cut} />)}
  </JizuraScene>
);
```

The example computes `prepared` without loading a font.
Before rendering it, register the default face or supply a [font source](REFERENCE-SCENE.md#font-measurement).
Prepared Cuts appear in time order and retain declarationIndex.
They include text and emphasis, intervals, phase durations, Cut seeds, resolved fonts and Style, and resolved effects.
Each effect includes group, ID, seed, itemSeed, parameters, explicit parameter keys, optional layer, and custom metadata when applicable.
Prepared snapshots contain no geometry.

`onInspect` reports stage=measured after font preparation, measurement, and the first draw.
It adds static boxes and item geometry.
Read exact item fields in [CutInspection](../../src/inspection.ts).
Empty Scenes also report measured snapshots.
Failed or canceled preparation produces no measured notification.
StrictMode can repeat notifications.

Replacing only the callback does not repeat measurement or notification.
The next completed preparation uses the latest callback.
Both APIs return new detached JSON snapshots.
Their types are readonly, but the objects can be mutated without changing the internal plan.
They contain no functions, Canvas resources, glyph caches, or private definition identities.
Snapshots support diagnostics and comparison, not execution or legacy project compatibility.
To reproduce input, pass saved scalar values to the imported factories.

There is no new public Cut ID.
Example target/reference labels and React keys do not resolve seeds or effects.
Fix Cut timing, text, fonts, Style, Cut and effect seeds, and all resolved parameters to avoid random changes from unrelated Cut edits.
Explicit decor seeds remove slot dependence.
Omitted Cut seeds depend on declaration indices, omitted decor seeds depend on slots, and automatic timing depends on Cut count.

Adding candidates can change automatic selection. Adding custom definitions does not add candidates.
Changes to fonts, dimensions, shared Style, unfixed timing, or effect code do not guarantee identical pixels.
Replacing a callback with the same ID and parameters also triggers measurement.
React memoization uses a private definition identity for this purpose.
That identity appears in neither seeds nor public snapshots.

<a id="公開型の使い分け"></a>
<a id="custom-type-sources"></a>

## Use public types and examples

Read definition, schema, factory, context, placement, and transform types in [custom-types.ts](../../src/custom-types.ts).
Read prepared and measured snapshot fields in [inspection.ts](../../src/inspection.ts).
Read resolved font and Style shapes in [style.ts](../../src/core/style.ts), exported through the public entry.
These source types own field names, generic parameters, unions, and readonly rules.

For complete definitions, use [custom/effects.tsx](../../examples/custom/effects.tsx).
For Scene integration, use [CustomEffects.tsx](../../examples/custom/CustomEffects.tsx).
Import public types from [remotion-jizura](../../src/index.ts) in consumer code.
