// Development-only inputs. Package runtime never downloads or bundles this font.
import {createHash, randomUUID} from 'node:crypto';
import {mkdir, readFile, rename, rm, writeFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

export const fontPublicDir = fileURLToPath(new URL('../.cache/remotion/fonts/', import.meta.url));
const revision = '295d98a7a0c17c68f1341eaeea354e7960ea70d3';
const base = `https://raw.githubusercontent.com/google/fonts/${revision}/ofl/notosansjp/`;
const assets = [
  {name: 'NotoSansJP.ttf', source: 'NotoSansJP%5Bwght%5D.ttf', sha256: 'c2f3b4d463500a2ddcd3849cded1fceeb9fd6d1c32e6cbecd568453ba50fc68f'},
  {name: 'OFL.txt', source: 'OFL.txt', sha256: '1c05c68c34f9708415aada51f17e1b0092d2cea709bf4a94cd38114f9e73d7d9'},
];
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
function verify(bytes, asset, file) {
  const actual = hash(bytes);
  if (actual !== asset.sha256) throw new Error(`Comparison asset SHA256 mismatch: ${file}. Expected ${asset.sha256}, got ${actual}. Remove the file and run npm run prepare:assets; do not adopt a different font.`);
}

export async function prepareComparisonAssets() {
  await mkdir(fontPublicDir, {recursive: true});
  for (const asset of assets) {
    const file = path.join(fontPublicDir, asset.name);
    let cached;
    try {cached = await readFile(file);} catch (error) {if (error.code !== 'ENOENT') throw error;}
    if (cached !== undefined) {verify(cached, asset, file); continue;}
    const url = base + asset.source;
    let bytes;
    try {
      const response = await fetch(url, {signal: AbortSignal.timeout(30000)});
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      bytes = Buffer.from(await response.arrayBuffer());
    } catch (cause) {
      throw new Error(`Could not prepare ${file} from ${url}. Check network access and retry npm run prepare:assets. A verified cache allows offline reuse.`, {cause});
    }
    verify(bytes, asset, file);
    const temporary = `${file}.${randomUUID()}.tmp`;
    try {
      await writeFile(temporary, bytes, {flag: 'wx'});
      await rename(temporary, file);
    } finally {await rm(temporary, {force: true});}
  }
  return fontPublicDir;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  console.log(await prepareComparisonAssets());
}
