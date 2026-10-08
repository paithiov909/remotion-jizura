## Task records

- GitHub Issue is the source of truth for task scope, status, and handoff.
- Put changed files, checks run, observed results, and remaining risks in the Issue or pull request.
- Current documentation describes the current state. Do not append task history or duplicate Issue results.

## Notes

On the current 16 GB host, keep Remotion render concurrency explicit; avoid overlapping heavy Chrome, rendering and build checks to prevent memory pressure.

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
