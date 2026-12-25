<a id="開発ガイド"></a>

# Development guide

Read the [documentation index](README.md), [package README](../../README.md), and [API guide](API.md).
Run commands from the repository root. Work within the assigned Issue, and preserve sources and fixtures.
A fixture is a fixed input for a comparison.

<a id="setupと出力"></a>

## Setup and outputs

Use installed Node.js and npm versions that the dependencies support.
The project does not pin these tools. CI uses the latest Node release.
Use `npm ci` with the committed root lockfile. Peer ranges describe compatible host versions.
Update the Remotion packages together with `npm update remotion @remotion/cli @remotion/effects @remotion/player`.
Run the checks below and commit the updated lockfile. Raise the peer minimum only when a required API or fix warrants it.

```sh
npm ci
npm run typecheck
npm run build
npm run check
npm run check:consumer
```

| Command | Scope |
| --- | --- |
| `typecheck` | Strict TypeScript for sources, examples, and compile-only cases |
| `build` | ESM JavaScript and declarations in root `dist/`. React and Remotion stay external |
| `check` / `test` | Shared contracts and lightweight factory availability with mocked fonts and geometry |
| `check:consumer` | Real external tarball imports, types, exports, and all emitted imports. Zero drawings |
| `check:legacy` | Retained app types, contracts, and build. No real Adobe execution |
| `spike:build` / `spike:test` | Retained prototype build, VM, muxer, and AE mocks. No real Adobe execution |

Use [Testing](TESTING.md) for the routine file list and selected formula, drawing, and consumer checks.
A consumer is an application that installs the package.
The retained app in `legacy/jizura/` shares root dependencies. It is not an npm workspace or a separate install.

Root `dist/` contains package build output only.
Keep HTML, bundles, PNGs, movies, reports, ZIPs, and tarballs in ignored `artifacts/remotion/`.
The retained app uses its legacy dist directory.
Keep comparison fonts and OFL in ignored `.cache/remotion/fonts/`.
Runtime code and public types do not import retained legacy code, examples, or tests.

