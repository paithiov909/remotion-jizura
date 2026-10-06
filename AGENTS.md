# JIZURA Remotion package work instructions

## Current objective

This branch (`main`) develops an independent package that draws JIZURA lyric
motion directly onto a canvas within Remotion, porting the existing effects.
The source cleanup and initial stages 01–07 are complete at the repository root
(provisional package name: `remotion-jizura`). Preserve their plan and evidence in
[docs/remotion/PLAN.md](docs/remotion/PLAN.md) and
[docs/remotion/VALIDATION.md](docs/remotion/VALIDATION.md).
Extension stages 08–14 are implemented and technically validated (14 completed
on 2026-10-04). Preserve their results and unresolved limits in
[docs/remotion/EXTENSION-PLAN.md](docs/remotion/EXTENSION-PLAN.md): a minimal review
loop, custom effects and inspection APIs, native Remotion effects experiments,
a catalog, repeatable port validation, a small effect batch and review integration.
The post-stage14 direction is recorded in
[docs/remotion/MAINTENANCE-PLAN.md](docs/remotion/MAINTENANCE-PLAN.md).
Task 15 is complete (2026-10-05): the review-loop UI and human review-request
workflow are retired; fixed catalog drawings and technical issue reproductions
are preserved. Task 16 is complete (2026-10-05): routine contracts/availability, public tarball
boundaries and explicit-target individual validation are separated.
Task 17 is complete (2026-10-05): catalog usage tags and filters are removed;
package implementation metadata is separated from local presentation data. Task 18 is
complete (2026-10-06): user README, short API entry, detailed references and
development guide are separated; the previous API text is preserved as history.
Task 19 is complete (2026-10-06): the immutable legacy-effect manifest, 24 audit
slices, classification schema, source/evidence validator and task21 entry points
are fixed; all 862 entries remain uninvestigated under the new classification.
Tasks 20–27 remain planned, not implemented. Separate individual
effect validation from routine package regression, rewrite user documentation,
classify the legacy effects in bounded slices, and build a static GitHub Pages
catalog without usage tags.
Port implementers finish technical validation and leave a catalog-intake handoff;
human catalog viewing and any later correction requests are separate work, not
an implementation completion gate. Preserve earlier user-review status as history
and retain the recorded 1080p pixel/performance limits as technical issues.
Read [README.md](README.md), [docs/remotion/README.md](docs/remotion/README.md),
the initial and extension plans, the maintenance plan and the assigned task
memo before changing code.
The current API entry is [docs/remotion/API.md](docs/remotion/API.md); detailed
references and all public exports are mapped in [EXPORTS](docs/remotion/EXPORTS.md).
The previous API text is preserved in [API-HISTORY](docs/remotion/API-HISTORY.md).
Extension API names and contracts are proposals until the assigned stage records
and implements its decisions. Implement only the assigned stage.
Work on the current branch unless the user requests another branch.

Support AI-authored Remotion code and optional human browsing of the catalog.
Similar visual expression is the priority; full legacy planner, seed or project compatibility is
not required. Record intentional adaptations while retaining reference evidence.
LRC/audio analysis/beat snapping belong to caller workflows. AE/CEP integration is
outside this project's scope. The repository was reorganized on 2026-10-04; see
[the migration record](docs/remotion/REPOSITORY-MIGRATION.md).
GitHub visibility is private; npm publishing is a separate decision.

## Task handoffs

- Each stage has its own memo, acceptance criteria and result section under
  `docs/remotion/`. Implement only the assigned stage and necessary fixes within
  its scope. Read prerequisite results before starting dependent work.
- Stages 01–14 are completed historical prerequisites. For tasks 15–27, follow
  each memo's dependencies rather than assuming a linear numeric sequence. Repeated
  tasks 21/26/27 require an assigned slice or batch ID.
  Separate chats are handoffs, not a
  request for simultaneous edits, new branches or automatic chat creation.
- If a chat uses an isolated checkout, verify that prerequisite changes and
  result notes are present there before continuing. Do not assume another chat's
  uncommitted files are available.
- On completion, update the assigned memo's result section and the status table
  in `docs/remotion/README.md`. Record decisions, changed files, exact checks and
  outcomes, runtime evidence, unresolved limits and the next stage's entry point.
