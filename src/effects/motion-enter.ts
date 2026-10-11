// Explicit-only enter formulas; glyph indices include spaces across all rows.
import {MOTION} from './motion-definitions.js';
import {E, clamp, lerp, r} from './math.js';
import type {CharTransform} from './motion.js';
const order = (i: number, n: number) => n > 1 ? i / (n - 1) : 0;
export function spinChar(seed: number, i: number, n: number, p: number): CharTransform {
  const q = clamp((p - order(i, n) * MOTION.spinStagger) / 0.6);
  if (q <= 0) return {hide: true};
  const e = E.outExpo(q);
  return {rot: (1 - e) * (r(seed | 0, i) > 0.5 ? 1 : -1) * MOTION.spinDegrees, s: lerp(MOTION.spinStartScale, 1, e), a: Math.min(1, q * 3)};
}
export function fadeStaggerChar(i: number, n: number, p: number, size: number): CharTransform {
  const q = clamp((p - order(i, n) * MOTION.fadeStagger) / (1 - MOTION.fadeStagger));
  return q <= 0 ? {hide: true} : q >= 1 ? {} : {a: (1 - Math.cos(Math.PI * q)) / 2, dy: (1 - E.outCubic(q)) * size * MOTION.fadeRise};
}
export function waveInChar(i: number, n: number, p: number, size: number): CharTransform {
  const a = clamp(p * 2.4 - order(i, n) * 1.3);
  if (a <= 0) return {hide: true};
  const damp = Math.pow(1 - p, 1.6), ph = p * 3.6 * Math.PI - i * 0.8;
  return {dy: -Math.sin(ph) * size * MOTION.waveInSize * damp, rot: Math.cos(ph) * MOTION.waveInDegrees * damp, a};
}