The [site guide](../../site/README.md) describes static package pages and motion demos.
`site:media` generates media separately. `site:build` writes ignored `artifacts/remotion/catalog-site/`.
The static site does not need Player middleware or historical drawing reports.
See the [motion catalog](https://paithiov909.github.io/remotion-jizura/) and [Pages workflow](../../site/README.md#github-pages).

## Local tarball

A tarball is the package archive that another application installs.
To create the local alpha, run these commands:

```sh
npm ci
mkdir -p artifacts/remotion/package
npm pack --pack-destination artifacts/remotion/package
```

`prepack` builds the package. The archive contains dist, README, LICENSE, and the package manifest.
It does not include detailed guides or examples.
Use the [package README](../../README.md#install-the-local-alpha) to install it with exact peers in another application.
Use `npm pack --dry-run` to inspect its contents.
Packing does not publish a release.
The Pages workflow does not publish npm packages.

<a id="比較フォントとpreview"></a>

## Comparison font and preview

The fixed comparison font is the Noto Sans JP variable TTF, weight 700, normal style.
`StaticOverride` uses weight 400.
The helper fetches the font and OFL from revision `295d98a7a0c17c68f1341eaeea354e7960ea70d3`.
It makes sure that both SHA-256 hashes match:

```sh
npm run prepare:assets
```

The expected font SHA-256 is `c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f`.
Keep OFL when redistributing the font. The package does not include or fetch it.
The site, Studio, and font drawing harnesses use the same asset helper.
A harness is a program that runs controlled comparisons.

Deleting `artifacts/` does not remove font inputs.
If `.cache/` is deleted, the next startup fetches them again and needs network access.
A valid cache works offline. A hash mismatch stops the command.
Routine checks, zero-drawing consumers, usage lists, and `--plan` do not fetch fonts.
Use [Porting](PORTING.md#comparison-types) for backend, capture, and tolerance conditions.

```sh
npm run studio -- --port=3107
```

Use the [site workflow](../../site/README.md) to browse the catalog locally.
In Studio, select `LyricsDemo`, `ReviewWorkbench`, `CustomEffects`, `ImageEffects`, or `FirstEffectBatch`.
The [caller](../../examples/custom/README.md), [image](../../examples/image-effects/README.md), and [batch](../../examples/batch/README.md) guides describe their inputs.
The Studio entry is `examples/studio-entry.tsx`. The rendering entry is `examples/index.tsx`.
[ReviewWorkbench](../../examples/review/README.md) supplies fixed drawing fixtures.
The site workflow owns catalog assets. Fixed drawing exports remain local validation evidence.

Studio, still, and render commands build first.
Install the browser and runtime libraries that Remotion CLI needs.
Without an explicit local Chrome path, Remotion can fetch Headless Shell.
EmptyScene needs no font. For text through direct CLI commands, run `npm run prepare:assets` first.
Match the public directory and `staticFile()` name.
Use [font diagnosis](REFERENCE-ERRORS.md#font-diagnostics) for input URLs, resolved URLs, and recovery.

<a id="選択した書き出しと検証"></a>

## Selected exports and validation

On the 16GB host, run Chrome, builds, and rendering in sequence. Run stills one at a time.
For frame 80 of the example, use these commands:

```sh
npm run build
npm run prepare:assets
npm exec -- remotion still examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.png --frame=80 --public-dir=.cache/remotion/fonts --browser-executable=/usr/bin/google-chrome
npm exec -- remotion render examples/index.tsx LyricsDemo artifacts/remotion/stage07/example.mp4 --concurrency=1 --public-dir=.cache/remotion/fonts --browser-executable=/usr/bin/google-chrome
```

For video commands, set render concurrency explicitly.
The example render command uses `--concurrency=1`.
`npm run still` writes EmptyScene to `artifacts/remotion/still.png`.
`npm run render` writes it to `artifacts/remotion/empty.mp4`. Pass `-- --concurrency=1` on this host.

`JIZURA_BROWSER` sets the optional harness Chrome path.
`JIZURA_STUDIO_URL` sets the URL of a running Studio.
Video harnesses need system ffmpeg/ffprobe.
External consumers need npm registry access or a cache. Set `JIZURA_NPM_CACHE` to choose that cache.
Drawing consumers also need fonts and sometimes historical reports. Read [Testing](TESTING.md#consumer-drawings).

```sh
npm run test:effect -- --effect=slideLeft
npm run validate:effect -- --case=slideLeft --stills-only
```

Keep new effect drawing checks selected by case or batch. Do not add exhaustive rendering to routine CI.
Use [Porting](PORTING.md) and the [record template](PORT-REVIEW-TEMPLATE.md) for technical completion and listing handoff.
Human review requests and replies are separate from technical completion.

For documentation changes, make sure that local links, fragments, and examples remain accurate.
Run `git diff --check` and typecheck public examples.
For build path changes, run routine, legacy, and prototype checks.
Record type/mocks, real fonts/Chrome, PNG comparisons, render/Studio/Player, consumers, and human approval as separate evidence.
Lossy MP4 differences do not establish PNG equality. Preserve existing fixtures and baselines.

<a id="作業記録と生成物"></a>

## Work records and artifacts

`artifacts/` holds reproducible work output. Do not use it for permanent test inputs.
After inspection, bundles, previews, Player builds, and intermediate decoded frames can be deleted.
Keep comparison inputs/results, fixed drawing movies, and unresolved-problem images until the required comparisons finish.
If an optional consumer or Studio check needs a deleted report, rerun its workspace drawing harness first.

[GitHub Issues](https://github.com/paithiov909/remotion-jizura/issues) own scope, status, and handoff.
Record commands, observed results, evidence limits, and risks in Issue comments or pull requests.
Guides describe current contracts and procedures. Keep run logs and batch histories in Issues.
Audit JSON and summaries are ignored work files.
Use the [Issue archive procedure](effect-audits/README.md#issue-archives) to save and restore them.
