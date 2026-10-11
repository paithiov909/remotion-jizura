import type {CatalogEntry, CatalogQuery} from './catalog-types.js';
import {freeze} from './core/validation.js';
import {builtinDefinitions} from './effects/builtin-definitions.js';
import {fromDefinition} from './effects/catalog-adapters.js';
import {sliceGlitchCatalogEntry} from './effects/slice-glitch.js';

const entries: CatalogEntry[] = builtinDefinitions.map(fromDefinition);
// Native image stays at its original position, outside the Cut declarations.
entries.splice(7, 0, sliceGlitchCatalogEntry);
const catalog = freeze(entries);
/** Package implementations only; caller examples are supplied explicitly to searchEffects. */
export function getEffectCatalog(): readonly CatalogEntry[] {return catalog;}
/** NFKC/case-insensitive search, AND filters/tokens, stable source order; no ranking. */
export function searchEffects(query: CatalogQuery = {}, source: readonly CatalogEntry[] = catalog): readonly CatalogEntry[] {
  const allowed = ['text', 'id', 'name', 'group', 'origin'];
  for (const key of Object.keys(query)) {
    if (!allowed.includes(key)) throw new TypeError(`Unknown catalog query field: ${key}`);
  }
  const lower = (s: string) => s.normalize('NFKC').toLowerCase();
  return Object.freeze(source.filter(e => {
    const haystack = lower([e.id, e.name, e.description, e.group, e.origin, e.backend,
      ...e.conditions, ...e.constraints].join(' '));
    return (!query.group || e.group === query.group) && (!query.origin || e.origin === query.origin) &&
      (!query.id || lower(e.id) === lower(query.id)) &&
      (!query.name || lower(`${e.id} ${e.name}`).includes(lower(query.name))) &&
      lower(query.text ?? '').split(/\s+/).filter(Boolean).every(t => haystack.includes(t));
  }));
}
