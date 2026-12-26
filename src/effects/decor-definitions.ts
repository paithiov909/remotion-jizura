import type {BuiltinDefinition, ParameterDefinition} from './definition.js';
import {freeze} from '../core/validation.js';

export const BRACKETS = freeze({openSeconds: 0.35, heightPadding: 0.12, fallbackX0: 0.35, fallbackX1: 0.65, fallbackY0: 0.4, fallbackY1: 0.6});
export const KASUMI = freeze({baseBands: 2, bandModulo: 2});
export const CHECKER = freeze({variantModulo: 3, rows: [2, 3, 1], overlapAlpha: 0.35});
const seeded = {kind: 'seeded'} as const;
// All legacy shared fields remain accepted, including fields unused by kasumi.
export const sharedDecorParameters = freeze({
  n: {type: 'number', min: 1, max: 3, integer: true, unit: 'count', default: seeded, usage: 'effective', description: 'The inherited count selector.'},
  v: {type: 'number', min: 0, max: 5, integer: true, unit: 'index', default: seeded, usage: 'ignored', description: 'The shared variant selector.'},
  right: {type: 'boolean', default: seeded, usage: 'effective', description: 'The shared horizontal direction selector.'},
  low: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared vertical position selector.'},
  accent: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared accent color selector.'},
  corner: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared corner selector.'},
  big: {type: 'boolean', default: seeded, usage: 'ignored', description: 'The shared size selector.'},
  mode: {type: 'enum', values: ['count', 'index'], default: seeded, usage: 'ignored', description: 'The shared selection mode.'},
  from: {type: 'number', min: 0, max: 20, integer: true, unit: 'index', default: seeded, usage: 'ignored', description: 'The shared starting selector.'},
  to: {type: 'number', min: 30, max: 999, integer: true, unit: 'index', default: seeded, usage: 'ignored', description: 'The shared ending selector.'},
  r: {type: 'number', min: 0, max: 1, exclusiveMax: true, unit: 'fraction', default: seeded, usage: 'ignored', description: 'The shared random fraction.'},
} satisfies Record<string, ParameterDefinition>);
const kasumiParameters = Object.fromEntries(Object.entries(sharedDecorParameters).map(([key, field]) => [key, {
  ...field,
  description: key === 'n' ? `The band count is ${KASUMI.baseBands} + (n % ${KASUMI.bandModulo}).`
    : key === 'right' ? 'Reverse the movement direction of each band.' : `${field.description} Kasumi accepts this value but does not use it to draw.`,
}]));
export function sharedDecorSeededParams(random: Parameters<NonNullable<BuiltinDefinition['seededParams']>>[0]) {
  random.int(1, 1e9); // Retain the discarded shared decor seed draw.
  return {n: random.int(1, 3), right: random.chance(0.5), low: random.chance(0.5), accent: random.chance(0.4),
    corner: random.chance(0.5), big: random.chance(0.4), mode: random.pick(['count', 'index']),
    from: random.int(0, 20), to: random.int(30, 999), v: random.int(0, 5), r: random()};
}
export const kasumiDefinition = freeze({
  group: 'decor', id: 'kasumi', name: 'Mist bands', autoSelect: true, layer: 'back',
  description: 'Open rounded bands behind the text, then drift them slowly.',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: ['The fixed palette can appear dark. Opacity and contrast depend on the other effects and colors.'],
  sources: ['src/effects/decor-definitions.ts', 'src/effects/decor.ts'],
  evidence: ['docs/remotion/06-effect-port.md', 'docs/remotion/08-review-workbench.md'],
  parameterOrder: 'input',
  parameters: kasumiParameters,
  seededParams: sharedDecorSeededParams,
} satisfies BuiltinDefinition);
export const bracketsDefinition = freeze({
  group: 'decor', id: 'brackets', name: 'Corner brackets', autoSelect: false, layer: 'front',
  description: `Open brackets at the four corners of the current text box over ${BRACKETS.openSeconds} seconds. Close them during exit.`,
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: [`Draw on the front layer. A null box uses canvas width ${BRACKETS.fallbackX0} to ${BRACKETS.fallbackX1} and height ${BRACKETS.fallbackY0} to ${BRACKETS.fallbackY1}.`,
    'The logical box excludes exact visible boundaries after rotation, clipping, or fragment motion.',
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

const checkerDescriptions: Record<string, string> = {
  v: `The pattern is v % ${CHECKER.variantModulo}. Patterns 0, 1, and 2 use ${CHECKER.rows.join(', ')} rows. Pattern 1 tapers. Pattern 2 adds edge lines.`,
  right: 'Prefer right corners and reverse the movement direction. The effect tries other corners if the text box overlaps.',
  low: 'Prefer bottom corners. The effect tries other corners if the text box overlaps.',
  accent: 'Use the accent color. False uses the text color. This effect does not apply a contrast fallback.',
};
export const checkerStripDefinition = freeze({
  group: 'decor', id: 'checkerStrip', name: 'Checker strip', autoSelect: true, layer: 'front',
  description: 'Move a checker strip through a corner outside the current text box when space permits.',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: [
    `If every corner overlaps, use the corner with the least overlap and multiply opacity by ${CHECKER.overlapAlpha}.`,
    'The strip can touch the canvas edge or overlap text. The logical box excludes exact rotated, clipped, and fragment boundaries.',
    'Use the current text box, or the static box when it is null. This effect does not keep box history.',
  ],
  sources: ['src/effects/decor-definitions.ts', 'src/effects/decor.ts'],
  evidence: ['docs/remotion/06-effect-port.md', 'docs/remotion/REFERENCE-EFFECTS.md'],
  parameterOrder: 'input',
  parameters: Object.fromEntries(Object.entries(sharedDecorParameters).map(([key, field]) => [key, {
    ...field, ...(key === 'r' ? {integer: false} : {}), usage: key in checkerDescriptions ? 'effective' : 'ignored',
    description: checkerDescriptions[key] ?? `${field.description} Checker strip accepts this inherited value but does not use it to draw.`,
  }])),
  seededParams: sharedDecorSeededParams,
} satisfies BuiltinDefinition);

const circularDecor = {
  group: 'decor', autoSelect: false, layer: 'front', parameterOrder: 'schema',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  sources: ['src/effects/decor-definitions.ts', 'src/effects/decor.ts'],
  evidence: ['docs/remotion/REFERENCE-EFFECTS.md'],
} as const;
const cornerDecor = {
  ...circularDecor,
  constraints: ['Other corners are tried to avoid the text. The mark dims if every corner overlaps.'],
  parameters: {
    right: {type: 'boolean', default: {kind: 'fixed', value: true}, usage: 'effective', description: 'Prefer the right side.'},
    low: {type: 'boolean', default: {kind: 'fixed', value: false}, usage: 'effective', description: 'Prefer the lower half.'},
  },
} as const;
export const circularDefinitions = freeze<BuiltinDefinition[]>([
  {...circularDecor, id: 'rings', name: 'Orbital rings',
    description: 'Trace arcs around the text with bright markers moving in alternating directions.',
    constraints: ['The radius is limited by the shorter canvas side. Arcs can cross long lines of text.'],
    parameters: {n: {type: 'number', min: 1, max: 4, integer: true, unit: 'count', default: {kind: 'fixed', value: 2},
      usage: 'effective', description: 'Number of rotating arcs.'}}},
  {...cornerDecor, id: 'reticle', name: 'Target lock',
    description: 'Contract a segmented sight around a fixed point while its outer markers turn in reverse.'},
  {...cornerDecor, id: 'radar', name: 'Radar sweep',
    description: 'Sweep a beam around a circular grid. Seeded dots glow and fade as the beam passes.'},
  {...circularDecor, id: 'starfield', layer: 'back', name: 'Star field',
    sources: ['src/effects/decor-definitions.ts', 'src/effects/background.ts', 'src/canvas/effect-frame.ts'],
    description: 'Drift through three layers of twinkling stars with an occasional shooting star.',
    constraints: ['The sky stays in screen space and restarts with each Cut.'],
    parameters: {
      speed: {type: 'number', min: 0.25, max: 3, unit: 'ratio', default: {kind: 'fixed', value: 1},
        usage: 'effective', description: 'Playback speed of the entire sky.'},
      shoot: {...cornerDecor.parameters.right, description: 'Send a shooting star across the upper sky every three seconds.'},
    }},
  {...circularDecor, id: 'seigaiha', layer: 'back', name: 'Seigaiha waves',
    description: 'Drift staggered rows of nested wave crests behind the text.',
    constraints: ['The pattern stays in screen space and restarts with each Cut.'],
    parameters: {right: {...cornerDecor.parameters.right, description: 'Move the waves to the right.'}}},
  {...circularDecor, id: 'pushIn', layer: 'back', name: 'Slow push-in',
    sources: ['src/effects/decor-definitions.ts', 'src/effects/camera.ts', 'src/canvas/effect-frame.ts'],
    description: 'Gradually enlarge the text and decorations around the center of the frame.',
    constraints: ['The wave background stays fixed in screen space. Large zooms can crop text.'],
    parameters: {zoom: {type: 'number', min: 1, max: 2, unit: 'ratio', default: {kind: 'fixed', value: 1.021},
      usage: 'effective', description: 'Final scale relative to the first frame. A single frame keeps its original size.'}}},
  {...circularDecor, id: 'handheld', layer: 'back', name: 'Handheld camera',
    sources: ['src/effects/decor-definitions.ts', 'src/effects/camera.ts', 'src/canvas/effect-frame.ts'],
    description: 'Combine slow drift and small tremors to move and tilt text and decorations together.',
    constraints: ['The background stays in screen space. Leave room around the text for movement.'],
    parameters: {
      amount: {type: 'number', min: 0, max: 3, unit: 'ratio', default: {kind: 'fixed', value: 1},
        usage: 'effective', description: 'Strength of the shake, tilt and slight enlargement. Zero disables all three.'},
      speed: {type: 'number', min: 0.25, max: 3, unit: 'ratio', default: {kind: 'fixed', value: 1},
        usage: 'effective', description: 'Playback speed of the seeded camera movement.'},
    }},
  {...circularDecor, id: 'cropMarks', name: 'Crop marks',
    description: 'Draw double trim lines clockwise around the text, followed by registration crosses.',
    constraints: ['The marks follow the text bounds and can overlap text near the frame edges.'],
    parameters: {
      big: {...cornerDecor.parameters.right, description: 'Add circles and show crosses on all four sides.'},
      accent: {...cornerDecor.parameters.right, description: 'Use the accent color for registration marks when contrast allows.'},
    }},
] satisfies BuiltinDefinition[]);
