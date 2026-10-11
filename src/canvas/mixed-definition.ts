import type {BuiltinDefinition} from '../effects/definition.js';
import {freeze} from '../core/validation.js';

export const MIXED = freeze({oneRowLimit: 9, smallVariation: 0.14});
export const mixedDefinition = freeze({
  group: 'layout', id: 'mixed', name: 'Mixed sizes', autoSelect: false,
  description: 'Place characters at different sizes by script, with rotation from the seed and one or two rows.',
  conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
  constraints: [
    `Use one font. Remove whitespace and line breaks. Text longer than ${MIXED.oneRowLimit} characters uses two rows. Vertical text is unsupported.`,
    'Each code point becomes one item. Whitespace removal preserves original emphasis indices. Long text still uses two rows.',
    'Style.fontSize limits each glyph. Center subtitles, underlines, and offsets do not apply.',
    'The logical box excludes rotation. Style.track and Style.lead do not affect placement.',
  ],
  sources: ['src/canvas/mixed-definition.ts', 'src/canvas/mixed.ts'],
  evidence: ['docs/remotion/13-first-effect-batch.md'],
  parameterOrder: 'schema',
  parameters: {
    mode: {type: 'enum', values: ['line', 'stair', 'wave'], default: {kind: 'seeded'}, usage: 'effective',
      description: 'The vertical pattern within each row.'},
    rotAmp: {type: 'number', min: 0, max: 20, unit: 'degrees', default: {kind: 'seeded'}, usage: 'effective',
      description: 'The maximum rotation angle. The seed sets each character angle.'},
    smallK: {type: 'number', min: 0.25, max: 1, unit: 'scale', default: {kind: 'seeded'}, usage: 'effective',
      description: `The base size ratio for hiragana and other unmatched scripts. The seed adds up to ${MIXED.smallVariation}. Kanji, kana, ASCII letters and digits, and punctuation use their script-specific ratios.`},
    accentIdx: {type: 'number', min: 0, max: 9999, integer: true, unit: 'index', default: {kind: 'seeded'}, usage: 'effective',
      description: 'The character index after whitespace removal, modulo the character count. Kanji ignores this value. Explicit emphasis takes priority.'},
  },
  seededParams(random) {
    random.pick([0]); random.pick([0]); // Retain the discarded font-role draws.
    return {mode: random.pick(['line', 'stair', 'line', 'wave']), rotAmp: random.range(2, 10),
      smallK: random.range(0.42, 0.6), accentIdx: random.int(0, 20)};
  },
} satisfies BuiltinDefinition);
