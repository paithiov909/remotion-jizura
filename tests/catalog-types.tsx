import {getEffectCatalog, searchEffects, type CatalogEntry, type CatalogQuery, type CatalogParameter} from 'remotion-jizura';
const source: readonly CatalogEntry[] = getEffectCatalog();
const query: CatalogQuery = {group: 'image', origin: 'native-image', id: 'io.jizura.sliceGlitch', text: '画像'};
export const result = searchEffects(query, source);
const p: CatalogParameter = source[0].parameters.sx;
if (p.type === 'number') console.log(p.min, p.max, p.bounds);
// @ts-expect-error Legacy unimplemented groups cannot be searched as executable catalog groups.
searchEffects({group: 'trans'});
// @ts-expect-error Catalog metadata cannot be used as a Cut effect declaration.
const cut: import('remotion-jizura').JizuraCutProps = {text: '朝', layout: source[0]};

// @ts-expect-error Usage filters were removed by the task17 alpha contract.
searchEffects({uses: ['old']});
// @ts-expect-error Natural-language catalog tags are retired.
searchEffects({tags: ['old']});
// @ts-expect-error Execution requirements are descriptive facts, not a filter vocabulary.
searchEffects({conditions: ['2d']});
// @ts-expect-error Local presentation routes/assets are not public package metadata.
source[0].visual;
// @ts-expect-error Catalog tags are distinct from custom factory.metadata.tags.
source[0].tags;
// @ts-expect-error Origin is a closed implementation boundary.
searchEffects({origin: 'legacy'});
