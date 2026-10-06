# Fixed effect drawings retained from stage08

Task15 retired `ReviewPlayer`, `/?review`, storage/edit/restore operations and
their UI/Studio-saving tests. Historical results remain in the
[stage08 memo](../../docs/remotion/08-review-workbench.md).

[ReviewWorkbench.tsx](ReviewWorkbench.tsx) is a drawing component with no editing
or persistence controls. [inputs.tsx](inputs.tsx) retains all nine fixed inputs:
center/pop/wipe/drift/breathe/kasumi/checkerStrip, combined and edited. The last
is a fixed technical input, rather than a UI editing state.

The two 60-frame Cuts use Noto Sans JP700/normal, 640×360/24fps, Scene seed20260922,
Cut seeds1234/5678, explicit effect seeds and fixed center/decor params.
`target`/`reference` are example labels, not public Cut identifiers. Catalog
previews use the seven single-effect inputs; the ordinary Studio composition
`ReviewWorkbench` renders `combined`. `onInspect` still forwards measured Scene data.

Prepare the [fixed font and OFL](../../docs/remotion/DEVELOPMENT.md#比較フォントとpreview), install the root
lockfile dependencies and build the package. Local Chrome and ffmpeg/ffprobe
are required; `JIZURA_BROWSER` overrides `/usr/bin/google-chrome`.

```sh
npm run build
node tests/catalog-samples.mjs --candidate=center --stills-only
# Generate the fixed drawings' nine catalog movies at concurrency1:
node tests/catalog-samples.mjs
node tests/catalog-browser.mjs --all
```

The sample command writes `sample-<candidate>-<frame>.png`, 60-frame MP4s and
`catalog-samples-result.json` under ignored `artifacts/remotion/stage08/`.
It never writes historical Player PNGs or the stage08 review result. These are
fixed rendering/media exports; no source saving, settings roundtrip or approval.
Browse the current [catalog](../catalog/README.md) for normal Player playback.
