import type {BuiltinDefinition, ParameterDefinition} from './definition.js';
import {freeze} from '../core/validation.js';

export const BRACKETS = freeze({openSeconds: 0.35, heightPadding: 0.12});
export const KASUMI = freeze({baseBands: 2, bandModulo: 2});
const seeded = {kind: 'seeded'} as const;
// All legacy shared fields remain accepted, including fields unused by kasumi.
export const sharedDecorParameters = freeze({
  n: {type: 'number', min: 1, max: 3, integer: true, default: seeded, usage: 'effective', description: 'The shared count selector.'},
  v: {type: 'number', min: 0, max: 5, integer: true, default: seeded, usage: 'ignored', description: 'The shared variant selector.'},
  right: {type: 'boolean', default: seeded, usage: 'effective', description: 'The shared horizontal direction selector.'},
  low: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared vertical position selector.'},
  accent: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared accent color selector.'},
  corner: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared corner selector.'},
  big: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared size selector.'},
  mode: {type: 'enum', values: ['count', 'index'], default: seeded, usage: 'ignored', description: 'The shared selection mode.'},
  from: {type: 'number', min: 0, max: 20, integer: true, default: seeded, usage: 'ignored', description: 'The shared starting selector.'},
  to: {type: 'number', min: 30, max: 999, integer: true, default: seeded, usage: 'ignored', description: 'The shared ending selector.'},
  r: {type: 'number', min: 0, max: 1, exclusiveMax: true, default: seeded, usage: 'ignored', description: 'The shared random fraction.'},
} satisfies Record<string, ParameterDefinition>);
const kasumiParameters = Object.fromEntries(Object.entries(sharedDecorParameters).map(([key, field]) => [key, {
  ...field,
  description: key === 'n' ? `The band count is ${KASUMI.baseBands} + (n % ${KASUMI.bandModulo}).`
    : key === 'right' ? 'Reverse the movement direction of each band.' : `${field.description} Kasumi accepts this value but does not use it to draw.`,
}]));
export const kasumiDefinition = freeze({
  group: 'decor', id: 'kasumi', name: 'Mist bands', autoSelect: true, layer: 'back',
  description: 'Open rounded bands behind the text, then drift them slowly.',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: ['The fixed palette can appear dark. Opacity and contrast depend on the other effects and colors.'],
  sources: ['src/effects/decor-definitions.ts', 'src/effects/decor.ts'],
  evidence: ['docs/remotion/06-effect-port.md', 'docs/remotion/08-review-workbench.md'],
  parameterOrder: 'input',
  parameters: kasumiParameters,
  seededParams(random) {
    random.int(1, 1e9); // Retain the discarded shared decor seed draw.
    return {n: random.int(1, 3), right: random.chance(0.5), low: random.chance(0.5), accent: random.chance(0.4),
      corner: random.chance(0.5), big: random.chance(0.4), mode: random.pick(['count', 'index']),
      from: random.int(0, 20), to: random.int(30, 999), v: random.int(0, 5), r: random()};
  },
} satisfies BuiltinDefinition);
export const bracketsDefinition = freeze({
  group: 'decor', id: 'brackets', name: 'Corner brackets', autoSelect: false, layer: 'front',
  description: `Open brackets at the four corners of the current text box over ${BRACKETS.openSeconds} seconds. Close them during exit.`,
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: ['Draw on the front layer. Use a central fallback when the current box is null.',
    'Large padding, thick strokes, or a tall canvas can place brackets at the canvas edge.'],
  sources: ['src/effects/decor-definitions.ts', 'src/effects/decor.ts'],
  evidence: ['docs/remotion/13-first-effect-batch.md'],
  parameterOrder: 'schema',
  parameters: {
    pad: {type: 'number', min: 0, max: 64, unit: 'px', default: {kind: 'fixed', value: 18}, usage: 'effective',
      description: `The base padding. Add ${BRACKETS.heightPadding * 100}% of the current box height.`},
    stroke: {type: 'number', min: 0.5, max: 12, unit: 'px', default: {kind: 'fixed', value: 2.2}, usage: 'effective',
      description: 'The line width of the brackets.'},
    accent: {type: 'boolean', default: {kind: 'fixed', value: false}, usage: 'effective',
      description: 'Use the accent color. False uses the text color.'},
  },
} satisfies BuiltinDefinition);
