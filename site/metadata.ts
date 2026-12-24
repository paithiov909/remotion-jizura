import type {SiteEntry} from './types.js';
import {getEffectCatalog, type CatalogEntry, type CatalogParameter, type EffectMetadata} from 'remotion-jizura';
import {blur} from '@remotion/effects/blur';
import {offsetLines, glyphWave, boxRule} from '../examples/custom/effects.tsx';
import {imageParameters} from '../src/effects/catalog-adapters.js';

const callerConstraints: Readonly<Record<string, readonly string[]>> = {
  'example.offsetLines': ['Place the whole text in one item. This layout does not use center reflow or subtitles.'],
  'example.glyphWave': ['Amplitude uses design pixels. Large amplitudes can reduce readability. This effect moves glyphs without rotation.'],
  'example.boxRule': ['Follow the current logical text box. It is not the exact visible boundary after rotation or clipping. A null box draws nothing.'],
};
function caller(metadata: EffectMetadata): CatalogEntry {
  return {group: metadata.group, id: metadata.id, name: metadata.name, description: metadata.description,
    kind: metadata.group === 'layout' ? 'layout' : metadata.group === 'decor' ? 'decor' : 'motion',
    origin: 'caller-example', status: 'implemented', autoSelect: false, backend: '2d',
    conditions: ['Import the caller-defined factory', 'A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
    constraints: ['This factory is a caller definition. It is not a package export.', ...callerConstraints[metadata.id]],
    provenance: {description: 'source', sources: ['examples/custom/effects.tsx', 'site/metadata.ts'], evidence: ['docs/remotion/09-custom-effects.md']},
    parameters: Object.fromEntries(Object.entries(metadata.schema).map(([key, field]) => [key, {
      ...field, ...(field.type === 'number' ? {bounds: 'input'} : {}),
      default: {kind: 'fixed', value: field.default}, usage: 'effective',
    }])) as Record<string, CatalogParameter>, ...(metadata.layer ? {layer: metadata.layer} : {})};
}
// This call obtains the installed descriptor. The value is not a demo input or
// a runtime default. Runtime radius is required even when the editor has a default.
const standard = blur({radius: 0}).definition;
// Older descriptors expose only backend. The renderer selects the actual
// implementation at runtime, independently of this build-time inventory.
const backends = 'implementations' in standard && standard.implementations
  ? Object.keys(standard.implementations)
  : [standard.backend];
const radius = standard.schema.radius;
if (radius.type !== 'number') throw new Error('Expected a numeric blur radius schema');
const blurEntry: SiteEntry = {
  group: 'image', id: standard.type, name: 'Standard blur', kind: 'image', origin: 'standard-image',
  description: 'Apply the Remotion Gaussian blur to the whole image.',
  status: 'implemented', autoSelect: false, backend: backends.join(' / '),
  conditions: ['Import @remotion/effects/blur', 'Support for at least one listed backend', 'Remotion CanvasImage or HtmlInCanvas',
    'HtmlInCanvas requires a supported Chrome version and the HTML-in-Canvas flag'],
  constraints: ['This factory belongs to @remotion/effects. It is not a Cut effect declaration.',
    `Radius is a required finite number at runtime. The range ${radius.min} to ${radius.max} and default ${radius.default} are editor hints.`,
    'The editor range does not restrict runtime input. The installed factory checks radius but does not validate the optional boolean flags.',
    'Remotion selects the rendering backend based on the environment and renderer settings.'],
  provenance: {description: 'source', sources: ['site/metadata.ts', '@remotion/effects/blur'], evidence: ['docs/remotion/10-remotion-effects.md']},
  parameters: imageParameters(standard.schema, 'editor', {
    radius: {description: 'The blur radius. Pass a finite number at runtime. Nonpositive values preserve the input.', unit: 'px', required: true},
    horizontal: {description: 'Apply blur in the horizontal direction.'},
    vertical: {description: 'Apply blur in the vertical direction.'},
  }),
};
// Site facts derive from package definitions, caller factories, and the blur descriptor.
// The site manifest owns demo inputs, media, and translations.
export const metadata: readonly SiteEntry[] = Object.freeze([
  ...getEffectCatalog(), caller(offsetLines.metadata), caller(glyphWave.metadata), caller(boxRule.metadata), blurEntry,
]);
