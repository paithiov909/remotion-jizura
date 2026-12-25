<a id="パッケージサイト"></a>

# Package site

This static site presents the package and fixed motion demos in Japanese and English.
Text/decor/caller demos load Player and fonts after a visitor presses Play.
HtmlInCanvas image demos serve generated MP4s. They do not execute in the visitor's browser.
The home page pairs a two-Cut Scene with its code and a Player that loads on demand.
Categories and search results use still images. Japanese is the initial language.
The [motion catalog](https://paithiov909.github.io/remotion-jizura/) uses the repository subpath on GitHub Pages.

<a id="clean-checkoutから生成"></a>

## Build from a clean checkout

Run from the repository root with Node.js and npm versions supported by dependencies.
The project does not pin these tools.
Install Chrome, ffmpeg/ffprobe, and the runtime libraries that Remotion needs.
Set `JIZURA_BROWSER` if Chrome uses another path.
Read [Translation review](#translation-review) before site checks or builds.

```sh
npm ci
npm run site:check
npm run site:media -- --all
npm run site:build
npm run site:test
```

The first media run fetches Noto Sans JP and OFL at a fixed revision/hash.
Historical validation reports are not required.
Cache/generated inputs use `.cache/catalog-site/`. Static output uses `artifacts/remotion/catalog-site/`.
Movies, posters, fonts, and generated HTML/TSX/manifests are ignored and excluded from Git and the tarball.
Distribute Noto Sans JP with `media/OFL.txt`.

```sh
# Generate selected posters and movies only for video-mode demos.
npm run site:media -- --key=enter/pop,image/io.jizura.sliceGlitch
# Reuse media with matching inputs, implementation, font, and encoding.
npm run site:build -- --base=/
npm run site:test
# The Pages repository subpath is the default base.
npm run site:build -- --base=/remotion-jizura/
npm run site:dev -- --base=/
```

`site:dev` also requires prepared media.
`site:build` rejects missing media, stale inputs, and hash mismatches.
Regenerate the keys named in its error.
Shared drawing source or lockfile changes invalidate every demo's media.
Run generation in sequence. The media tool records render concurrency 1.
On the 16GB host, do not overlap Chrome, rendering, or builds.
Media generation is not a prerequisite for routine package checks or CI.

<a id="デモを追加更新"></a>

## Add or update a demo

The [site manifest](manifest.mjs) selects listed demos.
Listing does not mean publication to a public URL.
The current listing contains 16 demos. Other package implementations remain unlisted.
A package implementation needs no Japanese translation or media until it is selected for site listing.

1. Add a stable `group/id` to `manifest.mjs`, with fixed inputs/parameters, representative frame, media mode, and example intent.
   English rights and demo-specific notes belong in [messages.mjs](messages.mjs).
   Use `player` for ordinary browser execution and `video` for special requirements such as HtmlInCanvas.
   Current demos are single-effect examples.
2. Read implementation facts from `getEffectCatalog()` through [metadata.ts](metadata.ts).
   The [site adapter](metadata.ts) adds caller examples. Standard blur remains a [development example](../docs/remotion/REFERENCE-IMAGE.md#remotion-blur) outside the listing.
   Change shared English facts at their owning definition, then inspect the derived site view.
   Keep URLs, media, and translations outside package metadata. Read dependency descriptors for image schemas.
3. Use [source.mjs](source.mjs) to generate the executable demo and displayed code together.
   Reuse [caller factories](../examples/custom/effects.tsx) with the demo's fixed Scene inputs.
   Display required caller definitions so that the code works in a Composition or Player.
4. Edit English demo/UI text at its owning source and review Japanese translations through [Translation review](#translation-review).
   Keep implementation parameter facts in shared definitions, not copied site parameter inventories.
   New manifest keys feed media selectors, static URLs, and generated modules.
5. Run `site:check`, selected `site:media`, `site:build`, and `site:test` in sequence.
   Make sure that every listed key has an identity, source, complete translations, code, and current media.
   Do not require the manifest to list every implemented package effect.

Use one primary effect with fixed supporting layout.
For combined examples, extend manifest intent and visible labeling together. Do not label them as isolated effects.
Keep large media outside the source repository.
Technical package completion, listing, publication, and human viewing remain separate states.

## Translation review

English sources own implementation facts, demo text, and site UI.
Japanese translations belong in [site/locales/ja.json](locales/ja.json).
Effect/field keys identify messages. Each value is `{text, sourceHash}`.
`sourceHash` is SHA-256 of the exact English text in UTF-8.
Do not duplicate structural parameter data in translations.

[messages.mjs](messages.mjs) owns English UI text and demo-specific notes.
Effect specifications come from the shared definitions through the site adapter.
Keys include the effect and field, such as `effects/hold/jitter/parameters/amount/description`.
List messages use field/index keys, such as `effects/layout/center/conditions/0`.

Review translations in this order:

1. Edit the owning English source once, then run `npm run site:i18n:extract`.
   The command writes keys, English text, hashes, and translation status to `.cache/catalog-site/i18n-messages.json`.
   It does not change translation text or hashes.
2. Read each changed listed message and update its Japanese text in `site/locales/ja.json`.
   After review, record the matching sourceHash. Do not refresh hashes automatically when English changes.
3. Run `npm run site:i18n:check` and `npm run site:check`.
   The translation check rejects missing, empty, or stale translations for listed demos and site UI.
   Production site builds also require current translations. Unlisted effects do not need translations.

Changing prose alone does not provide translation, runtime, media, browser, or publication evidence.

<a id="出力と確認"></a>

## Outputs and inspection

The build generates `ja/`, `en/`, category pages, and `catalog/<group>/<id>/` detail HTML.
Descriptions, code, and links remain readable without JavaScript. Search and Player need JavaScript.
Serve the output directory containing `.nojekyll`, media, and bundles over HTTP.
Vite middleware is not required.

`build.json` records source revision/fingerprint, listed data, generated inputs, font hashes, and media hashes.
A fingerprint is a hash of the relevant source inputs.
The build source revision is HEAD. Uncommitted drawing sources contribute to its fingerprint.
Each media revision is HEAD at capture time. Fingerprints establish implementation correspondence.
Code, public links, and font URLs use the selected base path.
They do not depend on `localhost` or `/catalog-media`.

`site:check` checks types, listing identities, translations, parameters, code, and sources without fonts or rendering.
`site:test` inspects all HTML/links, Player/video, deferred requests, search/language, failures/retries, phone width, and keyboard behavior in Chrome.
Its reports and screenshots use ignored `artifacts/remotion/catalog-site-tests/`.
It tests every current demo in both languages and compares browser text, fixed inputs, code, and source links with shared data.
It also checks the hashes of copied media and captures every home, catalog, and detail page for visual inspection.
Inspect the `root-review-*.png` or `subpath-review-*.png` images separately from automated browser results.
A media/font failure keeps the poster and permits retry.
A failed demo module load recovers through page reload.
Firefox/WebKit are not automated. Record any separate browser inspection in the pull request.
This proves site viewing/serving only. It does not prove legacy pixel equality or rendering in every environment.

## GitHub Pages

Set Settings → Pages → Build and deployment → Source to **GitHub Actions**.
Allow deployments from `main` in the `github-pages` environment.
[Catalog Pages](../.github/workflows/pages.yml) runs on pushes to `main` in the public repository.
To retry after configuration changes, select Actions → Catalog Pages → Run workflow on `main`.

The build job runs the clean checkout sequence above with `--base=/remotion-jizura/`.
It reuses an exact media cache when available. The media command checks fingerprints and
hashes and renders missing or changed demos sequentially. Delete the Actions cache starting
with `catalog-v1-` to force regeneration on the next run.
Only the tested static directory is uploaded after removing the local `build.json` report.
It includes the project and JIZURA licenses, third-party notices, Vite license,
bundled dependency licenses (`dependencies.txt`) and Noto Sans JP with its OFL.
Only the deploy job has Pages and OIDC write permissions. No custom token is required.

After deployment, record the Actions run URL, commit SHA and deployment URL in the Issue.
Open the deployment URL, switch languages, search the catalog, open and reload a detail URL,
and check posters, Player playback, MP4 playback, example code and external source links.
Check the network panel for failed requests under the repository subpath.
To roll back, revert the offending change on `main`, push and verify the new deployment.
