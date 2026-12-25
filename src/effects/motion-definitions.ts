import {freeze} from '../core/validation.js';
import type {BuiltinDefinition, ParameterDefinition} from './definition.js';

const percent = (value: number) => Number((value * 100).toPrecision(12));
export const MOTION = freeze({
  breatheSize: 0.035, breatheTrack: 0.03, breatheSizeHz: 0.9, breatheTrackHz: 0.6,
  slideStagger: 0.5, jitterHz: 24, jitterSize: 0.025, jitterThreshold: 0.2, jitterDegrees: 4,
  spinStagger: 0.4, spinDegrees: 200, spinStartScale: 0.15,
  fadeStagger: 0.62, fadeRise: 0.07, waveInSize: 0.66, waveInDegrees: 13,
  waveSpeed: 7, wavePhase: 0.75, waveSize: 0.07, waveDegrees: 5,
  orbitPeriod: 1.7, orbitSize: 0.05, orbitPhase: 0.9, holdThreshold: 0.01,
  dangleBaseHz: 0.5, dangleRangeHz: 0.28, dangleHarmonic: 2.7,
});
function motion(group: 'enter' | 'exit' | 'hold', id: string, name: string, description: string,
  constraints: readonly string[], maxAmount?: number): BuiltinDefinition {
  const parameters: Record<string, ParameterDefinition> = maxAmount === undefined ? {} : {
    amount: {type: 'number', min: 0, max: maxAmount, unit: 'scale', default: {kind: 'fixed', value: 1}, usage: 'effective',
      description: id === 'jitter'
        ? `The displacement multiplier. Zero disables motion. Rotation uses ${MOTION.jitterDegrees} degrees times hold strength, without this multiplier.`
        : 'The strength multiplier for displacement, radius, or angle. Zero disables motion. Time and seed phase stay fixed.'},
  };
  return freeze({group, id, name, description, constraints, parameters, parameterOrder: maxAmount === undefined ? 'input' : 'schema',
    autoSelect: ['pop', 'wipe', 'drift', 'breathe'].includes(id),
    conditions: ['A Cut inside JizuraScene', 'A loaded font and Canvas 2D'],
    sources: ['src/effects/motion-definitions.ts', 'src/effects/motion.ts',
      ...(['spin', 'fadeStagger', 'waveIn'].includes(id) ? ['src/effects/motion-enter.ts']
        : ['wave', 'orbitSmall', 'dangle'].includes(id) ? ['src/effects/motion-hold.ts'] : [])],
    evidence: ['docs/remotion/REFERENCE-EFFECTS.md'],
  });
}
const enterConstraints = [
  'Use the Cut enter duration to set speed. There are no public intensity or speed parameters.',
  'Glyph indices include spaces and continue across rows within each item. Each mixed item has one glyph, so items enter together.',
  'Enter motion runs before hold and exit motion. Vertical text and the old audio, ghost, and planner behavior are unsupported.',
];
const holdConstraints = [
  'Multiply hold strength by amount. This scales motion without changing time or seed phase.',
  'Each mixed item uses glyph index zero and its own item seed. Item and glyph rotation combine.',
  'Vertical text and the old audio, ghost, and planner behavior are unsupported.',
];
export const motionDefinitions = freeze([
  motion('enter', 'pop', 'Character pop', 'Reveal characters with a delay, scale overshoot, and a small seeded rotation.', enterConstraints),
  motion('enter', 'wipe', 'Text wipe', 'Reveal text with a horizontal clip and a moving bar. The seed sets the direction.',
    ['The moving bar is part of this effect. Use the Cut enter duration to set speed. There are no public parameters.']),
  motion('exit', 'drift', 'Fragment drift', 'Split characters into small fragments and scatter them in seeded directions until they disappear.',
    ['Use the Cut exit duration to set speed. There are no public parameters.', 'The renderer caches fragments. The logical box is not the exact visible boundary of the fragments.']),
  motion('hold', 'breathe', 'Breathing text', 'Change character size and spacing in continuous cycles during hold.',
    [`The size amplitude is ${percent(MOTION.breatheSize)}% at ${MOTION.breatheSizeHz} cycles per second. Spacing varies by ${MOTION.breatheTrack} em at ${MOTION.breatheTrackHz} cycles per second.`,
      'Hold strength scales both changes. There are no public amplitude or speed parameters. Enter motion measures text before these changes.']),
  motion('enter', 'slideLeft', 'Slide from left', 'Slide characters from the left with a delay and reveal their opacity.',
    [`The delay spans ${MOTION.slideStagger} of enter progress. Movement uses outQuint easing.`, ...enterConstraints]),
  motion('enter', 'spin', 'Character spin', 'Reveal characters with a delay, seeded rotation direction, scale, and opacity.',
    [`The delay spans ${MOTION.spinStagger} of enter progress. Rotation starts at ${MOTION.spinDegrees} degrees. Scale starts at ${MOTION.spinStartScale}. Movement uses outExpo easing.`, ...enterConstraints]),
  motion('enter', 'fadeStagger', 'Staggered fade', 'Fade characters in with a delay and a small upward movement.',
    [`The delay spans ${MOTION.fadeStagger} of enter progress. The rise starts at ${percent(MOTION.fadeRise)}% of the original font size. Opacity uses inOutSine easing.`, ...enterConstraints]),
  motion('enter', 'waveIn', 'Wave entrance', 'Follow an opacity front with vertical movement and rotation that fade to rest.',
    [`The starting wave amplitude is ${percent(MOTION.waveInSize)}% of the original font size. The rotation amplitude is ${MOTION.waveInDegrees} degrees.`, ...enterConstraints]),
  motion('exit', 'scatter', 'Scattering characters', 'Spin and enlarge each character as it accelerates away and fades out.',
    ['The seed sets the delay, direction and rotation of each character. Travel distance scales with canvas width.',
      'Use the Cut exit duration to set speed. There are no public parameters.']),
  motion('exit', 'shrink', 'Text shrink', 'Reduce size and spacing toward each item center, then fade with inCubic easing.',
    ['Each mixed item shrinks toward its own center. Items do not gather at the canvas center. Spacing becomes negative during exit.',
      'Use the Cut exit duration to set speed. There are no public parameters.']),
  motion('hold', 'jitter', 'Character jitter', `Use the seed and ${MOTION.jitterHz} steps per second to move characters by small amounts.`,
    [`Displacement is ${percent(MOTION.jitterSize)}% of font size times hold strength and amount. Motion stops below ${MOTION.jitterThreshold} px.`,
      'motionFps quantizes the evaluation time before the step is calculated. The step frequency comes from the frame clock.'], 4),
  motion('hold', 'wave', 'Character wave', 'Move and rotate characters in a continuous wave during hold.',
    [`The wave uses ${MOTION.waveSpeed} radians per second and ${MOTION.wavePhase} radians per glyph. Amplitudes are ${percent(MOTION.waveSize)}% of font size and ${MOTION.waveDegrees} degrees.`, ...holdConstraints], 2),
  motion('hold', 'orbitSmall', 'Small orbit', 'Move characters in small circles. The item seed sets the direction.',
    [`The period is ${MOTION.orbitPeriod} seconds. The radius is ${percent(MOTION.orbitSize)}% of font size times strength. Glyph phase is ${MOTION.orbitPhase} radians.`,
      `Motion stops when hold strength times amount is below ${MOTION.holdThreshold}.`, ...holdConstraints], 2),
  motion('hold', 'dangle', 'Dangling characters', 'Swing characters around their logical top edge with a seeded phase.',
    [`The seed sets frequency from ${MOTION.dangleBaseHz} to ${MOTION.dangleBaseHz + MOTION.dangleRangeHz} cycles per second. A second oscillation uses ${MOTION.dangleHarmonic} times that frequency.`,
      `Motion stops when hold strength times amount is below ${MOTION.holdThreshold}.`,
      'The pivot uses item.size and item.sy before exit shrink. This effect assumes horizontal text.', ...holdConstraints], 2),
]);
