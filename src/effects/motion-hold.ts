// Explicit amount scales strength only; Cut-local time and seed phase stay fixed.
import {MOTION} from './motion-definitions.js';
import {TAU, DEG, r} from './math.js';
import type {CharTransform} from './motion.js';
export function waveChar(i: number, size: number, seconds: number, k: number): CharTransform {
  if (k <= 0) return {};
  const ph = seconds * MOTION.waveSpeed + i * MOTION.wavePhase;
  return {dy: Math.sin(ph) * size * MOTION.waveSize * k, rot: Math.cos(ph) * MOTION.waveDegrees * k};
}
export function orbitSmallChar(seed: number, i: number, size: number, seconds: number, k: number): CharTransform {
  if (k < MOTION.holdThreshold) return {};
  const dir = ((seed | 0) >>> 2) & 1 ? 1 : -1, ph = seconds * TAU / MOTION.orbitPeriod * dir + i * MOTION.orbitPhase, radius = size * MOTION.orbitSize * k;
  return {dx: Math.cos(ph) * radius, dy: Math.sin(ph) * radius};
}
export function dangleChar(seed: number, i: number, size: number, sy: number, seconds: number, k: number): CharTransform {
  if (k < MOTION.holdThreshold) return {};
  const w = TAU * (MOTION.dangleBaseHz + MOTION.dangleRangeHz * r(seed | 0, i, 611)), ph = r(seed | 0, i, 612) * TAU;
  const th = (6.5 * Math.sin(w * seconds + ph) + 1.6 * Math.sin(w * MOTION.dangleHarmonic * seconds + ph * 2)) * k * DEG;
  const hh = size * sy / 2;
  return {dx: -hh * Math.sin(th), dy: hh * (Math.cos(th) - 1), rot: th / DEG};
}
