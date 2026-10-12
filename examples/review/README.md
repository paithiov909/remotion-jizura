# Fixed effect drawings

[ReviewWorkbench.tsx](ReviewWorkbench.tsx) is a drawing component with no editing
or persistence controls. [inputs.tsx](inputs.tsx) retains all nine fixed inputs:
center/pop/wipe/drift/breathe/kasumi/checkerStrip, combined and edited. The last
is a fixed technical input. It does not represent a UI editing state.

The two 60-frame Cuts use Noto Sans JP 700/normal, 640×360/24fps, Scene seed 20260922,
Cut seeds 1234/5678, explicit effect seeds and fixed center/decor params.
`target`/`reference` are example labels, not public Cut identifiers. Catalog
previews use the seven single-effect inputs. The ordinary Studio composition
`ReviewWorkbench` renders `combined`. `onInspect` still forwards measured Scene data.

Prepare the [fixed font and OFL](../../docs/remotion/DEVELOPMENT.md#comparison-font-and-preview), install the root
lockfile dependencies and build the package. Local Chrome and ffmpeg/ffprobe
are required. `JIZURA_BROWSER` overrides `/usr/bin/google-chrome`.

```sh
npm run build
node tests/catalog-samples.mjs --candidate=center --stills-only
# Generate the fixed drawings' nine catalog movies:
node tests/catalog-samples.mjs
node tests/catalog-browser.mjs --all
```

The sample command writes `sample-<candidate>-<frame>.png`, 60-frame MP4s and
`catalog-samples-result.json` under ignored `artifacts/remotion/stage08/`.
These are fixed rendering/media exports with no source-saving or approval workflow.
Browse the current [catalog](../catalog/README.md) for normal Player playback.

Keep fixture inputs separate from shared implementation facts.
Use the [effects reference](../../docs/remotion/REFERENCE-EFFECTS.md) and `getEffectCatalog()` for those facts.
Media capture does not establish baseline acceptance, site publication, or human design approval.
