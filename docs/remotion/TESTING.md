<a id="通常回帰と対象指定の技術検証"></a>

# Routine regression and selected technical validation

Run all commands from the repository root.
`npm run check` runs routine contracts. Keep exhaustive new effect drawings out of routine CI.
Use [Development](DEVELOPMENT.md) for tool, font, browser, and output prerequisites.

`npm run site:check` inspects types and listed demo correspondence without media generation.
The accepted Japanese translation and manifest coverage implementation is also required. Read the [site guide](../../site/README.md#translation-review).
`site:media` → `site:build` → `site:test` is a separate, optional media and browser workflow.
It is not a prerequisite for routine package checks.

| Entry | Inputs and prerequisites | Evidence |
| --- | --- | --- |
| `npm run check` / `npm test` | Root dependencies, TS/TSX, ESM and declarations build | Shared contracts and lightweight factory availability. No real fonts or expected images |
| `npm run check:consumer` | Real tarball, registry or npm cache, external TypeScript/imports | Public types, exports, deep-import rejection, all emitted imports. Zero drawings, no fonts/Chrome/ffmpeg/old reports |
| `npm run test:effect -- --effect=slideLeft` | Built dist, Node, selected old reference | Effect formulas, geometry, endpoints. No real fonts or PNG evidence |
| `npm run validate:effect -- --case=slideLeft --stills-only` | Built dist, fixed font, Chrome, ffmpeg/ffprobe | Selected Player/direct Canvas/Remotion PNGs, old source reference, seek/remount/cache/edit/restore/clear, deliberate failures |
| `npm run test:effect -- --reference` | Retained utilities, layout, and planner | Historical parser, seeds, and parameter call order. Separate from routine checks |
| `npm run test:effect -- --harness` | Port cases and metrics | Rejection of blank images, pixel changes, stale props, and inconsistent cases |

Use `node scripts/test-contracts.mjs --list` for the explicit routine file list.
It contains `scaffold.test.mjs`, `text.test.mjs`, `scene-plan.test.mjs`, `canvas.test.mjs`, and `frame.test.mjs`.
It also contains `effects.test.mjs`, `custom.test.mjs`, `image-effects.test.mjs`, `catalog.test.mjs`, `batch.test.mjs`, and `availability.test.mjs`.
Node uses mocked fonts and measurement stubs. A few representative contracts cover the shared renderer.
The `no-legacy.mjs` module hook rejects direct and indirect old reference imports.

CI runs routine checks, the zero-drawing consumer, documentation links, translations, site structure, retained legacy/prototype checks, and pack dry-run.
The legacy app retains its own tests. These do not restore old comparisons to routine Remotion tests.

Individual assertions live in `effects-individual.test.mjs`, `batch-individual.test.mjs`, `catalog-individual.test.mjs`, and `image-effects-individual.test.mjs`.
They also live in `text-individual.test.mjs` and `scene-plan-individual.test.mjs`.
`port.test.mjs` belongs to the individual harness.
Do not run these files through a root glob. The selected runner chooses test names and catalog IDs.

## Documentation links

Run `npm run check:docs` from the repository root.
The command inspects local links in current documentation and root, example, and site READMEs.
The command checks paths, explicit HTML anchors, heading fragments, and link references.
It checks protected source paths as link targets without changing those files.
It ignores code blocks and external URLs. It does not fetch fonts, prepare media, or render.
Heading fragments retain Japanese compatibility anchors and use numbered suffixes for repeated headings.
Failure fixtures run with the same command. Export coverage and generated documents are outside this check.

<a id="対象選択"></a>

## Target selection

```sh
npm run build
npm run test:effect -- --list
npm run test:effect -- --effect=pop,slideLeft,sliceGlitch
npm run test:effect -- --batch=stage13
npm run validate:effect -- --list
npm run validate:effect -- --effect=pop --plan
npm run validate:effect -- --case=pop,slideLeft,image-glitch --stills-only
npm run validate:effect -- --batch=caller --stills-only
# Select all only when needed. Keep heavy rendering outside routine CI.
npm run test:effect -- --all
npm run validate:effect -- --all
```

Node batches are `initial`, `stage13`, and `native`.
Drawing batches are `initial`, `stage13`, `caller`, and `native`.
Use `--list` for current cases. Without arguments, the runners print usage and lists only.
A modifier such as `--stills-only` without a selector fails.
`--plan` prints only selected cases without fonts, bundles, or Chrome.
Unknown effects, cases, or batches fail before startup.

Drawing `--effect` selects every condition case for the primary preset.
For example, `slideLeft` selects slideLeft/slide-single/slide-multiline.
`sliceGlitch` selects glitch/combined/reverse/independent cases.
The caller offsetLines/glyphWave/boxRule definitions share the custom case.
Select combined cases through `--case` or a fixed batch.
Keep supporting layout/motion/decor and deliberate failure gates within selected cases.
A gate is a condition that must pass.

Selected Node tests still import or register some shared helpers and old references.
They do not run assertions for unselected tests.
A single drawing case still prepares the shared preview/Remotion bundle with all definitions, references, caller examples, and standard blur.
Console output and `result.selection.caseIds` record the actual executed cases.

`--stills-only` skips videos only.
Cases with `parallel:true` retain sequential comparisons of render concurrency 1 and 2.
On the 16GB host, keep Chrome, builds, and rendering in sequence. Run stills one at a time.
For a focused run without parallel comparison, select a case such as pop, slideLeft, or image-glitch.
Read [Porting](PORTING.md#comparison-types) for fixed font/hash, backend, capture paths, and tolerance conditions.
Do not replace baselines to make a run pass.

New runs write `result.json` and `handoff.json`.
Keep technical results, agent visual inspection, listing, and later feedback separate.
Record commands, results, visual scope, and listing handoff in the Issue or pull request.

<a id="外部consumerの描画と保全した固定suite"></a>

## Consumer drawings

```sh
# Public boundary only. No historical stage07 report is required.
npm run check:consumer
# Optional stage07 drawings. Compare selected frames with historical scene-result.json hashes.
node tests/consumer-validation.mjs --frames=3,80
# Selected variants/candidates only. These do not run the eleven stage07 PNGs.
node tests/custom-consumer.mjs --case=baseline
node tests/image-effects-consumer.mjs --case=image
node tests/batch-consumer.mjs --case=slideLeft
# Explicit motion tarball drawings. No historical stage report is required.
node tests/motion-consumer.mjs --effect=spin,fadeStagger,waveIn
node tests/motion-consumer.mjs --effect=wave,orbitSmall,dangle
```

For each selected motion effect, motion-consumer compares five external tarball PNGs with fresh workspace PNGs by exact raw pixels.
Use `--effect` to select targets. This consumer does not test videos or old planner compatibility.

Consumer `--list` prints variants, and `--all` selects every variant/candidate.
Without arguments, individual consumers print usage.
Type/import checks cover public types. Selectors limit drawings.
Custom baseline/edited variants each compare 11 PNGs with `stage09/custom-result.json`.
Native lyrics/image/scene variants compare 5/1/1 PNGs with `stage10/image-effects-result.json`.
Batch variants compare five PNGs with fresh local exports in the same environment.
Their 60-frame videos use concurrency 1 and full decoding.

Individual consumers call `consumer-validation.mjs --prepare-render` to install the tarball and renderer dependencies.
They do not run stage07 drawings.
The helper prepares fixed fonts and OFL in `.cache/remotion/fonts/`, makes sure that hashes match, and copies them to the consumer public directory.
Only missing caches require network access.
If existing comparison reports or images were deleted, rerun their workspace drawing harness.

Boundary results and archives use ignored `artifacts/remotion/stage16/consumer/`. Installations use `/tmp/`.
Individual evidence uses stage09/10/13. A result file records only the most recent selected targets.

| Retained entry | Explicit selection and prerequisites |
| --- | --- |
| `effect-browser.mjs` | `--all`: 283 fixed initial comparisons and real exports. `JIZURA_EFFECT_COMPARE_ONLY=1` also requires `--all` |
| `custom-browser.mjs` | `--all`: caller definitions, 22 PNGs, fixed font, Chrome |
| `image-effects-browser.mjs` | `--all`: native/standard blur, 45 PNGs, video, 1080p, Chromium with swangle |
| `image-effects-studio.mjs` | `--all`: running Studio, source save, separate bundle PNGs |
| `canvas-browser.mjs` / `frame-browser.mjs` / `scene-browser.mjs` | Fixed shared renderer suites outside routine CI. Real fonts/Chrome/ffmpeg. Scene compares all 120 frames. Existing entries need no selector |
| `studio-validation.mjs` | Common Studio drawing checks outside routine CI. Requires a running Studio and `scene-browser.mjs` results |
| `studio-registration.mjs` | Browser-evaluated example composition registration. Requires Chrome and the fixed font. No running Studio or drawings |
| `stage14-diagnostic.mjs` | Selected candidate/size/frame diagnostics. See [Issue #11](https://github.com/paithiov909/remotion-jizura/issues/11) |
| `workbench-samples.mjs` | `--candidate=ID[,ID]` and optional `--stills-only`. Fixed workbench exports. Requires Chrome and the fixed font |

Fixed effect suites print lists or usage without selectors.
The workbench sample command exports all nine candidates when no candidate is supplied.
The port runner owns selected case validation. Use the [site checks](../../site/README.md#outputs-and-inspection) for catalog viewing.
Completion does not require rerunning every effect, browser, and consumer suite.
Duration depends on environment and selection. Record actual commands, seconds, results, and scope in the assigned Issue or pull request.

<a id="source監査の検査"></a>

## Source audit checks

Audits are separate from routine package tests.
Follow the [fixed target and archive procedure](effect-audits/README.md).
Use a checkout whose sources match the frozen manifest.

```sh
node scripts/validate-effect-audits.mjs
node scripts/test-effect-audits.mjs
node scripts/test-effect-audit-issues.mjs
```

These commands inspect coverage, schemas, source references, and Issue archive/restore behavior.
They do not measure fonts or draw frames.
A source mismatch after implementation changes does not justify changing the frozen manifest or historical results.
