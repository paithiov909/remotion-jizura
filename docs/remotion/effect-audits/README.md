<a id="旧effectのsource監査固定対象と記録手順"></a>

# Legacy effect source audits: fixed targets and records

Investigate the slice assigned by its Issue. Save JSON and a summary as local work files.
GitHub Issues own results, progress, and handoff. Results are not tracked by git.
This procedure describes the frozen audit contract. It does not update historical results to newer implementation sources.

<a id="固定対象"></a>

## Fixed targets

The [manifest](manifest.json) defines `legacy-effects-v1`: 860 ordinary effects and the two special layouts title/interlude.
It contains 23 ordinary slices and one special slice. Style/font are excluded.
Group/index follow the old registry order. Indices start at zero.
`slices[].keys` defines every assigned ID. Do not reselect targets from names or boundary IDs.

The fixed source revision is `6ba3ace2a97069ac226c6108b59a0b4eb5161113`.
The manifest SHA-256 is `beae55d5d2465fbf09744e296fee1838126f124487cc05407b545550bce9a396`.
The [hash file](manifest.sha256) fixes exact bytes.
`sourceFiles` fixes 129 tracked old/current source files, including a conservative set of legacy helpers.

Each entry's `source` gives file, symbol, and one-based line range.
Usually this is the definition object.
`exit/slideOutL` and `exit/slideOutR` point to factory assignments. Follow those positions to `slideOut`.
These locations do not give a complete callback/helper dependency graph.

`historicalAnnotation` preserves [fixed annotations](../../../scripts/legacy-catalog-rules.mjs).
Its rough classification, source-reviewed, and disposition fields are historical inputs.
Do not convert them into A–D or investigation progress. A postponed group does not classify each effect as D.
The frozen `implementation` field marks 12 entries as `ported`.
The public name for `enter/slideL` is `slideLeft`.
Unported publicName values can contain old candidate names. They do not settle future public names.
Native `sliceGlitch` does not mark old `fx/slice` as ported.

Manifest/hash/schema are the shared frozen contract. Slice owners do not change them.
If sources or capabilities change, return the mismatch to the summary owner rather than overwriting the manifest.
A changed target set or refrozen source snapshot requires a new version and comparison against existing results.
Documentation/result commits can change HEAD if the fixed revision remains an ancestor and fixed source bytes match.
Before citing new untracked sources, redesign the shared snapshot.

<a id="読む順序"></a>

## Reading order

A source audit follows definitions through their callers and dependencies.
Use the legacy graph for navigation when `legacy/graphify-out/graph.json` exists.
Run `graphify query "<question>" --graph legacy/graphify-out/graph.json` for the legacy portion.
The graph does not cover current package sources. Read those separately.

1. Open each assigned definition and follow registration through [effects/index](../../../legacy/jizura/effects/index.ts), [registry](../../../legacy/jizura/effects/registry.ts), and [initialization](../../../legacy/jizura/engine/index.ts).
   Read pack order, special/built-in branches, bulk registration, aliases such as `reg/fx/bgReg/trReg`, factory results, and later flags.
2. Read `plan/render/apply/draw/get` callbacks, then aliases, closures, shared factories, `J.member` definitions, and indirect calls.
   Built-in `fx` entries use renderer dispatch rather than callbacks.
   Follow [old layouts](../../../legacy/jizura/effects/core/layouts.ts) `mainDraw/drawFx` and [old text](../../../legacy/jizura/engine/text.ts) measurement/item drawing.
3. Follow actual calls in the [planner](../../../legacy/jizura/engine/planner.ts) and [renderer](../../../legacy/jizura/engine/renderer.ts).
   Separate absolute/local time, entrance/exit duration, beat/events, adjacent Cuts, alpha, device pixels, and scratch reuse.
   Read dependent `sets`, old fonts, audio, or DOM sources where applicable.
4. Compare current [declarations](../../../src/types.ts), [custom types](../../../src/custom-types.ts), [geometry](../../../src/canvas/geometry.ts), and [mixed](../../../src/canvas/mixed.ts).
   Read [frame creation](../../../src/canvas/frame.ts), [effect drawing](../../../src/canvas/effect-frame.ts), [custom drawing](../../../src/canvas/custom-frame.ts), and [custom layout](../../../src/canvas/custom-layout.ts).
   Include [motion](../../../src/effects/motion.ts), [decor](../../../src/effects/decor.ts), and [native image](../../../src/effects/slice-glitch.ts).
   Record whether gaps lie in internal paths or public callbacks.
