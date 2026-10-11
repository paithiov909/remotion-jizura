import {developmentCatalog} from './metadata.ts';
import {catalogPresentation, type CatalogExample} from './presentation.ts';

// Local presentation data is never included in getEffectCatalog() or the tarball.
for (const key of Object.keys(catalogPresentation)) {
  if (!developmentCatalog.some(entry => `${entry.group}/${entry.id}` === key)) throw new Error(`Missing catalog facts: ${key}`);
}
export const exampleCatalog: readonly CatalogExample[] = developmentCatalog.filter(entry => `${entry.group}/${entry.id}` in catalogPresentation).map(entry => {
  const visual = catalogPresentation[`${entry.group}/${entry.id}`];
  if (!visual) throw new Error(`Missing catalog drawing: ${entry.group}/${entry.id}`);
  return {...entry, visual};
});
