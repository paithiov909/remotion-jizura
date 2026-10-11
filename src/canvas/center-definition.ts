import type {BuiltinDefinition} from '../effects/definition.js';
import {freeze} from '../core/validation.js';

export const CENTER = freeze({portraitLineLimit: 5, landscapeLineLimit: 11});
export const centerDefinition = freeze({
  group: 'layout', id: 'center', name: 'Centered text', autoSelect: true,
  description: 'Measure and fit lyric lines at the canvas center. Split long lines while preserving explicit line breaks.',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: [
    `The line target is ${CENTER.portraitLineLimit} characters on a portrait canvas and ${CENTER.landscapeLineLimit} otherwise. Latin text splits at word boundaries.`,
    'Fit includes sx and the Style.fontSize limit. Explicit params.track takes priority over Style.track, then the seeded track.',
    'Subtitles, underlines, and accent color belong to this layout. Subtitles appear only when lineText differs from text.',
    'Omitted parameters use the seed even when motion is null. Use explicit parameters for a fixed layout. Vertical text is unsupported.',
  ],
  sources: ['src/canvas/center-definition.ts', 'src/canvas/center.ts'],
  evidence: ['docs/remotion/06-effect-port.md', 'docs/remotion/REFERENCE-EFFECTS.md'],
  parameterOrder: 'input',
  parameters: {
    sx: {type: 'number', integer: false, min: 0.25, max: 4, unit: 'scale', default: {kind: 'seeded'}, usage: 'effective', description: 'The horizontal scale of the text.'},
    track: {type: 'number', integer: false, min: 0, max: 1, unit: 'em', default: {kind: 'seeded'}, usage: 'effective', description: 'The gap between characters, relative to the font size.'},
    ox: {type: 'number', integer: false, min: -0.25, max: 0.25, unit: 'canvas width', default: {kind: 'seeded'}, usage: 'effective', description: 'The horizontal offset from the canvas center.'},
    oy: {type: 'number', integer: false, min: -0.25, max: 0.25, unit: 'canvas height', default: {kind: 'seeded'}, usage: 'effective', description: 'The vertical offset from the canvas center.'},
    sub: {type: 'boolean', default: {kind: 'seeded'}, usage: 'effective', description: 'Show the original line as a subtitle when lineText differs from text.'},
    under: {type: 'boolean', default: {kind: 'seeded'}, usage: 'effective', description: 'Draw an underline below the body text.'},
    accent: {type: 'boolean', default: {kind: 'seeded'}, usage: 'effective', description: 'Use the accent color for body text. Explicit emphasis takes priority.'},
  },
  seededParams(random) {
    random.chance(0.7); random.pick([0]); // Retain the discarded font-role draws.
    return {sx: random.pick([1, 1, 1, 1.25, 1.45, 0.78]), track: random.range(0.02, 0.14),
      sub: random.chance(0.45), under: random.chance(0.3), accent: random.chance(0.18),
      ox: random.range(-0.05, 0.05), oy: random.range(-0.06, 0.06)};
  },
} satisfies BuiltinDefinition);