5. Inspect dynamic registration, wall clocks, `Math.random`, unseeded randomness, DOM/font/audio inputs, mutable closures, frame history, and scratch/cache reuse.
   Record feasibility under fixed frames, reverse seeks, recreation, and intended adaptation as investigation findings.

Use `rg` for source discovery, then read the code.
Inventory `helperHints` contains only direct `J.member` references. It does not prove alias, closure, or indirect dependencies.
The AST locator compares definition positions. It is not a dependency analyzer.
It supports existing static registration forms and requires matching ID/name/group and unique positions.
Audits do not require installing a new dependency analysis tool.

<a id="判定基準"></a>

## Classification criteria

Give each assessed effect one primary classification.
Keep progress and ported status separate.
These are source judgments, not implementation or drawing evidence.

| Classification | Required basis |
| --- | --- |
| A | Current internal renderer or public callback can express the main behavior without a shared contract extension. Cite capabilities and adaptations |
| B | A concrete gap in geometry, paint hooks, font metrics, background/camera, multiple inputs, or another capability. Record missingCapabilities and dependencies |
| C | A concrete Remotion extension or standard feature fits better than internal Canvas porting. Record method, candidate, reasons, and connection conditions in remotion |
| D | Defer because of operational dependencies, duplication, nondeterministic state, audio/old planner dependencies, or similar limits. Record reasons and reconsiderWhen |

CanvasImage/HtmlInCanvas are connection methods. Composition/Sequence provide composition and time control.
Their use alone does not justify C. For missing current capabilities, also consider B.
For C, select `custom-effect`, `custom-presentation`, `standard-effect`, `standard-presentation`, or `other-extension`.
Identify a concrete implementation target or existing feature rather than an invented future API name.
Fill `target/alpha/backend/timing/inputs`. Explain fields that do not apply.
In reason, compare the benefit against the internal Canvas approach.
Summary/porting Issues decide distribution, APIs, and dependency additions.

`uninvestigated` requires classification null and confidence uninvestigated.
`insufficient` means investigation lacks a decision. Keep classification null and record missing information and next work.
Only `assessed` entries carry A–D. Do not force uncertain entries into D.
Confidence low/medium/high measures the author's source coverage judgment.
It does not prove technical validation or visual acceptance.

<a id="jsonと要約の契約"></a>

## JSON and summary contract

The [result schema](result.schema.json) uses JSON Schema 2020-12.
The [validator](../../../scripts/validate-effect-audits.mjs) supports the schema's type/enum/const/anyOf and required/additionalProperties rules.
It also supports items/uniqueItems/minLength/minItems/minimum/pattern and the source/coverage rules below.
It is not a general JSON Schema implementation.

Top-level fields include schemaVersion, manifestVersion/hash, sourceRevision, sliceId, and all assigned entries.
Entries must exactly match the assigned manifest order. Do not add unknown fields.

| Entry field | Content |
| --- | --- |
| key / progress / classification / confidence | Fixed group/ID, progress, primary classification, investigation confidence |
| implementation | Existing status, public name, and evidence copied from the manifest. Do not update during investigation |
| mainExpression / reason | Original main behavior and classification basis, without subjective suitability tags |
| sources | File/symbol/line/endLine/role within the frozen snapshot. Symbol must occur inside a valid range |
| dependencies / missingCapabilities | Indirect helpers/callers/contracts and concrete gaps. If empty, explain why none are needed |
| remotion | C-only method/candidate/reason/conditions. Null otherwise. Put alternatives in alternatives |
| alternatives / consolidationTargets | Standard replacements/other methods and existing consolidation keys. Refer to other slices without editing their results |
| adaptations / comparisonFocus | Intended old/new differences and time/seed/glyph/item/alpha/input comparisons. No claim of executed drawings |
| uncertainties / nextActions / reconsiderWhen | Missing information, next investigation/validation/implementation, and D reconsideration conditions. reconsiderWhen is null outside D |

Assessed entries need a definition citation covering the full assigned definition.
They also need callback or built-in-dispatcher, caller, and capability roles.
Add helper roles for dependencies. Multiple roles can cite the same range.
Insufficient entries still need definition citations, reasons, missing information, and next work.
Draft uninvestigated entries can have empty fields. Complete mode rejects them.
The validator proves record consistency. The summary Issue assesses whether source content supports classifications.

