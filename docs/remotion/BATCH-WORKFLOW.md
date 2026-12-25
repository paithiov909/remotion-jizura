<a id="小batchの実装掲載を続ける手順"></a>

# Autonomous effect porting

Use the repository skill `$port-effects` or follow this guide from the root.
[Issue #68](https://github.com/paithiov909/remotion-jizura/issues/68) owns the live index.
[Issue #5](https://github.com/paithiov909/remotion-jizura/issues/5) owns the frozen classification.
Write GitHub Issues, PRs and handoffs in Japanese. Keep repository documentation and code comments in English.

<a id="選定実装掲載を繰り返す"></a>

## Resume and select

1. Read the parent, recent comments, open work, dependencies and PRs. Compare their revisions with the
   checkout and local changes. Run the reconciliation below. Investigate mismatches before claiming keys.
   Resume unfinished deliveries first, including missing demos. Avoid duplicating work on other branches.
2. Apply the capability review below. Rank pending keys by new visual expression, reuse, validation cost and how many effects a small
   extension unlocks. Prefer a coherent small group or one complex effect. Recheck feasibility using
   current APIs and the legacy lookup rules in AGENTS.md. A historical classification is advisory.
3. Create a Japanese work Issue covering selection through public verification. Record keys, visual intent,
   parameters, dependencies, planned mapping, focused checks and reasons. Claim keys in the parent
   as in-progress before implementation. Re-read the parent before and after edits to preserve concurrent
   updates. If GitHub is unavailable, avoid new claims and report unsynced work.
4. Preserve the distinctive visual idea. Choose a suitable backend, simplify controls, approximate,
   combine variants as presets, or skip redundant or unsuitable effects with a recorded reason.
   Record each preset and its inputs in the work Issue. Exact pixels and parameter parity are optional.
   Keep deterministic rendering, public compatibility, regression checks and useful demos mandatory.
5. Reuse or open a separate Issue for reusable capabilities with concrete consumers and acceptance cases.
   If blocked, record the prerequisite and retry condition, then continue independent work.
   Escalate only affected decisions involving breaking changes, rights, cost or missing authority.
   Do not infer permission to push, merge, publish or schedule runs from this procedure.

## Select shared capabilities autonomously

Treat shared rendering and Remotion integration work as part of every unrestricted continuation.
After unfinished deliveries, check the capability queue and ordinary batch count in #68.
Review the queue when requested there, after two ordinary deliveries, or sooner when several
keys share a blocker. Count completed work batches once across sessions, regardless of key count.
Before a fourth ordinary batch, take the best feasible extension. If none is feasible, record
why and when to retry, then continue independent work. Reset the count after the extension and
its representative delivery or a documented review with no feasible extension.

1. Compare open capability Issues with current sources and pending keys across groups, including
   treat, bg, cam, fx and trans. Estimate which keys become feasible, the visual variety gained,
   dependencies, regression risk and validation effort. Include older deferred work. Update #68
   with the count, decision, active links and next review trigger. Reprioritize as evidence changes.
2. Choose the smallest reusable change with a concrete example. Compare existing package paths,
   caller composition and native Remotion APIs for ease of use and reuse. For camera motion,
   try deterministic frame evaluation with explicit inputs on arbitrary React content and compare
   Canvas placement, background isolation and blur before choosing a hook, Cut prop or wrapper.
   Keep native image effects and transition presentations usable independently of Cut declarations.
3. Link the capability Issue and a representative delivery Issue both ways. Queue examples are
   tentative. Claim only selected keys under the normal ledger rules. Record acceptance cases
   and test the extension separately, including unchanged output when unused. Follow the checks
   below and record files, revision, results, limitations and newly feasible keys. If existing
   APIs suffice, document the example and close the redundant proposal.
4. Continue directly into the representative port, catalog and publication checks. Revisit dependent
   blocked rows against the tracked revision. Infrastructure alone earns no port or publication
   credit. Keep unfinished examples visible at handoff. Proceed autonomously within AGENTS.md
   authority and isolate decisions needing approval, including substantial infrastructure changes.

<a id="仕様と台帳"></a>

## Reconcile the index

Build the checkout, then supply the complete raw parent Issue body on stdin.
Use the GitHub connector to export the body to a temporary file or use authenticated GitHub CLI:

```sh
npm run build
gh issue view 68 --repo paithiov909/remotion-jizura --json body --jq .body > /tmp/jizura-parent.md
node scripts/port-status.mjs --all < /tmp/jizura-parent.md
```

Omit `--all` for counts. The single fenced `ports` block has whitespace-separated rows:

```text
STATE LISTING #ISSUE original/key other/key=public/id
```

- Omitted manifest keys are pending. Use one entry per original key. Default target equals the key.
- Use `in-progress`, `blocked` or `skipped` with listing `-` and no target override.
- Use `ported`, `adapted` or `merged` with `unlisted`, `listed-awaiting-publish` or `published`.
  Multiple originals can share a target. Each target must appear in the package catalog.
  Caller examples are outside this inventory. Keep rows compact and group identical statuses by Issue.
- Check a proposed body against the matching revision before updating GitHub. Keep unmerged mappings
  in the work Issue until they reach the tracked branch. Recheck the saved body against that branch.
  The script compares the inventory, package and Japanese routes. It cannot verify live deployment,
  visual fidelity, omitted decisions without a unique target, or Issue contents. Check those separately.

<a id="複数batchを指定する"></a>

## Continue and hand off

After each delivery, update counts and active links in the parent. Add a dated Japanese comment with
the revision, work Issue and verified Japanese detail links for newly published effects. Put the latest
set at the top of the parent with a permalink to the comment. Keep prior announcements accessible.
Only announce verified additions. Leave unpublished work open with the exact remaining step.
Close delivered work after recording evidence. Record deferred keys separately so they remain visible.
Continue selection without waiting for human approval. Respect explicit scope, time and resource limits.
At a run boundary leave a safe restart point, including branch, commit, checks and unresolved risks.
Keep optional feedback separate. Before scheduling, confirm repeated successful deliveries, a schedule,
publication authority and a way to prevent overlapping runs.

<a id="タスク26一つずつ実装する"></a>

## Implement one group at a time

1. Read [Porting](PORTING.md), [Testing](TESTING.md), and target references/sources.
   A is a conditional source judgment that no shared extension is required.
   It does not prove public-callback feasibility, implementation, or drawing.
   If adaptation loses the original features, return to narrow investigation. Do not classify uninvestigated work as D.
2. Mark missing extensions `blocked`, with the required Issue/API/checks.
   For a needed extension, complete it as a separate change and acceptance record before returning.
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
6. Use the [record template](PORT-REVIEW-TEMPLATE.md) in the work Issue.
   Record the work ID, all keys, commit, public imports, metadata/reference links, fixed demo code/inputs, commands/results, limits, and agent viewing scope.
   Technical completion does not wait for human viewing or a finished site.

An unlisted implementation needs no Japanese translation or site media for package completion.
Listing and publication are separate work.
Frozen audit manifests contain old/current sources from their saved snapshot.
After source changes, their validator can report a mismatch.
Do not overwrite old manifests, hashes, schemas, or results to make them pass.
Restore and revalidate original audits only in a matching checkout.
Track new implementations through Issues and commits. Design a separate version if a new snapshot is required.

<a id="タスク27技術完了した対象を掲載する"></a>

## List and publish technically complete targets

1. Match the work Issue records to implementation commits. Read public imports and current metadata.
   Do not generate media for incomplete effects.
2. Follow the [site guide](../../site/README.md) for manifest-selected demos and English source ownership.
   Register fixed scalar inputs/seeds/fonts/time/dimensions, displayed code, example intent, and rights.
   Review Japanese translations through the accepted extraction/freshness interfaces. Do not add suitability labels.
3. Run `site:check`, selected `site:media`, `site:build`, and `site:test` in sequence.
   `site:test` inspects the whole latest build and has no key selector.
   If shared source changes invalidate other media, record affected keys and the required regeneration scope.
   Do not automatically publish old validation artifacts or rerun all original comparisons for listing.
4. Inspect lists, details, code, search, playback, and shared URLs.
   When authorized, follow the Pages guide and verify the deployed revision, detail URLs and playback.
   Otherwise record `listed-awaiting-publish`. Site-only changes do not require every package check.
5. Record batchID, all keys, commands, results, browser scope, URL/publication status, and limits in the same Issue.
   Hand drawing/API problems to focused fixes with inputs and frames. Keep unrelated core changes separate.

On the 16GB host, run heavy Chrome, rendering, and builds in sequence with explicit render concurrency.
Process batches one at a time and own only one browser at a time.
