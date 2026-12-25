import {readFileSync} from 'node:fs';
import {routes} from '../site/manifest.mjs';
import {getEffectCatalog} from '../dist/catalog.js';

const {effects} = JSON.parse(readFileSync(new URL('../docs/remotion/effect-audits/manifest.json', import.meta.url)));
const originals = new Set(effects.map(e => e.key));
const targets = new Set(getEffectCatalog().map(e => e.group + '/' + e.id));
const pages = new Map(routes().filter(r => r.kind === 'detail' && r.locale === 'ja').map(r => [r.key, r.path]));
const records = new Map();
const implemented = new Set(['ported', 'adapted', 'merged']);
const states = [...implemented, 'blocked', 'skipped', 'in-progress'];
const listings = ['published', 'listed-awaiting-publish', 'unlisted'];
const counts = Object.fromEntries([...states, ...listings].map(key => [key, 0]));
const check = (ok, message) => { if (!ok) throw new Error(message); };
check(originals.size === 862 && effects.length === originals.size, 'Unexpected audit inventory');
const body = readFileSync(0, 'utf8').replaceAll('\r\n', '\n');
const blocks = [...body.matchAll(/^```ports\n([\s\S]*?)^```[ \t]*$/gm)];
check(blocks.length === 1, 'Read exactly one ports block from the parent Issue on stdin');
const mapped = new Map();
for (const line of blocks[0][1].trim().split('\n')) {
  const [state, listing, issue, ...keys] = line.trim().split(/\s+/);
  const done = implemented.has(state);
  check(states.includes(state) && keys.length && /^#[1-9]\d*$/.test(issue), 'Invalid row: ' + line);
  check(done ? listings.includes(listing) : listing === '-', 'Invalid listing: ' + line);
  for (const token of keys) {
    const [key, target = key, extra] = token.split('=');
    check(originals.has(key) && !records.has(key), 'Unknown or duplicate key: ' + key);
    check(extra === undefined && (done || key === token), 'Invalid mapping: ' + token);
    if (done) {
      check(targets.has(target), 'Missing package target: ' + target);
      check(pages.has(target) === (listing !== 'unlisted'), 'Site mismatch: ' + target);
      check(!mapped.has(target) || mapped.get(target) === listing, 'Conflicting listings: ' + target);
      mapped.set(target, listing);
      counts[listing]++;
    }
    counts[state]++;
    records.set(key, {key, state, issue, listing, target: done ? target : null,
      url: done && pages.has(target) ? 'https://paithiov909.github.io/remotion-jizura/' + pages.get(target) : null});
  }
}
for (const target of targets) check(mapped.has(target), 'Unaccounted package target: ' + target);
const rows = [...originals].map(key => records.get(key) ?? {key, state: 'pending'});
console.log(JSON.stringify({total: rows.length, pending: originals.size - records.size, ...counts,
  distinctTargets: mapped.size, rows: process.argv.includes('--all') ? rows : undefined}, null, 2));
