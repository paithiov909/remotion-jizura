<a id="remotion-native画像effect"></a>
<a id="image-reference"></a>

# Remotion native image effects

[API entry](API.md). `sliceGlitch()` returns a Remotion `EffectDescriptor`.
Read [SliceGlitchParams and its descriptor](../../src/effects/slice-glitch.ts) for parameter fields, defaults, meanings, and input validation.
The descriptor's `definition.schema` owns its fixed defaults and Remotion `InteractivitySchema`.
The [catalog](REFERENCE-CATALOG.md#catalog-records) reads these facts and adds units, requirements, and constraints.

The factory also accepts Remotion's common `disabled?: boolean` configuration.
This field is not a key of SliceGlitchParams.
Omitted or undefined slice parameters use descriptor defaults.
Unknown keys, null, invalid types, nonfinite numbers, or values outside input bounds cause `TypeError` at factory creation.
These errors do not use the text library's JizuraError contract.
Remotion's InteractivitySchema is separate from the custom text/decor EffectSchema.

<a id="image-timing"></a>

## Caller timing and resources

Image effects are separate from Cut declarations.
Do not pass them to Scene or Cut effect props or fx.
Use `CanvasImage.effects` for an independent image, or `HtmlInCanvas.effects` for captured HTML content.
The caller supplies frame, fps, and seed.
The factory uses no hooks and does not add Composition or Sequence start positions.
Its clock is independent of Scene.motionFps.

Use Cut-local frame values when the pattern must restart at each Cut.
The [integration example](../../examples/image-effects/ImageEffects.tsx) passes the same Cut declarations to `resolveScene()`.
It uses resolved `[from,end)` intervals, Cut seeds, and frame-from.
It disables processing in gaps and at the Cut end, and restarts at frame 0 at each Cut start.
This is caller integration, not a new Cut.fx, decor, or saved-project contract.

The descriptor uses Canvas2D and stateless parameters without previous-frame buffers or history.
Remotion owns target and effect-chain resources.
No text resource hook is added.
The effect key accounts for resolved parameters and Remotion's disabled value.
Within one target, effects run in array order.
Blur then slice and slice then blur produce different processing orders.
Read individual processing behavior in the descriptor and catalog instead of inferring legacy pixel, planner, or seed compatibility.

<a id="image-integration"></a>

## Scene capture and browser requirements

The JIZURA integration uses one caller-owned `HtmlInCanvas` wrapper.
An ordinary Canvas does not gain Remotion effects props, and the Scene exposes no internal ref for this purpose.
With `background={null}`, capture processes text and decor without a base fill.
With a colored Scene background, capture includes that fill.
DOM and backgrounds outside the wrapper remain outside processing.
Combined processing of multiple Scenes or arbitrary DOM is not guaranteed.

The prototype uses Remotion 4 and Chrome 149 or later with the HTML-in-Canvas flag.
A regular JIZURA canvas inside one wrapper does not require nesting support.
Remotion 4.0.532 rejects nested wrappers. For nested captures, see the [Remotion browser and rendering requirements](https://www.remotion.dev/docs/html-in-canvas#nested-html-in-canvas).
This integration does not promise portable processing of all DOM content.
The comparison harness uses pixelDensity 1, Chromium with swangle and automatic backend selection for blur, and Canvas2D for slice.

The Scene's existing wait handles cover fonts and the first Canvas draw.
HtmlInCanvas handles capture, effect-chain processing, and paint readiness.
There is no separate production setTimeout synchronization or new output callback.
See [PORTING](PORTING.md) for backend and capture conditions.
The unresolved [technical issue](https://github.com/paithiov909/remotion-jizura/issues/11) covers 1080p, swangle, and image-effect performance.

<a id="image-example"></a>

## Independent image example

This example supplies the current frame directly.
For a Cut-specific clock, subtract its resolved start frame first.
Keep the same fps in the Composition and the image configuration.

```tsx
import {CanvasImage, staticFile, useCurrentFrame} from 'remotion';
import {sliceGlitch} from 'remotion-jizura';
export const GlitchedImage = () => {
  const frame = useCurrentFrame();
  return <CanvasImage src={staticFile('image.png')}
    effects={[sliceGlitch({seed: 1234, frame, fps: 24})]} />;
};
```

## Remotion blur

Remotion supplies `blur()` through `@remotion/effects`. Match its version to `remotion`.
This integration example stays outside the public motion catalog.
Pass a finite radius in pixels to the factory. The editor range and default are hints.

Wrap an existing 640 × 360 scene to vary the blur radius from 0 to 12 pixels and back over 96 frames.

```tsx
import type {ReactNode} from 'react';
import {HtmlInCanvas, useCurrentFrame} from 'remotion';
import {blur} from '@remotion/effects/blur';

export const BlurredScene = ({children}: {children: ReactNode}) => {
  const frame = useCurrentFrame();
  const radius = 6 - 6 * Math.cos(frame / 96 * Math.PI * 2);
  return <HtmlInCanvas width={640} height={360} pixelDensity={1}
    effects={[blur({radius})]}>{children}</HtmlInCanvas>;
};
```

Check the rendered frames on the target browser. If automatic backend selection produces
blank frames, try `preferredEffectBackend: 'webgl2'` in the Remotion renderer options.
See the [combined example](../../examples/image-effects/ImageEffects.tsx) for ordering blur and `sliceGlitch()`.
