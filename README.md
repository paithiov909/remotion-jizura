# remotion-jizura

Draw lyric motion directly on a Remotion canvas. Split text into timed Cuts,
choose text layouts, entrances, holds, exits and decoration, and reproduce the
same frame from fixed inputs and seeds.

This ESM package is **0.1.0-alpha.0**. It includes twelve text/decor effects,
caller-defined effects, configuration inspection, and an experimental native
image effect. Audio analysis, LRC/BPM synchronization and beat snapping belong
to your application. Legacy project/planner compatibility and AE/CEP integration
are outside the package's scope.

## Install the local alpha

The package has **not been published to npm**. Obtain a local tarball from an
authorized repository checkout using the [development guide](docs/remotion/DEVELOPMENT.md#local-tarball).
Install it with its exact peers in your Remotion application:

```sh
npm install /absolute/path/to/remotion-jizura-0.1.0-alpha.0.tgz react@19.3.0 react-dom@19.3.0 remotion@4.0.532
# Optional web preview:
npm install @remotion/player@4.0.532
```

Use Node.js and npm supported by the dependencies; this repository does not pin
their versions.
React, React DOM and Remotion versions above are the supported peer combination.
Use matching versions for any additional `@remotion/*` packages. Import from
`remotion-jizura`; CommonJS and deep imports are unsupported.

Detailed references are maintained in this repository under
[docs/remotion/API.md](docs/remotion/API.md). The tarball contains built code,
declarations, this README, LICENSE and the manifest; it does not include the
repository's detailed docs or examples.

## A complete Composition

Place a font file at `public/NotoSansJP.ttf` in your Remotion application. The
package does not bundle or fetch fonts. Preserve the font's license when sharing
it; the [repository font guide](docs/remotion/DEVELOPMENT.md#比較フォントとpreview)
identifies the comparison font and its OFL notice.

Save this as your Remotion entry, such as `src/index.tsx`:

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

This creates three Cuts at `[0,20)`, `[20,40)` and `[40,60)` and colors `希望`
with the emphasis color. Omitted effects are chosen reproducibly from the
original seven candidates. Scene width/height default to the Composition;
Scene duration is always required.

The Scene collects direct `JizuraCut` elements, arrays and Fragments. Build Cut
arrays in the caller; a custom component or `Sequence` inside the Scene is an
unsupported child. Put `Sequence` **around** a Scene when offsetting it.

## Fonts and appearance

`font.src` may be a reachable URL or `staticFile()` result. Without it, register
a matching `FontFace` or CSS `@font-face` before mounting. The default family is
Noto Sans JP, weight700, normal. Missing, conflicting, failed or timed-out faces
throw `E_FONT`; check the font URL, public directory and CORS. Rendering waits
for preparation, and Player playback buffers until the current frame is ready.

A Cut's `font` replaces the whole Scene FontSpec. Cut `style` overrides defined
fields and merges palette keys. `style` is a drawing configuration, not CSS:
fontSize is a fit upper limit, track/lead use em, and colors accept only #RGB or
#RRGGBB. The default background is `#111111`; `background={null}` is transparent.
See [font, Style and Canvas rules](docs/remotion/REFERENCE-SCENE.md).

## Timing and effect choices

Frame values are safe integers. With every `from` omitted, explicit durations
are reserved first and the remaining frames are shared by unspecified Cuts.
If any `from` is supplied, supply `from` and `durationInFrames` on every Cut.
Intervals must fit within the Scene and cannot overlap. Gaps show the Scene
background; frames outside the Scene clear the canvas.

The Scene uses its enclosing Sequence's local frame directly. For a 24fps
Composition, `motionFps={12}` repeats motion poses on twos without delaying Cut
switches. See [timing and phase rules](docs/remotion/REFERENCE-SCENE.md#時間配分とframe評価).

Inside a font-ready Scene, choose IDs or factories and fix only the options you
need:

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

| Group | Automatic candidates | Additional explicit choices | Disable |
| --- | --- | --- | --- |
| layout | center | mixed, custom layout | Required |
| enter | pop, wipe | slideLeft, custom enter | null |
| hold | breathe | jitter, custom hold | null |
| exit | drift | shrink, custom exit | null |
| decor | One kasumi or checkerStrip | brackets, custom decor | [] |

Seed0, numeric0 and false are preserved. Omitted parameters may be seeded;
fix Cut/effect seeds and parameters to control local changes. Decor order affects
omitted seeds. `enter={null} exit={null} hold={null} decor={[]}` disables motion
and decoration; center parameters can still produce offsets, subtitle or
underline. Full parameter bounds and limitations are in the
[effect reference](docs/remotion/REFERENCE-EFFECTS.md).

## Further use

- [API entry and all public exports](docs/remotion/API.md): props, declarations and reference map.
- [Text parsing](docs/remotion/REFERENCE-TEXT.md): manual `/` boundaries, `*emphasis*`, escapes and auto splitting.
- [Custom effects and inspection](docs/remotion/REFERENCE-CUSTOM.md): define factories in caller code; inspect with `resolveScene` and `onInspect`.
- [Native image effects](docs/remotion/REFERENCE-IMAGE.md): `sliceGlitch` with `CanvasImage` or one `HtmlInCanvas` wrapper; experimental browser requirements apply.
- [Catalog/search](docs/remotion/REFERENCE-CATALOG.md): search ID/name/text/group/origin; import a factory to execute it.
- [Errors](docs/remotion/REFERENCE-ERRORS.md): codes, paths and font diagnosis.

The public site URL is **not yet available**. The [package site](site/README.md)
provides Japanese/English introductions and 17 fixed motion demos, with Players
loaded on request and rendered videos for HTML-in-Canvas examples. Build and
preview it locally using the site guide. Same-environment determinism does not
guarantee identical pixels across
fonts, OSes, browsers or GPUs. Known high-resolution/backend/performance limits
remain in the [rendering/performance issue](https://github.com/paithiov909/remotion-jizura/issues/11).

Repository setup, preview commands and validation belong in the
[development guide](docs/remotion/DEVELOPMENT.md) and
[documentation guide](docs/remotion/README.md). Routine package checks and selected
effect/source/drawing validation are separate; human catalog feedback is optional.

[MIT License](LICENSE). Dependency licenses and [third-party notices](THIRD_PARTY_NOTICES.md)
apply to their respective components.
