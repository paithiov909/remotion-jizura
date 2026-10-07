# Repository migration — 2026-10-04

> Task15 retired the historical review/loop UI checks below. Current drawing and issue-reproduction entries are recorded in [task15](15-review-retirement.md) and [RENDERING-ISSUES](https://github.com/paithiov909/remotion-jizura/issues/11). Earlier runtime evidence is preserved.

The active Remotion package moved to the Git root. The old application and its
reference/build material are retained in `legacy/jizura/`. Remotion public API,
version and peer versions are unchanged. Install once using the root lockfile.

## Path mapping and historical evidence

| Before | Current |
| --- | --- |
| `remotion-jizura/` | repository root |
| `engine/`, `effects/`, `ui/`, `ae/`, other old application folders | `legacy/jizura/` plus the original path |
| old `tests/`, including baseline fixtures | `legacy/jizura/tests/` |
| old `docs/`, except Remotion handoffs | `legacy/jizura/docs/` |
| `docs/remotion/` | unchanged |
| `remotion-jizura/dist/` | `dist/` (package JS and declarations only) |
| `dist/remotion/` | `artifacts/remotion/` (ignored evidence and fonts) |
| old application `dist/` | `legacy/jizura/dist/` (ignored) |

Original source HEAD: `ae26b8fd678c10856517aef92599868b3a6a9e16`.
Earlier handoffs retain their results and unresolved limits. Runnable commands,
source annotations and links now use current locations; paths in archived
reports refer to the old layout. Consult the original commit for exact historical
commands. Fixed-commit `git show` paths are intentionally unchanged. Fixtures are
not regenerated or adopted as new baselines.

## Commands

Root `build`, `check`, `typecheck`, `test`, `studio`, `player`, `still` and `render`
operate on Remotion. Existing `*:remotion` aliases remain. `check:legacy` and
`spike:build`, `spike:test`, `spike:browser` run the retained project from its own
directory using root dependencies. Direct legacy commands use
`npm --prefix legacy/jizura run <script>`.

Root `dist/` is the only packed build directory. Development artifacts are
separate so a repeated package build cannot delete render evidence or pack fonts,
movies, old sources or baseline fixtures.

## Runtime prerequisites

Browser/render checks need local Chrome, ffmpeg/ffprobe and the pinned comparison
font documented in the [development guide](DEVELOPMENT.md#比較フォントとpreview). CEP spike browser checks additionally need
Python Playwright. In this run it was installed in a temporary venv, without
changing system Python or downloading another browser. JavaScript dependencies
remain supplied by the single root npm install.

## Verification

Completed on 2026-10-04, using Node 26.10.0, npm 11.19.1, the pinned
font and real local Chrome 154. Heavy browser/render checks ran sequentially.

| Command / check | Result |
| --- | --- |
| Fresh checkout: `npm ci --no-audit --no-fund --prefer-offline` | Passed; no inherited dependencies or build artifacts |
| `npm run check` | Strict types, package build and all 64 Node contracts passed in working and clean checkouts |
| `npm run check:legacy` | Types, engine/effect/i18n contracts, web/offline/AE/CEP builds, output checks and JA/EN AE mocks passed in working and clean checkouts |
| `npm run spike:build`, `npm run spike:test`, `npm run spike:browser` | Passed in the clean checkout; modern Chrome with CEP/Node mocks, not Adobe or actual Chrome 88 |
| `node tests/canvas-browser.mjs` | Font readiness, cleanup/failure diagnostics, static text and reference rendering passed |
| `node tests/port-validation.mjs --case=center,combined,custom,image-combined,mixed,slideLeft,shrink,jitter,brackets,batch --stills-only --compare-to=<before-run> --output=artifacts/remotion/restructure-after` | 10 cases, 77 anchor PNGs exactly match the original layout; edit/restore/negative gates and selected concurrency 1/2 comparisons passed |
| `node tests/scene-browser.mjs` | Player seek/remount/buffering/error paths, 120 PNGs each at concurrency 1/2, Sequence isolation and full video decode passed |
| `node tests/review-browser.mjs`, `node tests/custom-browser.mjs`, `node tests/image-effects-browser.mjs` | Review nine variants, custom 22 PNGs, native-image/alpha/order/seek gates, short movies and 1080p samples passed |
| `node tests/loop-validation.mjs` | Five variants/100 PNGs, local review edits and restore, two twelve-second videos, representative sizes and font trials passed |
| `node tests/consumer-validation.mjs` and custom/image-effects/batch consumer scripts | Real external tarball installs, strict types, exports/deep-import rejection, base 11/custom 22/image 7/batch 30 exact PNG comparisons, six batch movies passed |
| `node tests/catalog-browser.mjs`, `node scripts/inventory-legacy.mjs` | 17 catalog entries/previews, 14 served video URLs and retained 860-entry registry/order passed |
| `npm exec -- vite build --config examples/player/vite.config.mjs` | Production Player bundle passed |
| `npm run still:remotion -- --browser-executable=/usr/bin/google-chrome`; `npm run render:remotion -- --browser-executable=/usr/bin/google-chrome --concurrency=1` | Root aliases produced the empty-scene PNG/MP4 |
| `npm run player:remotion -- --host=127.0.0.1 --port=3130 --strictPort` | Real Vite server: all seven routes prepared fonts/canvases, with no unexpected browser errors |
| `npm run studio:remotion -- --port=3114 --public-dir=artifacts/remotion/stage04/assets --browser-executable=/usr/bin/google-chrome --gl=swangle --no-open`, then studio-validation/review-studio/image-effects-studio/loop-studio scripts | Actual Studio display, backend save, source persistence, reload, seek and independent bundle rendering passed; source restored exactly |
| `npm pack --dry-run --json` | 77 files; only package JS/declarations, README, LICENSE and manifest; no legacy/docs/evidence/dependencies |
| Repeated package builds | Font, comparison PNG, sentinel and two review-loop videos preserved byte-for-byte outside `dist/` |
| Local links and `git diff --check` | 537 file links resolve; whitespace checks passed |

Before/after runs are retained under ignored
`artifacts/remotion/restructure-before/run-PgXvUZ/` and
`artifacts/remotion/restructure-after/run-OZu7lR/`. The completed integration run
is `artifacts/remotion/stage14/run-iF4Yzh/`. Detailed logs/check manifests live in
ignored `artifacts/remotion/migration/`; they are not package or Git contents.

Legacy implementation and baseline bytes were compared against the original
HEAD and preserved. Published name/version/exports/peers and existing locked
dependency versions are unchanged. Catalog source/media paths follow the new
layout without changing the discovery API shape or effect behavior.

### Repairs and evidence limits

- Initial sandbox attempts could not listen on localhost or spawn synchronous
  compiler children. The same checks passed in the permitted normal environment.
- The old CEP spike entry still used a side-effect import after the production
  bridge became an explicit installer. The test entry now calls that real
  installer and waits for its status element; the production bridge is unchanged.
- Updated the catalog media-path regex and a dynamically joined source-hash path
  to the root layout. Added noninteractive overwrite for ignored batch filmstrips;
  six filmstrips were regenerated from the new movies. No fixture was changed.
- Font resource Node tests and Adobe/CEP host checks contain mocks. Real Chrome,
  Remotion PNG/movie, Player, Studio and external-consumer checks are recorded
  separately above. MP4 checks account for lossy encoding; PNG equality does not
  imply a lossless movie. Studio backend persistence was exercised, not a UI
  Save-button click. Existing user design approval and 1080p text-edge/performance
  limits from stage14 remain open. No new baseline or tolerance was adopted.

## Git and publication

Published to [paithiov909/remotion-jizura](https://github.com/paithiov909/remotion-jizura)
on 2026-10-04. Visibility is **private**, the default branch is **main**, and
`refs/heads/main` is the only published branch.

The [layout implementation commit](https://github.com/paithiov909/remotion-jizura/commit/d5fbfb8fee1eda96a9dc88a35a5ec664908ca985)
retains the original `remotion` ancestry. The former local `main` is retained as
`archive/jizura-main` at `8da975fb362d966b065217618aedafd5a35a39e0`. `legacy-origin`
points at the original JIZURA repository; `origin` points at the new repository.
The original GitHub `remotion` ref remains
`ae26b8fd678c10856517aef92599868b3a6a9e16`.

A fresh clone from the private GitHub repository confirmed the root manifest,
retained legacy sources and absence of inherited dependencies/build artifacts.
`npm ci --no-audit --no-fund --prefer-offline` and `npm run check` both passed,
including all 64 Node contracts. The clone HEAD matched the layout commit above.

Push-triggered GitHub CI passed for the implementation commit:
[package/retained-source checks](https://github.com/paithiov909/remotion-jizura/actions/runs/37174999437)
and [i18n checks](https://github.com/paithiov909/remotion-jizura/actions/runs/37174999397).
The redundant manual package-check run was canceled once the automatic runs
were confirmed; the manual i18n run had already finished.
This publication-record update changes documentation only and skips another CI run.

The first HTTPS push was rejected because the existing OAuth token lacked
`workflow` scope. User-completed GitHub device authentication added that scope,
after which the same implementation commit was pushed successfully. Existing
SSH authentication was checked but was unavailable; no SSH keys were changed.

No history rewrite, mirror push, force push, release, npm publish or mutation of
the original GitHub repository was performed.
