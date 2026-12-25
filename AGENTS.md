## Task records

- GitHub Issue is the source of truth for task scope, status, and handoff.
- Put changed files, checks run, observed results, and remaining risks in the Issue or pull request.
- Current documentation describes the current state. Do not append task history or duplicate Issue results.

## Language

- Write GitHub Issues, pull requests, review comments, and task
  handoffs in Japanese by default.
- Write repository documentation, source code comments, and commit
  messages in English.
- Preserve localized content, translations, original proper names,
  and test fixtures in their intended languages.
- Communicate with the user in Japanese unless requested otherwise.

## Autonomous effect porting

- When asked to continue effect porting, use the port-effects skill
  and follow docs/remotion/BATCH-WORKFLOW.md.
- GitHub Issue #68 is the entry point for current porting progress,
  active work, and resumption.
- Select subsequent targets autonomously. Create, update, and close
  work Issues as needed.
- Own the complete delivery cycle, including selection,
  implementation, validation, catalog listing, and publication
  verification within available authorization.
- Do not require human approval for routine target selection,
  implementation details, visual adaptations, or batch transitions.
- Continue independent work when another target is blocked.

## Porting philosophy

- The goal is to make visual expressions inspired by JIZURA
  available to Remotion users.
- Exact behavioral, parameter, and pixel-level compatibility with
  the original implementation is optional.
- Adapt, simplify, consolidate, or skip effects when appropriate.
  Record the original keys, resulting mappings, and reasons in
  GitHub Issues.
- Prioritize visual variety, practical usability, reusable
  capabilities, and maintainability.
- Preserve deterministic rendering, existing public API contracts,
  and regression coverage.
- Human visual feedback is optional and may arrive after publication.

## Delivery and reporting

- Keep the porting ledger consistent with the implementation and
  catalog.
- Report newly published effects with direct links to their
  Japanese catalog pages in Issue #68.
- Distinguish implementation, catalog listing, and verified
  publication.
- Leave every work session in a resumable state.
- Request user decisions only for consequential choices outside
  the established project direction or authorization.

## Routine integration and publication

- Routine, backward-compatible effect additions and catalog
  updates may be committed, pushed, and merged autonomously
  after the required checks pass.
- Verify CI and the resulting deployment.
- Do not bypass branch protection, force-push shared branches,
  or publish npm releases without explicit authorization.
- Seek approval for breaking public API changes, substantial
  infrastructure changes, and new paid services.

## Notes

On the current 16GB host, keep Remotion render concurrency explicit; avoid overlapping heavy Chrome, rendering and build checks to prevent memory pressure.

## graphify

This project uses graphify only for `legacy/`. Its knowledge graph, wiki, and report are stored under `legacy/graphify-out/`. The graph does not cover the current implementation outside `legacy/`.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else, and resolve its paths against the legacy scope.

All commands and paths below assume the repository root as the working directory.

Rules:
- For questions about legacy code, first run `graphify query "<question>" --graph legacy/graphify-out/graph.json` when that graph exists. Use `graphify path "<A>" "<B>" --graph legacy/graphify-out/graph.json` for relationships and `graphify explain "<concept>" --graph legacy/graphify-out/graph.json` for focused concepts. These return a scoped subgraph, usually much smaller than the report or raw source searches.
- For questions spanning legacy and the current implementation, use the graph for the legacy portion and inspect current sources separately. Do not treat the legacy graph as evidence about code outside `legacy/`.
- Dirty files under `legacy/graphify-out/` are expected after hooks or incremental updates; they are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If `legacy/graphify-out/wiki/index.md` exists, use it for broad navigation of legacy code before browsing raw sources.
- Read `legacy/graphify-out/GRAPH_REPORT.md` only for broad legacy architecture review or when query/path/explain do not surface enough context.
- After modifying code under `legacy/`, run `graphify update legacy` to refresh its code graph (local AST extraction; no LLM API cost). Changes outside `legacy/` do not require a graphify update.
- Do not build or update a repository-wide graph unless the user explicitly requests it.
