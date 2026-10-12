<a id="小batchの実装掲載を続ける手順"></a>

# Small batch implementation and site listing

A batch is a small set of effects assigned together.
[Issue #5](https://github.com/paithiov909/remotion-jizura/issues/5) owns the original classification summary.
[Issue #9](https://github.com/paithiov909/remotion-jizura/issues/9) owns later selection, implementation specifications, status, and results.
[Issue #10](https://github.com/paithiov909/remotion-jizura/issues/10) owns site listing status and results.
Individual batch Issues are optional. Give each shared capability extension its own Issue, referenced by dependent batches.
This guide describes procedures. Target lists and progress belong in Issues.

<a id="選定実装掲載を繰り返す"></a>

## Repeat selection, implementation, and listing

Each cycle selects a small next batch, implements the assigned batch, and lists technically complete effects.
Selection and implementation are separate assignments with fixed targets.
The next selection does not need to wait for listing completion.
Record selection reasons and specification changes in new #9 comments and its tracking table.
Do not reopen #5 for repeated selection. Do not close parent #9/#10 when one batch finishes.
If needed, create one continuing selection parent and link it from #9.

Before selection, read previous results, unresolved conditions, current sources, and prerequisite commits.
Compare completed and reserved keys to avoid duplicate selection.
Compare low-dependency A effects, B effects enabled by accepted extensions, and C effects using standard Remotion features or extensions.
Consider added expression, implementation/validation cost, helper reuse, and dependencies.
Old classification alone does not prove current feasibility. Reinspect only the relevant source and capabilities.
Keep original audits and summary corrections tied to their fixed snapshot.
If choosing a new adaptation, classification, replacement, or consolidation, record its original-key mapping and differences in the new specification.

Bound selection by batch count and new capability count, such as three batches and one capability.
Define concrete users and a few fixed acceptance/regression cases before creating an extension Issue.
Use `ready` only when the specification and prerequisites are complete. Use `blocked` for missing prerequisites.
Keep unresolved API, adaptation, or validation questions in narrow investigation work.
Do not add unassigned candidates during implementation.

A selection request can use this form:

```text
Select at most three next porting batches. Do not implement or render.
Read Issue #5, the latest #9 table, previous results, and current sources.
Use about 3–6 effects per batch, or one complex effect.
Compare added expression, implementation/validation cost, and existing helper reuse.
Define at most one new shared capability.
Record all keys, adaptations, public boundaries, parameters, dependencies,
validation/completion conditions, and selection reasons in #9.
Mark complete prerequisites ready and incomplete prerequisites blocked.
Leave unresolved candidates for narrow investigation.
```

<a id="仕様と台帳"></a>

## Specifications and tracking tables

The selection owner posts a specification comment in #9 and links its permalink from the tracking table.
Use about 3–6 effects per batch, or one complex effect.
A batchID differs from public factory names, catalog keys, and harness `--batch` values.
Do not execute a selector that does not exist.
Record these fields:

- Record batchID, every target key, audit slice/Issue, source revision, definition file/symbol, and line range.
- Record original features, adaptation, public boundary, parameter meanings/defaults/bounds, and seed/clock ownership.
- Record helpers, capability Issues, accepted commits/PRs, and acceptance checks. State when there are no dependencies.
- Record individual formulas/geometry/endpoints/drawing cases, a few fixed shared regressions, and technical completion conditions.
- Record listing group/ID, fixed demo inputs, single/combined example intent, media mode, and handoff conditions.

| batchID / specification | All target keys | dependsOn / accepted commit | Implementation | Listing | Results and next work |
| --- | --- | --- | --- | --- | --- |
| Stable ID and permalink | Every key | None, or capability Issue and commit | ready / working / blocked / technical-complete | not-started / intake-ready / working / listed-awaiting-publish / published | Result permalink, PR, unresolved conditions |

#9 owns implementation status. #10 owns listing status.
For specification changes, post a new comment with the reason and update the reference.
Record batchID and all keys with each update.
One completion does not complete the other workflow.
Hand technical completion to #10 as `intake-ready`.
If listing is complete without a public URL, use `listed-awaiting-publish`.
For reimplementation, distinguish the old listed revision from the new revision waiting for listing.

<a id="複数batchを指定する"></a>

## Assign several batches

Fix the stage, ordered batchIDs, count limit, extension authorization, and end condition.
These limits also apply to a continuing `/goal` assignment.
One run owns either task 26 implementation or task 27 listing.
Assign the other stage separately.
Do not add unassigned batches, select all candidates, or implement every B/C extension first.

Replace placeholders with real IDs and permalinks:

```text
Run task 26 through BATCH-WORKFLOW.md.
Only implement <batch-A>, then <batch-B>, using <specification permalink>.
Shared capability extension implementation is outside this assignment.
Finish each batch's selected checks, agent visual inspection, #9 results,
and #10 listing handoff before starting the next batch.
Do not list effects on the site.
Record missing prerequisites and next work. Continue assigned independent batches.
Stop when every assigned batch is technically complete.
```

```text
Run task 27 through BATCH-WORKFLOW.md.
Only list keys in the handoff permalinks for <batch-A> and <batch-B>.
Generate media, run site checks, and record #10 results for each batch in sequence.
Publish only through the route and scope authorized by task 25.
If no publication route is available, stop at listed-awaiting-publish.
```

On resumption, read current Issue tables/results, implementation commits, and checkout differences.
A closed prerequisite Issue does not prove that required APIs and checks exist in the checkout.
Separate independent-target completion from completion of all assigned targets.
Keep failures visible. Continuing execution does not weaken end conditions.
Technical completion, PR merge, and listing are separate states.
Start a dependent batch from a commit containing the accepted prerequisite.
If integrating a prerequisite PR first, record the base commit and PR dependency.

<a id="タスク26一つずつ実装する"></a>

## Task 26: implement one batch at a time

1. Read [Porting](PORTING.md), [Testing](TESTING.md), and target references/sources.
   A is a conditional source judgment that no shared extension is required.
   It does not prove public-callback feasibility, implementation, or drawing.
   If adaptation loses the original features, return to narrow investigation. Do not classify uninvestigated work as D.
2. Mark missing extensions `blocked`, with the required Issue/API/checks.
   If an extension is explicitly assigned, complete it as a separate change and acceptance record before returning.
3. Add executable sources and English shared definitions, factories, types, validation, exports, and focused cases/selectors.
   Read [shared source ownership](PORTING.md#addition-order-and-shared-sources).
   Inspect derived individual facts with `getEffectCatalog()` and resolved text/decor defaults with `resolveScene()`.
   Native image defaults stay in descriptors. Do not copy parameter inventories into guides or add image descriptors to Cut groups.
   Fix public names within the batch. Add automatic selection only if the specification explicitly requires it.
   Keep routine availability/contracts lightweight. Put formulas, real fonts, and PNG comparisons in selected checks.
4. Run `npm run check`, zero-drawing `npm run check:consumer`, selected Node checks, and the drawing harness in sequence.
   For core changes, run the assigned fixed shared renderer regressions and legacy/prototype checks.
   Use `--list`/`--plan` for selection. Do not run unrelated exhaustive effect drawings.
5. View PNGs and sampled video frames. Separate formulas, real fonts, rendering, consumers, and visual evidence.
   Make sure that alpha/clear, reverse seeks, remount/cache recreation, short Cuts, endpoints, and intended changes behave as specified.
   Keep [Issue #11](https://github.com/paithiov909/remotion-jizura/issues/11) failures visible. Do not hide them through tolerances or baseline updates.
6. Use the [record template](PORT-REVIEW-TEMPLATE.md) for #9 results and its tracking table.
   Hand #10 the batchID, all keys, commit, public imports, metadata/reference links, fixed demo code/inputs, commands/results, limits, and agent viewing scope.
   Technical completion does not wait for human viewing or a finished site.

An unlisted implementation needs no Japanese translation or site media for package completion.
Listing and publication are separate work.
Frozen audit manifests contain old/current sources from their saved snapshot.
After source changes, their validator can report a mismatch.
Do not overwrite old manifests, hashes, schemas, or results to make them pass.
Restore and revalidate original audits only in a matching checkout.
Track new implementations through Issues and commits. Design a separate version if a new snapshot is required.

<a id="タスク27技術完了した対象を掲載する"></a>

## Task 27: list technically complete targets

1. Match #10 handoff records to implementation commits. Read public imports and current metadata.
   Do not generate media for incomplete effects.
2. Follow the [site guide](../../site/README.md) for manifest-selected demos and English source ownership.
   Register fixed scalar inputs/seeds/fonts/time/dimensions, displayed code, example intent, and rights.
   Review Japanese translations through the accepted extraction/freshness interfaces. Do not add suitability labels.
3. Run `site:check`, selected `site:media`, `site:build`, and `site:test` in sequence.
   `site:test` inspects the whole latest build and has no key selector.
   If shared source changes invalidate other media, record affected keys and the required regeneration scope.
   Do not automatically publish old validation artifacts or rerun all original comparisons for listing.
4. Inspect lists, details, code, search, playback, and shared URLs.
   If authorized publication is available through #8, inspect the actual public URL.
   Otherwise record `listed-awaiting-publish`. Site-only changes do not require every package check.
5. Record batchID, all keys, commands, results, browser scope, URL/publication status, and limits in #10.
   Hand drawing/API problems to focused fixes with inputs and frames. Keep unrelated core changes separate.

On the 16GB host, run heavy Chrome, rendering, and builds in sequence with explicit render concurrency.
Process batches one at a time and own only one browser at a time.
