# remotion-jizura

Draw lyric motion on a [Remotion](https://www.remotion.dev/) canvas.
Split text into timed Cuts, choose text layouts, entrances, holds, exits and decoration, and reproduce the same frame from fixed inputs and seeds.

Browse the Japanese and English [motion catalog](https://paithiov909.github.io/remotion-jizura/). See the [Pages guide](site/README.md#github-pages) for updates.

## Install the local alpha

The package is not published to npm.
Use the [development guide](docs/remotion/DEVELOPMENT.md#local-tarball) to make a tarball from a repository checkout that you can access.

Install the tarball in your Remotion application using the peer ranges below.
These peer dependencies are packages that your application supplies.

```sh
npm install /absolute/path/to/remotion-jizura-0.1.0-alpha.0.tgz react@^19.3.0 react-dom@^19.3.0 remotion@^4.0.532
# Optional web preview:
npm install @remotion/player@"$(node -p "require('remotion').VERSION")"
```

Use Node.js and npm versions that the dependencies support.
If your app already supplies compatible peers, install only the tarball.
For additional `@remotion/*` packages, use matching versions.

Read [docs/remotion/API.md](docs/remotion/API.md) for the detailed API reference.

## A complete Composition

Place a font file at `public/NotoSansJP.ttf` in your Remotion application.
The package does not include or fetch fonts.

The [repository font guide](docs/remotion/DEVELOPMENT.md#comparison-font-and-preview) names the font for comparisons and its OFL license notice.

A Scene draws its Cuts on one canvas.

```tsx
import {Composition, registerRoot, staticFile} from 'remotion';
import {JizuraScene, JizuraCut, parseLines} from 'remotion-jizura';

export const Lyrics = ({fontSrc = staticFile('NotoSansJP.ttf')}: {fontSrc?: string}) => (
  <JizuraScene durationInFrames={60} seed={20260922}
    font={{family: 'Noto Sans JP', weight: 700, src: fontSrc}}
    style={{fontSize: 64}}>
    {parseLines('新しい/朝が来た\n*希望*の朝だ').map((text, index) => (
      <JizuraCut key={index} text={text} seed={1234 + index} />
    ))}
  </JizuraScene>
);

const Root = () => (
  <Composition id="Lyrics" component={Lyrics} durationInFrames={60}
    width={640} height={360} fps={24} defaultProps={{}} />
);
registerRoot(Root);
```

This example creates three Cuts at `[0,20)`, `[20,40)`, and `[40,60)`.
Each interval includes its first frame and excludes its last frame.
The example draws `希望` in the emphasis color.

Automatic candidates are effects that the Scene can select.
If you omit effects, the Scene selects them from these candidates with repeatable results.
The Scene uses the Composition width and height by default.
You must always supply the Scene duration.

The Scene accepts direct `JizuraCut` elements, arrays, and Fragments.
Do not place a custom component or `Sequence` inside the Scene.
If you need to offset a Scene, put `Sequence` around it.

## Fonts and appearance

`font.src` can be a reachable URL or the result of `staticFile()`.
If you omit `font.src`, register a matching `FontFace` or CSS `@font-face` before you mount the Scene.
The default font family is Noto Sans JP, with weight 700 and style normal.

Missing, conflicting, failed, or timed-out font faces cause `E_FONT`.
CORS is the browser rule for access across website origins.
If you get `E_FONT`, make sure that the font URL and public directory are correct.
Also make sure that CORS permits access to the font.

Video rendering waits for font preparation and drawing.
The Player pauses playback until the current frame is ready.

A Cut's `font` replaces the whole Scene `FontSpec`, which describes the font.
A Cut's `style` overrides the fields that you define. The `style` property controls drawing and does not accept CSS.

A palette is a set of named colors. The Cut palette keys merge with the Scene palette keys.

The `fontSize` value is the upper limit for text size.
The `track` value controls character spacing. The `lead` value controls line spacing.
Both values use em.

Colors accept only #RGB or #RRGGBB values.
The default background is `#111111`. Use `background={null}` for a transparent background.

Read the [font, Style, and Canvas rules](docs/remotion/REFERENCE-SCENE.md) for details.

## Timing and effect choices

Frame values must be safe integers, which JavaScript represents exactly.
If you omit `from` on every Cut, the Scene reserves explicit durations first.
It shares the remaining frames among Cuts without durations.

If you supply any `from`, supply `from` and `durationInFrames` on every Cut.
All Cut intervals must fit within the Scene. They cannot overlap.
Gaps show the Scene background. Frames outside the Scene clear the canvas.

The Scene uses the local frame from its enclosing Sequence directly.
A local frame counts from the start of the Sequence.
At 24fps, `motionFps={12}` repeats each motion pose for two frames without delaying Cut switches.
Read the [timing and phase rules](docs/remotion/REFERENCE-SCENE.md#timing) for details.

An effect factory is a function that creates an effect declaration.
Choose effect IDs or factories for your Cuts. Set only the parameters that you need.

```tsx
import {JizuraCut, center, pop, jitter, brackets} from 'remotion-jizura';

const selectedCut = (
  <JizuraCut text="新しい*朝*" seed={0}
    layout={center({params: {sx: 1, ox: 0, oy: 0, sub: false, under: false}})}
    enter={pop({seed: 123})} exit="shrink"
    hold={jitter({params: {amount: 1}})}
    decor={[brackets({params: {pad: 18, stroke: 2.2, accent: false}})]} />
);
// Place {selectedCut} directly inside your Scene.
```

If you omit an effect group, the Scene selects an automatic candidate.
If you omit parameters, the package can generate them from seeds.
To control local changes, fix the Cut seeds, effect seeds, and parameters.
The order of decoration effects affects omitted seeds.
Use `enter={null} exit={null} hold={null} decor={[]}` to disable motion and decoration.

Read the [effect reference](docs/remotion/REFERENCE-EFFECTS.md) for shared selection, seed, and composition rules.
Use `getEffectCatalog()` for individual parameter bounds, defaults, and limits.
Use `resolveScene()` for actual text/decor defaults after seed resolution.

## Further use

Use these references for additional features:

- Read the [API guide and public source types](docs/remotion/API.md) for component properties, declarations, and the reference map.
- Read [Text parsing](docs/remotion/REFERENCE-TEXT.md) for manual `/` boundaries, `*emphasis*`, escapes, and automatic splitting.
- Read [Custom effects and inspection](docs/remotion/REFERENCE-CUSTOM.md) to define factories and inspect results with `resolveScene` and `onInspect`.
- Read [Native image effects](docs/remotion/REFERENCE-IMAGE.md) for descriptors, caller clocks, and `CanvasImage` or one `HtmlInCanvas` wrapper.
- Read [Catalog/search](docs/remotion/REFERENCE-CATALOG.md) for search by ID, name, text, group, or origin and explicit factory imports.
- Read [Errors](docs/remotion/REFERENCE-ERRORS.md) for error codes, paths, and font diagnosis.

Use the [development guide](docs/remotion/DEVELOPMENT.md) for repository setup, preview commands, and package testing.
Use the [documentation guide](docs/remotion/README.md) to find related references.
Read [Porting](docs/remotion/PORTING.md) for shared definitions and effect additions.
Read the [site guide](site/README.md) for manifest-selected demos and Japanese translation review.
Technical completion, listing, publication, and human viewing are separate.
Routine package tests are separate from tests of selected effects, sources, and drawings.

## License

[MIT License](LICENSE).

Dependency licenses apply to their respective components.
Read the [third-party notices](THIRD_PARTY_NOTICES.md) for those components.
