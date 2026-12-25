import {centerDefinition} from '../canvas/center-definition.js';
import {mixedDefinition} from '../canvas/mixed-definition.js';
import {circularDefinitions, bracketsDefinition, kasumiDefinition, checkerStripDefinition} from './decor-definitions.js';
import {motionDefinitions} from './motion-definitions.js';
import {freeze} from '../core/validation.js';
import type {BuiltinDefinition} from './definition.js';

// The catalog order is retained separately from automatic candidate membership.
const motion = (id: string) => motionDefinitions.find(definition => definition.id === id)!;
export const builtinDefinitions: readonly BuiltinDefinition[] = freeze([
  centerDefinition, motion('pop'), motion('wipe'), motion('drift'), motion('breathe'),
  kasumiDefinition, checkerStripDefinition, mixedDefinition, motion('slideLeft'),
  motion('spin'), motion('fadeStagger'), motion('waveIn'), motion('shrink'), motion('scatter'), motion('jitter'),
  motion('wave'), motion('orbitSmall'), motion('dangle'), bracketsDefinition, ...circularDefinitions,
]);
