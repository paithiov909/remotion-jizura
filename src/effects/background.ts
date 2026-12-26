import {DEFAULT_PALETTE, type ResolvedStyle} from '../core/style.js';
import {drawSeigaiha} from './decor.js';

export type BackgroundFrame = {
  width: number; height: number; seconds: number; seed: number;
  palette: Partial<ResolvedStyle['palette']>;
};
export type BackgroundPattern = {id: 'seigaiha'; right: boolean};

/** Overlay one pattern without clearing or painting a base color. The caller owns the clock. */
export function drawBackground(ctx: CanvasRenderingContext2D, frame: BackgroundFrame, pattern: BackgroundPattern) {
  const {width: W, height: H, seconds: lt, seed, palette} = frame;
  if (![W, H, lt, seed].every(Number.isFinite) || W <= 0 || H <= 0) throw new RangeError('Invalid background frame');
  const sc = {...DEFAULT_PALETTE, ...palette};
  ctx.save();
  try {
    drawSeigaiha({W, H, lt, sc, ctx, ltb: lt, pOut: 0, pass: 'main'}, pattern.right);
  } finally {ctx.restore();}
}
