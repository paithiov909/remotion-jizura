# remotion-jizura API

This guide introduces the public root ESM import for `0.1.0-alpha.0`.
ESM is the JavaScript module format that the package exports.
The [public entry](../../src/index.ts) and its exported types own exact signatures and fields.
Use the [package README](../../README.md) for installation and Composition registration.
The package is not published to npm. Browse the [motion catalog](https://paithiov909.github.io/remotion-jizura/).

## Reference map

| Topic | Owner |
| --- | --- |
| Scene and Cut, time, fonts, Style, and Canvas | [Scene reference](REFERENCE-SCENE.md) |
| Text, emphasis, escapes, parsing, and limits | [Text reference](REFERENCE-TEXT.md) |
| Effect selection, seeds, parameters, and composition | [Effects reference](REFERENCE-EFFECTS.md) |
| Caller definitions, geometry, and inspection | [Custom reference](REFERENCE-CUSTOM.md) |
| Native image descriptors and browser requirements | [Image reference](REFERENCE-IMAGE.md) |
| Discovery records, search, and package/site boundaries | [Catalog reference](REFERENCE-CATALOG.md) |
| Input errors and font diagnosis | [Errors reference](REFERENCE-ERRORS.md) |
| Exports and public types | [Public entry](../../src/index.ts) and [public types](../../src/types.ts) |

Use [Development](DEVELOPMENT.md) for commands and [Testing](TESTING.md) for evidence boundaries.
Individual effect facts come from shared definitions through `getEffectCatalog()`.
Use the references for shared rules rather than a copied parameter inventory.

<a id="sceneとcut"></a>

## Scene and Cut

A Scene draws its declared Cuts on one canvas. A Cut declares text and effects.
Place the Scene inside a Remotion Composition or Player, and supply its duration.
Use direct Cuts, arrays, or Fragments as children.
Put an offsetting `Sequence` around the Scene.

```tsx
import {JizuraScene, JizuraCut} from 'remotion-jizura';
import {staticFile} from 'remotion';
const Scene = () => (
  <JizuraScene durationInFrames={60}
    font={{family: 'Noto Sans JP', src: staticFile('NotoSansJP.ttf')}}>
    <JizuraCut text="新しい*朝*" seed={1234} />
  </JizuraScene>
);
```

Read the [Scene collection rules](REFERENCE-SCENE.md#scene-collection) for accepted children and dimensions.
Use [JizuraSceneProps and JizuraCutProps](../../src/types.ts) for the exact prop types.
The reserved `treat/bg/cam/fx/trans` fields accept only `undefined` or `null`.
They do not provide image-effect inputs.

<a id="時間と再現条件"></a>

## Timing and reproducibility

Cut intervals include their first frame and exclude their end frame.
The Scene uses the local frame from an enclosing `Sequence`.
If any Cut supplies `from`, every Cut must supply `from` and `durationInFrames`.

Read [Timing](REFERENCE-SCENE.md#timing) for frame allocation and entrance/exit budgets.
Read [Motion clock](REFERENCE-SCENE.md#motion-clock) for `motionFps`.
Fix Cut seeds, effect seeds, inputs, fonts, dimensions, and the browser/backend for repeatable frames.
Read [Effect seeds](REFERENCE-EFFECTS.md#effect-seeds) for seed derivation and compatibility limits.

<a id="fontspecとstyle"></a>

## Fonts and Style

The package does not include or fetch fonts.
Supply a reachable `font.src`, or register the exact font face before mounting the Scene.
A Cut font replaces the whole Scene font. Cut Style overrides merge defined fields and palette keys.

`JizuraStyle` controls canvas drawing and does not accept CSS.
Read [Fonts and Style](REFERENCE-SCENE.md#fonts-style) for inheritance and values.
Read [Font diagnosis](REFERENCE-ERRORS.md#font-diagnostics) when preparation fails with `E_FONT`.

## Parser

`parseLines()` returns structured text without a DOM.
Use `/` for manual Cut boundaries and `*…*` for emphasis.
Pass each returned chunk directly to a Cut.

The [Text reference](REFERENCE-TEXT.md) owns normalization, escapes, automatic splitting, limits, and an exact output example.
Use [public text types](../../src/types.ts) for the return structure.
The parser does not interpret LRC, BPM, audio, or metadata.

<a id="effect指定"></a>

## Effect selection

An effect factory creates a declaration for a Cut.
Pass a supported ID or its factory declaration to the matching group.
Omitted groups use automatic candidates. Use `null` for disabled motion and `[]` for disabled decoration.

```tsx
import {JizuraCut, center, pop, kasumi} from 'remotion-jizura';
const cut = <JizuraCut text="新しい*朝*" seed={0}
  layout={center({params: {sx: 1}})} enter={pop({seed: 0})}
  decor={[kasumi({seed: 889})]} />;
const still = <JizuraCut text="静止"
  layout={center({params: {sx: 1, track: 0.06, sub: false,
    under: false, accent: false, ox: 0, oy: 0}})}
  enter={null} hold={null} exit={null} decor={[]} />;
```

Read [Effect selection](REFERENCE-EFFECTS.md#effect-selection) for accepted inputs and automatic candidate order.
Read [Effect composition](REFERENCE-EFFECTS.md#effect-composition) for layers and layout interactions.
Use `getEffectCatalog()` for individual parameter meaning, bounds, defaults, requirements, and limitations.
Use `resolveScene()` to inspect actual text/decor parameters after seed resolution.

### Screen-space backgrounds

Use `decor={[seigaiha()]}` for a pattern that restarts on each Cut and disappears in gaps.
For a continuous layer, clear a separate Canvas each frame and call `drawBackground` from `remotion-jizura`
before drawing content. The palette describes colors for contrast. Set the base fill separately.

```ts
drawBackground(ctx, {width, height, seconds: frame / fps, seed: 42, palette: {accent: "#ffcc88"}},
  {id: "seigaiha", right: true});
```

### Camera movement

Use `decor={[pushIn({params: {zoom: 1.2}})]}` to enlarge a Cut's text and decorations together.
The scene background and the seigaiha pattern stay in screen space. Leave room around the text.

For arbitrary React children, import `evaluateCamera` from `remotion-jizura`.
Apply the returned style to a composition-sized wrapper inside any existing transform.

```tsx
const camera = evaluateCamera(
  {localFrame: frame, fps, durationInFrames, width, height, seed: 42},
  ({progress}) => ({scaleX: 1 + 0.2 * progress, scaleY: 1 + 0.2 * progress}),
);
return <div style={{width, height, ...camera.style}}>{children}</div>;
```

The callback receives the input fields, elapsed seconds and progress from zero to one
(zero for a single frame). Keep it deterministic. The matrix scales, shears along X,
rotates around the frame center, then translates in pixels. Angles use degrees.
For Canvas, call `ctx.transform(...camera.matrix)` between `save()` and `restore()`.


<a id="独自effectとinspection"></a>

## Custom effects and inspection

The public `defineLayoutEffect`, `defineMotionEffect`, and `defineDecorEffect` functions create caller-owned factories.
Keep definitions outside React renders. Pass the original factory declaration to its group.
Save scalar inputs, import the definition, and call the factory again to reproduce it.

`resolveScene()` returns a prepared snapshot without font preparation.
`onInspect` receives measured geometry after font preparation and the first draw.
A snapshot is detached data about the Scene. It does not contain executable definitions or a Canvas.
Read [Custom effects and inspection](REFERENCE-CUSTOM.md) for callbacks, schemas, geometry limits, and an executable inspection example.

<a id="native画像とcatalog"></a>

## Native image effects and catalog

A native image descriptor configures a Remotion image effect.
`sliceGlitch()` returns this descriptor for `CanvasImage.effects` or one `HtmlInCanvas.effects` wrapper.
The caller supplies frame, fps, and seed. Read the [Image reference](REFERENCE-IMAGE.md) for clocks, defaults, and browser requirements.

`getEffectCatalog()` returns frozen discovery records. It does not register executable effects.
Import each factory explicitly. Caller examples and standard Remotion blur stay outside the package catalog.
Read the [Catalog reference](REFERENCE-CATALOG.md) for search and the package/site boundaries.

<a id="errorsと制約"></a>

## Errors and limitations

`JizuraError` carries a code and input path. Its message text is not fixed.
Invalid native image options and catalog query keys use `TypeError`.
Read the [Errors reference](REFERENCE-ERRORS.md) for codes and font failure recovery.

Overlapping Cuts, transitions, grapheme layout, LRC/audio/beat input, AE/CEP, and all legacy effects are outside the current contract.
[Issue #11](https://github.com/paithiov909/remotion-jizura/issues/11) tracks 1080p text edge differences, swangle text reproducibility, and image-effect performance.
