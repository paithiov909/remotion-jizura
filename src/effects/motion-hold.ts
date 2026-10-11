// Explicit amount scales strength only; Cut-local time and seed phase stay fixed.
import {TAU, DEG, r} from './math.js';
import type {CharTransform} from './motion.js';
export function waveChar(i: number, size: number, seconds: number, k: number): CharTransform {
  if (k <= 0) return {};
  const ph = seconds * 7 + i * 0.75;
  return {dy: Math.sin(ph) * size * 0.07 * k, rot: Math.cos(ph) * 5 * k};
}
export function orbitSmallChar(seed: number, i: number, size: number, seconds: number, k: number): CharTransform {
  if (k < 0.01) return {};
  const dir = ((seed | 0) >>> 2) & 1 ? 1 : -1, ph = seconds * TAU / 1.7 * dir + i * 0.9, radius = size * 0.05 * k;
  return {dx: Math.cos(ph) * radius, dy: Math.sin(ph) * radius};
}
export function dangleChar(seed: number, i: number, size: number, sy: number, seconds: number, k: number): CharTransform {
  if (k < 0.01) return {};
  const w = TAU * (0.5 + 0.28 * r(seed | 0, i, 611)), ph = r(seed | 0, i, 612) * TAU;
  const th = (6.5 * Math.sin(w * seconds + ph) + 1.6 * Math.sin(w * 2.7 * seconds + ph * 2)) * k * DEG;
  const hh = size * sy / 2;
  return {dx: -hh * Math.sin(th), dy: hh * (Math.cos(th) - 1), rot: th / DEG};
}
