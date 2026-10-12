import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp, mkdir, writeFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {checkDocuments, anchors, links, currentDocuments} from '../scripts/check-docs.mjs';

test('heading fragments retain Unicode, code, punctuation, and duplicate suffixes', () => {
  const result = anchors('# Hello, `API`!\n## Hello, `API`!\n## Hello API-1\n## Hello, `API`!\n## 日本語の見出し\n## `foo_bar` and _emphasis_\n## **Bold** and [link](file.md)\nSetext title\n---\n<a id="互換-anchor"></a>\n```md\n# Fake\n<a id="fake"></a>\n```');
  for (const slug of ['hello-api', 'hello-api-1', 'hello-api-1-1', 'hello-api-2', '日本語の見出し', 'foo_bar-and-emphasis', 'bold-and-link', 'setext-title', '互換-anchor']) assert.ok(result.has(slug), slug);
  assert.equal(result.has('fake'), false);
});
test('links cover inline, images, titles, balanced paths, references, and HTML without code examples', () => {
  assert.deepEqual(links('[one](file.md) [`factory()`](source.ts) ![poster](image.png "Title") [space](<a b.md>) [paren](a(b).md)\n[ref][KEY] [KEY][] [key]\n[key]: source.ts\n<a href="target.html#id">Target</a>\n`[ignored](missing)`\n```md\n[ignored](missing)\n```\n<!-- [ignored](missing) -->').destinations,
    ['file.md', 'source.ts', 'image.png', 'a b.md', 'a(b).md', 'source.ts', 'source.ts', 'source.ts', 'target.html#id']);
  assert.deepEqual(links('[missing][undefined]').unresolved, ['undefined']);
});
test('local path, protected source, encoded anchors, and deliberate failure fixtures use the actual checker', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'jizura-docs-'));
  try {
    await mkdir(path.join(root, 'docs')); await mkdir(path.join(root, 'legacy'));
    await writeFile(path.join(root, 'legacy/source.ts'), 'export const value = 1;\n');
    await writeFile(path.join(root, 'docs/a b.md'), '# A heading\n# A heading\n<a id="日本語"></a>\n');
    await writeFile(path.join(root, 'README.md'), '[path](docs/a%20b.md#a-heading-1) [anchor](docs/a%20b.md#%E6%97%A5%E6%9C%AC%E8%AA%9E) [protected](legacy/source.ts#L1) [external](https://example.invalid/no-network)');
    assert.deepEqual(await checkDocuments(root, ['README.md']), {documents: 1, links: 3});
    for (const [text, error] of [
      ['[bad](missing.md)', /missing local path/],
      ['[bad](docs/a%20b.md#wrong)', /missing heading or HTML anchor/],
      ['[bad](legacy/missing.ts)', /missing local path/],
      ['[bad][missing]', /undefined link reference/],
      ['[bad](../outside)', /path escapes repository/],
      ['[removed](docs/remotion/EXPORTS.md)', /missing local path/],
    ]) {
      await writeFile(path.join(root, 'README.md'), text);
      await assert.rejects(checkDocuments(root, ['README.md']), error);
    }
  } finally {await rm(root, {recursive: true, force: true});}
});
test('the current scope includes the audit procedure but excludes historical and protected documents', async () => {
  const files = await currentDocuments();
  assert.ok(files.includes('docs/remotion/effect-audits/README.md'));
  assert.ok(files.includes('site/README.md'));
  assert.ok(files.includes('examples/catalog/README.md'));
  assert.ok(files.every(file => !file.startsWith('legacy/') && !file.startsWith('.agents/') && !file.includes('/results/')));
});
