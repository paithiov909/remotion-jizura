import {DEFAULT_PALETTE, type ResolvedStyle} from '../core/style.js';
import {r} from './math.js';
import type {StarfieldParams} from '../types.js';
import {drawSeigaiha} from './decor.js';

export type BackgroundFrame = {
  width: number; height: number; seconds: number; seed: number;
  palette: Partial<ResolvedStyle['palette']>;
};
export type BackgroundPattern = {id: 'seigaiha'; right: boolean} | ({id: 'starfield'} & StarfieldParams);

/** Overlay one pattern without clearing or painting a base color. The caller owns the clock. */
export function drawBackground(ctx: CanvasRenderingContext2D, frame: BackgroundFrame, pattern: BackgroundPattern) {
  const {width: W, height: H, seconds: lt, seed, palette} = frame;
  if (![W, H, lt, seed].every(Number.isFinite) || W <= 0 || H <= 0) throw new RangeError('Invalid background frame');
  const sc = {...DEFAULT_PALETTE, ...palette};
  ctx.save();
  try {
    if (pattern.id === 'starfield') return drawStars(ctx, frame, pattern, sc);
    drawSeigaiha({W, H, lt, sc, ctx, ltb: lt, pOut: 0, pass: 'main'}, pattern.right);
  } finally {ctx.restore();}
}

function drawStars(ctx: CanvasRenderingContext2D, frame: BackgroundFrame, {speed, shoot}: StarfieldParams,
  palette: ResolvedStyle['palette']) {
  const {width, height, seed, seconds} = frame;
  const t = seconds * speed;
  if (!Number.isFinite(t) || speed < 0.25 || speed > 3) throw new RangeError('Invalid sky speed');
  const unit = Math.min(width, height);
  const layers = [[90, 0.0013, 0.006], [46, 0.002, 0.018], [18, 0.0032, 0.045]];
  layers.forEach(([count, size, velocity], layer) => {
    ctx.fillStyle = layer === 1 ? palette.accent : palette.fg;
    for (let i = 0; i < count; i++) {
      const phase = t * (1.1 + 2.6 * r(seed, layer, i, 1)) + i * 1.7;
      const glow = 0.5 + 0.5 * Math.sin(phase);
      const radius = unit * size * (0.6 + 0.8 * r(seed, layer, i, 2));
      const offset = r(seed, layer, i, 3) + t * velocity * unit / width;
      const x = ((offset - Math.floor(offset)) * 1.1 - 0.05) * width;
      const y = height * r(seed, layer, i, 4);
      ctx.globalAlpha = (0.45 + layer * 0.2) * (0.45 + 0.55 * glow);
      ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
      if (layer === 2 && i % 2 === 0) {
        const arm = radius * (2 + 4 * glow), line = Math.max(0.6, radius * 0.3);
        ctx.globalAlpha *= 0.6;
        ctx.fillRect(x - arm, y - line / 2, arm * 2, line);
        ctx.fillRect(x - line / 2, y - arm, line, arm * 2);
      }
    }
  });
  const cycle = Math.floor(t / 3), progress = (t - cycle * 3 - 0.25) / 0.8;
  if (!shoot || progress <= 0 || progress >= 1) return;
  const x = width * (0.92 - progress * 0.78);
  const y = height * (0.05 + 0.1 * r(seed, cycle) + progress * 0.25);
  ctx.translate(x, y);
  ctx.rotate(Math.atan2(-height * 0.25, width * 0.78));
  const length = unit * 0.25;
  const tail = ctx.createLinearGradient(0, 0, length, 0);
  tail.addColorStop(0, palette.fg);
  tail.addColorStop(1, 'transparent');
  ctx.fillStyle = tail;
  ctx.globalAlpha = Math.sin(progress * Math.PI);
  ctx.fillRect(0, -unit * 0.002, length, unit * 0.004);
}