- Update the applicable common plan and any affected later memo when an implementation
  finding changes a contract. Explain the reason; keep past evidence intact.
- A planning-only chat may edit these handoff documents when requested, but must
  not create the package or execute implementation tasks without authorization.

## Reference material

- `legacy/jizura/engine/` and `legacy/jizura/effects/` contain the primary browser canvas implementation,
  planner and explicitly registered effect packs. Preserve effect IDs, ordering,
  seed behavior and algorithms in the reference sources until a port is validated.
- `legacy/jizura/tests/baseline/v1/`, `legacy/jizura/tests/engine/` and `legacy/jizura/tests/effects/` contain comparison
  fixtures and contracts. Small reference PNG/JSON files are intentional source.
- `legacy/jizura/ae/`, `legacy/jizura/ui/`, `legacy/jizura/i18n/`, `legacy/jizura/src/`, `legacy/jizura/cep/`, `legacy/jizura/app/`, `legacy/jizura/build/`, `legacy/jizura/dev/`, `legacy/jizura/tools/` and
  `legacy/jizura/vendor/` remain supporting reference/build sources. Check imports and callers
  before moving or deleting them. `legacy/jizura/cep/packaging/` contains authored installer
  templates, not generated extension files.
- [docs/v1x/README.md](legacy/jizura/docs/v1x/README.md) records the previous migration and
  completed task handoffs (01–07). The old instructions are archived in
  [docs/legacy/V1X-WORK-INSTRUCTIONS.md](legacy/jizura/docs/legacy/V1X-WORK-INSTRUCTIONS.md).
  Those integration/cutover tasks and browser/AE/CEP distribution requirements
  are historical context, not the roadmap for this branch.
- Legacy application guides and changelog live in `legacy/jizura/docs/legacy/`. `LICENSE` and
  `THIRD_PARTY_NOTICES.md` remain authoritative notices.

## Outputs and verification

Keep generated HTML, JSX bundles, ZIPs, temporary metadata, reports and caches in
ignored `artifacts/remotion/` or the legacy project
`dist/`; root `dist/` contains only the package build. Never commit dependencies or release assets.
Use the root lockfile and toolchain documented in [docs/v1x/BUILD.md](legacy/jizura/docs/v1x/BUILD.md)
to verify retained source; do not treat the old application version in `legacy/jizura/VERSION`
as an already-decided version for the new package.
The Remotion package is the root package with one root lockfile and dependency
install. Legacy sources under `legacy/jizura/` share that toolchain but are not
an npm workspace. Published code must not import retained reference sources.
Root `npm run check` validates Remotion; `npm run check:legacy` validates the
retained application. Existing `*:remotion` commands are compatibility aliases.

On the current 16 GB host, keep Remotion render concurrency low and explicit;
avoid overlapping heavy Chrome, rendering and build checks to prevent memory pressure.

Run focused checks for changed files. Task16 separates routine package
contracts/availability from opt-in effect/source/drawing validation. Use
[TESTING](docs/remotion/TESTING.md) and explicit effect/case/batch selectors.
`npm run check:consumer` checks actual tarball imports/types without rendering;
individual consumer drawing is opt-in. Future effect additions
must not automatically add exhaustive per-effect rendering to the routine suite.
For changes that touch build paths, run
`npm run check`, `npm run check:legacy` and the preserved spike checks; distinguish syntax checks,
contract tests, pixel/browser comparisons and mocks from actual Adobe runs.
For documentation-only changes, check local links and `git diff --check`; do not
claim that implementation or rendering tests ran. Initial package commands were
chosen in task 02. Record any new command in its implementing task's handoff before
later tasks use it. Keep implementation checks, visual inspection and user review
status distinct; unreviewed output does not prove design acceptance.
Report files changed, checks actually run, unresolved limits and the next useful
step. Do not regenerate or overwrite baseline fixtures merely to make tests pass.

Do not create an orphan `v1.x`, deploy Pages or publish an npm package or release
as part of routine development. Task25 explicitly concerns publishing the static
catalog to GitHub Pages, and task27 may use that established update route; this
exception does not authorize making the package source repository public or
publishing npm/release assets. Planning these tasks does not perform deployment.
The new private repository uses `main`; the old
GitHub JIZURA repository and its default branch remain unchanged. Preserve the previous migration evidence and Git
history; no prior handoff proves compatibility of a future Remotion package.