A slice without result JSON appears uninvestigated. Do not add mutable status to the manifest.
Drafts do not count as classifications.
Use the assigned summary `.md`. Whole-audit completion requires all 24 JSON/summary pairs and zero uninvestigated entries.
A slice can hand off insufficient entries with explicit counts and follow-up work.
That does not complete every classification.

<a id="作業要約の項目"></a>

## Work summary fields

Record these fields in the assigned summary and Issue:

- Record slice ID, manifest version/hash, source revision, and result JSON path.
- Record assigned count and A/B/C/D/insufficient/uninvestigated counts with equal totals.
- Record main sources/callers/capabilities, shared extensions and keys, consolidation, and C methods/connection conditions.
- Record insufficient keys, missing information, narrow follow-up, and D reconsideration conditions.
- Record exact commands/results, evidence limits, and next summary/validation work.

Separate source/schema evidence from implementation, font measurement, drawing, and acceptance.
Keep shared guides free of progress tables and result logs.
Use Issue comments for those records.

<a id="実行方法"></a>

## Execution

Use installed Node.js and root dependencies from the repository root.
Run frozen-source checks in a matching checkout.
Do not add audits to routine package CI.

```sh
# Compare fixed sources/targets and summarize available local results.
node scripts/validate-effect-audits.mjs
# Create an assigned draft and its parent directory. Keep existing files.
node scripts/validate-effect-audits.mjs --init=layout-01 --output=docs/remotion/effect-audits/results/layout-01.json
# Require the assigned summary and zero uninvestigated entries. Insufficient entries can remain.
node scripts/validate-effect-audits.mjs --slice=layout-01 --require-complete
# Inspect another ignored JSON. This skips summary existence checks.
node scripts/validate-effect-audits.mjs --slice=layout-01 --result=artifacts/remotion/audits/layout-01.json
# After restoring all 24 slices, require all JSON/summaries and zero uninvestigated entries.
node scripts/validate-effect-audits.mjs --require-complete
# Separate source/schema and Issue archive/restore tool checks.
node scripts/test-effect-audits.mjs
node scripts/test-effect-audit-issues.mjs
```

Without a results directory, all local slices appear uninvestigated.
Missing local files do not prove that GitHub tasks are unstarted. Read their Issues.
`--init` only writes assigned result paths or ignored `artifacts/remotion/` paths and does not overwrite files.
Missing evidence, invalid sources, snapshot mismatches, and unknown result files fail with a nonzero exit.

<a id="issueへの保存と復元"></a>

## Issue archives

Authenticate GitHub CLI `gh` with read/write access to this repository's Issues.
The assigned child Issue title must include `21-<sliceId>`.
Replace the example Issue number with the assigned number.

```sh
node scripts/effect-audit-issues.mjs publish --slice=layout-01 --issue=12
node scripts/effect-audit-issues.mjs restore --slice=layout-01 --issue=12
node scripts/validate-effect-audits.mjs --slice=layout-01 --require-complete
```

Publish first makes sure that fixed sources, schema, and slice completion match.
It archives exact JSON/Markdown as gzip plus Base64 comments of at most 40,000 characters.
The final record contains a readable summary, results, SHA-256, and chunk comment IDs.
Identical content is reused. Interrupted publication can be rerun.
Without a final completion record, archive handoff is incomplete.

Restore reads all comment pages and selects the latest complete record.
It makes sure that chunks, slice IDs, hashes, sources, and schema match before restoring manifest-defined paths.
Identical local files are reused. Different existing files cause an error instead of an overwrite.
If a different work version exists, compare it and move the required version aside before restoring.
After restore and complete-mode validation, close the child Issue and hand off to parent/summary Issues.
Use the current Issue and this guide when an archived summary contains old paths or procedures.

Individual audits do not refreeze the manifest.
For a separately designed future version, generate a candidate with this command:

```sh
node scripts/create-effect-audit-manifest.mjs --output=artifacts/remotion/audits/candidate
```

The generator checks the source commit and compares registrations/definition positions through Node TypeScript stripping and Acorn.
Experimental warnings can occur. It does not measure fonts or render.
Later HEAD produces a different sourceRevision.
Do not automatically adopt a candidate. Design a new version and compare existing results separately.
