import {readFile, readdir, stat} from 'node:fs/promises';
import path from 'node:path';

export const repo = path.resolve(import.meta.dirname, '..');
// Current documentation only. Historical audits and protected sources are link targets.
export async function currentDocuments(root = repo) {
  const docs = (await readdir(path.join(root, 'docs/remotion'))).filter(file => file.endsWith('.md')).map(file => `docs/remotion/${file}`);
  async function readmes(directory) {
    const result = [];
    for (const item of await readdir(path.join(root, directory), {withFileTypes: true})) {
      const file = `${directory}/${item.name}`;
      if (item.isDirectory()) result.push(...await readmes(file));
      else if (item.name === 'README.md') result.push(file);
    }
    return result;
  }
  return ['README.md', ...docs, 'docs/remotion/effect-audits/README.md', ...await readmes('examples'), 'site/README.md'].sort();
}

function prose(source) {
  let fence;
  return source.replace(/<!--[^]*?-->/g, '').split('\n').map(line => {
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.[0] === fence[0] && marker.length >= fence.length && /^ {0,3}(?:`+|~+)\s*$/.test(line)) fence = undefined;
      return '';
    }
    if (marker) {fence = marker; return '';}
    if (/^(?: {4}|\t)/.test(line)) return '';
    return line;
  }).join('\n');
}
const withoutCode = text => text.replace(/(`+)[^]*?\1/g, '');
const unescape = text => text.replace(/\\([!"#$%&'()*+,\-./:;<=>?@[\]\\^_`{|}~])/g, '$1');
const entities = text => text.replace(/&(?:amp|lt|gt|quot|apos);/g, entity => ({'&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'"})[entity]);
const referenceKey = label => unescape(label).trim().replace(/\s+/g, ' ').toLowerCase();

export function anchors(source) {
  const text = prose(source), result = new Set(), used = new Set();
  for (const match of withoutCode(text).matchAll(/<[^>]+\b(?:id|name)\s*=\s*["']([^"']+)["'][^>]*>/g)) result.add(entities(match[1]));
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const heading = /^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(lines[i])?.[1] ??
      (i + 1 < lines.length && /^ {0,3}(?:=+|-+)\s*$/.test(lines[i + 1]) ? lines[i].trim() : undefined);
    if (!heading) continue;
    const plain = entities(unescape(heading.replace(/<[^>]*>/g, '').replace(/!?\[([^\]]+)\]\([^)]*\)/g, '$1'))).replace(/(\*\*|\*|~~)(.+?)\1/g, '$2').replace(/(?<![\p{L}\p{N}])(__|_)(.+?)\1(?![\p{L}\p{N}])/gu, '$2').replace(/`+/g, '');
    const base = plain.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replaceAll(' ', '-');
    let slug = base, suffix = 0;
    while (used.has(slug)) slug = `${base}-${++suffix}`;
    used.add(slug); result.add(slug);
  }
  return result;
}

export function links(source) {
  const text = withoutCode(prose(source)), result = [], definitions = new Map();
  const destination = String.raw`(?:<([^>\n]+)>|((?:\\.|[^\s()]|\([^()]*\))+))`;
  const definitionsPattern = new RegExp(String.raw`^ {0,3}\[([^\]]+)\]:\s*` + destination, 'gm');
  for (const match of text.matchAll(definitionsPattern)) definitions.set(referenceKey(match[1]), match[2] ?? match[3]);
  const body = text.replace(/^ {0,3}\[[^\]]+\]:[^\n]*$/gm, '');
  const inline = new RegExp(String.raw`!?\[([^\]]*)\]\(\s*` + destination + String.raw`(?:\s+["'][^]*?["'])?\s*\)`, 'g');
  const rest = body.replace(inline, (...args) => {result.push(args[2] ?? args[3]); return '';});
  const unresolved = [];
  rest.replace(/!?\[([^\]]+)\](?:\[([^\]]*)\])?/g, (whole, label, reference) => {
    const key = referenceKey(reference || label);
    if (definitions.has(key)) result.push(definitions.get(key));
    else if (reference !== undefined) unresolved.push(key);
    return whole;
  });
  for (const match of rest.matchAll(/<(?:a|img)\b[^>]*\b(?:href|src)\s*=\s*["']([^"']+)["'][^>]*>/g)) result.push(match[1]);
  return {destinations: result.map(value => entities(unescape(value))), unresolved};
}

export async function checkDocuments(root = repo, files = undefined) {
  const documents = files ?? await currentDocuments(root), errors = [], cache = new Map();
  let count = 0;
  for (const file of documents) {
    const source = await readFile(path.join(root, file), 'utf8');
    const {destinations, unresolved} = links(source);
    errors.push(...unresolved.map(label => `${file}: undefined link reference [${label}]`));
    for (const destination of destinations) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(destination)) continue;
      count++;
      try {
        const [pathname, fragment] = destination.split('#');
        const target = pathname ? path.resolve(path.dirname(path.join(root, file)), decodeURIComponent(pathname.split('?')[0])) : path.join(root, file);
        if (target !== root && !target.startsWith(root + path.sep)) throw new Error('path escapes repository');
        const info = await stat(target);
        if (fragment && /\.(?:md|html)$/i.test(target)) {
          if (!cache.has(target)) cache.set(target, anchors(await readFile(target, 'utf8')));
          if (!cache.get(target).has(decodeURIComponent(fragment))) throw new Error('missing heading or HTML anchor');
        } else if (fragment && !info.isDirectory() && !/^L\d+(?:-L\d+)?$/.test(fragment)) {
          throw new Error('unsupported source fragment (use GitHub line anchors)');
        }
      } catch (error) {errors.push(`${file}: ${destination}: ${error.code === 'ENOENT' ? 'missing local path' : error.message}`);}
    }
  }
  if (errors.length) throw new Error(errors.join('\n'));
  return {documents: documents.length, links: count};
}
if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  if (process.argv.length !== 2) throw new Error('Use npm run check:docs without arguments');
  const result = await checkDocuments();
  console.log(`Documentation: ${result.documents} current files, ${result.links} local links and source paths. No network or rendering.`);
}
