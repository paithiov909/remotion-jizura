// Built-in Canvas decorations and shared drawing helpers.
import type {Box} from '../canvas/geometry.js';
import type {ResolvedStyle} from '../core/style.js';
import {E, clamp, r, contrast, lum, lerp} from './math.js';
import {BRACKETS, KASUMI, CHECKER} from './decor-definitions.js';
type Point = [number, number];
export type DecorBag = {big?: boolean; seed: number; n: number; v: number; right: boolean; low: boolean; accent: boolean; pad?: number; stroke?: number};
export type DecorEnv = {W: number; H: number; sc: ResolvedStyle['palette']; ctx: CanvasRenderingContext2D; lt: number; ltb: number; pOut: number; pass: 'main'};
const U = (env: DecorEnv) => Math.min(env.W, env.H) / 1080;
const MG = (env: DecorEnv) => Math.round(Math.min(env.W, env.H) * 0.05);
const outE = (env: DecorEnv) => 1 - E.inCubic(env.pOut);
const dark = (env: DecorEnv) => lum(env.sc.bg) < 0.5;
const ACC = (env: DecorEnv) => contrast(env.sc.accent, env.sc.bg) >= 1.5 ? env.sc.accent : env.sc.fg;
// Stateless clamp: caller chooses current-frame box or immutable static fallback.
const getBB = (env: DecorEnv, bb: Box): Box => {
  const x0 = Math.max(bb.x0, -env.W * 0.1), x1 = Math.min(bb.x1, env.W * 1.1);
  const y0 = Math.max(bb.y0, -env.H * 0.1), y1 = Math.min(bb.y1, env.H * 1.1);
  return {...bb, x0: x1 > x0 ? x0 : bb.x0, x1: x1 > x0 ? x1 : bb.x1, y0: y1 > y0 ? y0 : bb.y0, y1: y1 > y0 ? y1 : bb.y1};
};
const hitBB = (x0: number, y0: number, x1: number, y1: number, bb: Box, pad = 0) => !(x1 < bb.x0 - pad || x0 > bb.x1 + pad || y1 < bb.y0 - pad || y0 > bb.y1 + pad);
function cornerSpot(env: DecorEnv, bb: Box, w: number, h: number, P: DecorBag, mk = 1) {
  const { W, H } = env, m = MG(env) * mk;
  const sx0 = P.right ? 1 : -1, sy0 = P.low ? 1 : -1;
  const order = [[sx0, sy0], [-sx0, sy0], [sx0, -sy0], [-sx0, -sy0]];
  let best: {x: number; y: number; cx: number; cy: number; ok: boolean; sx: number; sy: number} | null = null, bestA = 1e18;
  for (const [sx, sy] of order) {
    const X = sx > 0 ? W - m - w : m, Y = sy > 0 ? H - m - h : m;
    if (!hitBB(X, Y, X + w, Y + h, bb, 8)) return { x: X, y: Y, cx: X + w / 2, cy: Y + h / 2, ok: true, sx, sy };
    const ov = Math.max(0, Math.min(X + w, bb.x1) - Math.max(X, bb.x0)) * Math.max(0, Math.min(Y + h, bb.y1) - Math.max(Y, bb.y0));
    if (ov < bestA) { bestA = ov; best = { x: X, y: Y, cx: X + w / 2, cy: Y + h / 2, ok: false, sx, sy }; }
  }
  return best!;
}

function stroke(env: DecorEnv, pts: Point[], c: string, lw: number, a = 1) {
  if (a <= 0.003 || pts.length < 2) return;
  const ctx = env.ctx; ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = c; ctx.lineWidth = lw;
  ctx.lineCap = 'butt'; ctx.lineJoin = 'miter'; ctx.beginPath(); ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(...pts[i]); ctx.stroke(); ctx.globalAlpha = 1;
}
function segs(env: DecorEnv, list: number[][], c: string, lw: number, a = 1) {
  if (a <= 0.003 || !list.length) return; const ctx = env.ctx;
  ctx.globalAlpha = Math.min(1, a); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'butt'; ctx.beginPath();
  for (const s of list) {ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]);} ctx.stroke(); ctx.globalAlpha = 1;
}
function rects(env: DecorEnv, list: number[][], c: string, a = 1) {
  if (a <= 0.003 || !list.length) return; const ctx = env.ctx;
  ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = c; ctx.beginPath();
  for (const r of list) if (r[2] > 0 && r[3] > 0) ctx.rect(r[0], r[1], r[2], r[3]); ctx.fill(); ctx.globalAlpha = 1;
}
function rrPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function part(pts: Point[], e0: number, e1: number): Point[] {
  e0 = clamp(e0); e1 = clamp(e1);
  if (e1 <= e0 || pts.length < 2) return [];
  const d: number[] = [0];
  for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = d[d.length - 1]; if (L <= 0) return [];
  const A = e0 * L, B = e1 * L;
  const at = (s: number): Point => { let i = 1; while (i < d.length - 1 && d[i] < s) i++; const k = (s - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]); return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * clamp(k), pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * clamp(k)]; };
  const out: Point[] = [at(A)];
  for (let i = 1; i < pts.length - 1; i++) if (d[i] > A && d[i] < B) out.push(pts[i]);
  out.push(at(B));
  return out;
}
export function drawCheckerStrip(env: DecorEnv, bb0: Box, P: DecorBag) {
  if (env.pass !== 'main') return;
  const bb = getBB(env, bb0), { W, sc } = env, u = U(env);
  const o = outE(env); if (o <= 0.003 || env.lt < 0) return;
  const v = (P.v | 0) % CHECKER.variantModulo, rows = CHECKER.rows[v];
  const c = clamp(Math.min(W, env.H) * 0.016, 10 * u, 18 * u), L = Math.min(W * 0.32, 400 * u), h = rows * c;
  const sp = cornerSpot(env, bb, L, h + (v === 2 ? 10 * u : 0), P, 1);
  const a = o * (sp.ok ? 1 : CHECKER.overlapAlpha), x0 = sp.x, y0 = sp.y + (v === 2 ? 5 * u : 0);
  const e = E.outExpo(clamp(env.lt / 0.55)), vis = L * e, off = (env.ltb * c * 1.6 * (P.right ? -1 : 1)) % (2 * c);
  const list: number[][] = [];
  for (let j = 0; j < rows; j++) for (let i = -2; i * c < L + 2 * c; i++) {
    if ((i + j) % 2 !== 0) continue;
    let x = x0 + i * c + off, w = c;
    const k = v === 1 ? clamp(1 - (i * c) / L * 0.95) : 1;
    const cw = w * k, ch = c * k, cx0 = x + (w - cw) / 2;
    const xa = Math.max(cx0, x0), xb = Math.min(cx0 + cw, x0 + vis);
    if (xb <= xa) continue;
    list.push([xa, y0 + j * c + (c - ch) / 2, xb - xa, ch]);
  }
  rects(env, list, P.accent ? sc.accent : sc.fg, 0.9 * a);
  if (v === 2) { const lw = Math.max(1, u); segs(env, [[x0, y0 - 5 * u, x0 + vis, y0 - 5 * u], [x0, y0 + h + 5 * u, x0 + vis, y0 + h + 5 * u]], sc.fg, lw, 0.8 * a); }
}
export function drawKasumi(env: DecorEnv, bb: Box, P: DecorBag) {
  if (env.pass !== 'main' || env.lt < 0) return;
  const { W, H, sc, ctx } = env, u = U(env);
  const o = outE(env); if (o <= 0.003) return;
  const n = KASUMI.baseBands + ((P.n | 0) % KASUMI.bandModulo), hb = clamp(Math.min(W, H) * 0.046, 28 * u, 58 * u);
  const fill = sc.dim, line = ACC(env), dk = dark(env);
  const fa = (dk ? 0.9 : 0.75) * o;
  for (let k = 0; k < n; k++) {
    const random = (i: number) => r(P.seed, k, i);
    const dir = (k + (P.right ? 1 : 0)) % 2 ? 1 : -1;
    const e = E.outCubic(clamp((env.lt - k * 0.12) / 0.8));
    const Lm = W * (0.34 + random(1) * 0.22), yc = H * ((k + 0.5) / n) + (random(2) - 0.5) * H * 0.16;
    const xc = W * (0.5 + dir * (0.2 + random(3) * 0.18)) + dir * (1 - e) * W * 0.25 + dir * env.ltb * 7 * u;
    const Lu = Lm * (0.45 + random(4) * 0.2), xu = xc + (random(5) < 0.5 ? -1 : 1) * Lm * 0.22, hu = hb * 0.8;
    const Ld = Lm * (0.3 + random(6) * 0.2), xd = xc - (xu - xc) * 0.8;
    ctx.save(); ctx.globalAlpha = fa * e; ctx.fillStyle = fill; ctx.beginPath();
    rrPath(ctx, xc - Lm / 2, yc - hb / 2, Lm, hb, hb / 2);
    rrPath(ctx, xu - Lu / 2, yc - hb / 2 - hu + 1, Lu, hu + 2, hu / 2);
    if (random(7) < 0.6) rrPath(ctx, xd - Ld / 2, yc + hb / 2 - 1, Ld, hu * 0.85 + 2, hu * 0.42);
    ctx.fill(); ctx.restore();
    const lw = Math.max(1, 1.2 * u), la = 0.75 * o * e;
    const tl: Point[] = [[xu - Lu / 2 + hu / 2, yc - hb / 2 - hu + 1], [xu + Lu / 2 - hu / 2, yc - hb / 2 - hu + 1]];
    stroke(env, part(tl, 0, E.inOutCubic(clamp((env.lt - 0.3 - k * 0.12) / 0.6))), line, lw, la);
    stroke(env, part([[xc + Lm / 2 - hb / 2, yc + hb / 2], [xc - Lm / 2 + hb / 2, yc + hb / 2]], 0, E.inOutCubic(clamp((env.lt - 0.4 - k * 0.12) / 0.6))), line, lw, la * 0.7);
  }
}

// The new brackets uses the current box, or the original central fallback on null.
// No frame-history cache or static-geometry fallback is used by this effect.
export function bracketGeometry(env: Pick<DecorEnv, 'W' | 'H' | 'lt' | 'pOut'>, box: Box | null, padBase: number) {
  const bb = box ?? {x0: env.W * BRACKETS.fallbackX0, x1: env.W * BRACKETS.fallbackX1, y0: env.H * BRACKETS.fallbackY0, y1: env.H * BRACKETS.fallbackY1};
  const e = E.outExpo(clamp(env.lt / BRACKETS.openSeconds)) * (1 - E.inCubic(env.pOut));
  const pad = padBase + (bb.y1 - bb.y0) * BRACKETS.heightPadding;
  const x0 = bb.x0 - pad, x1 = bb.x1 + pad, y0 = bb.y0 - pad, y1 = bb.y1 + pad;
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, L = Math.min(x1 - x0, y1 - y0) * 0.16 + 8;
  const X0 = lerp(cx, x0, e), X1 = lerp(cx, x1, e), Y0 = lerp(cy, y0, e), Y1 = lerp(cy, y1, e);
  return {e, pad, L, corners: [[[X0, Y0 + L], [X0, Y0], [X0 + L, Y0]], [[X1 - L, Y0], [X1, Y0], [X1, Y0 + L]],
    [[X0, Y1 - L], [X0, Y1], [X0 + L, Y1]], [[X1 - L, Y1], [X1, Y1], [X1, Y1 - L]]]};
}
export function drawBrackets(env: DecorEnv, box: Box | null, p: DecorBag): void {
  const geo = bracketGeometry(env, box, p.pad as number); if (geo.e <= 0) return;
  const ctx = env.ctx; ctx.strokeStyle = p.accent ? env.sc.accent : env.sc.fg; ctx.lineWidth = p.stroke as number;
  ctx.lineJoin = 'miter'; ctx.lineCap = 'butt';
  for (const points of geo.corners) {ctx.beginPath(); ctx.moveTo(points[0][0], points[0][1]); for (const [x, y] of points.slice(1)) ctx.lineTo(x, y); ctx.stroke();}
}

const turn = 2 * Math.PI;
function arc(env: DecorEnv, x: number, y: number, radius: number, start: number, length: number, color: string, alpha: number, width: number) {
  const {ctx} = env;
  ctx.beginPath();
  ctx.arc(x, y, radius, start, start + length);
  ctx.globalAlpha = alpha;
  if (width === 0) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}
export function drawRings(env: DecorEnv, bb: Box, p: Pick<DecorBag, 'seed' | 'n'>) {
  const {W, H, lt, sc} = env;
  const open = E.outExpo(lt / 0.5) * outE(env);
  if (open <= 0) return;
  const x = (bb.x0 + bb.x1) / 2, y = (bb.y0 + bb.y1) / 2;
  const side = Math.min(W, H), gap = side * 0.053;
  const inner = Math.min(Math.max(bb.x1 - bb.x0, bb.y1 - bb.y0) * 0.55 + side * 0.05, side * 0.45 - (p.n - 1) * gap);
  for (let k = 0; k < p.n; k++) {
    const radius = inner + k * gap;
    const angle = turn * (r(p.seed, k, 2) + lt * (k % 2 ? -14 : 10) / 360);
    const span = turn * open * (0.55 + 0.45 * r(p.seed, k, 3));
    arc(env, x, y, radius, angle, span, sc.fg, 0.65 * open, Math.max(1, 2 * U(env)));
    const marker = angle + Math.min(span, turn / 9);
    arc(env, x + radius * Math.cos(marker), y + radius * Math.sin(marker), Math.max(3, 7 * U(env)), 0, turn, ACC(env), open, 0);
  }
}

export function drawScope(env: DecorEnv, bb: Box, p: DecorBag, id: 'radar' | 'reticle') {
  const {lt, sc} = env;
  if (lt <= 0 || outE(env) <= 0) return;
  const size = Math.min(env.W, env.H) * 0.105;
  const spot = cornerSpot(env, getBB(env, bb), size * 2.4, size * 2.4, p);
  const {cx: x, cy: y} = spot;
  const opacity = outE(env) * (spot.ok ? 1 : 0.35) * clamp(lt / 0.12);
  const width = Math.max(1, U(env) * 1.8), accent = ACC(env);
  const phase = r(p.seed, 0, 4) * turn;
  const point = (angle: number, radius: number): Point => [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
  const line = (angle: number, a: number, b: number, color: string, alpha: number) =>
    stroke(env, [point(angle, a), point(angle, b)], color, width, opacity * alpha);
  if (id === 'reticle') {
    const lock = E.outExpo(lt / 0.6);
    const radius = size * (1.5 - 0.72 * lock);
    const spin = phase + turn * ((1 - lock) * 140 + lt * 16) / 360;
    for (let k = 0; k < 4; k++) {
      const angle = k * turn / 4;
      arc(env, x, y, radius, spin + angle, turn * 0.155, sc.fg, opacity, width * 1.6);
      line(angle, radius * 0.74, radius * 1.16, sc.fg, 0.9);
    }
    arc(env, x, y, radius * 0.62, -turn / 4, turn * lock, sc.fg, opacity * 0.5, width);
    for (let k = 0; k < 3; k++) {
      const angle = phase + turn * (k / 3 - lt / 12);
      stroke(env, [point(angle - 0.09, radius * 1.42), point(angle, radius * 1.22), point(angle + 0.09, radius * 1.42)], accent, width * 2, opacity);
    }
    arc(env, x, y, width * 2.5, 0, turn, accent, opacity, 0);
    return;
  }
  const radius = size * E.outExpo(lt / 0.5);
  for (const scale of [1, 2 / 3, 1 / 3]) arc(env, x, y, radius * scale, 0, turn, sc.fg, opacity * 0.45, width);
  for (let k = 0; k < 36; k++) line(turn * k / 36, k % 9 ? radius : 0, radius * (k % 3 ? 1.05 : 1.12), sc.fg, 0.55);
  const sweep = phase + turn * lt / 2.4;
  for (let k = 14; k >= 0; k--) line(sweep - k * 0.055, 0, radius, accent, k ? 0.35 * (1 - k / 15) : 1);
  for (let i = 0; i < 6; i++) {
    const angle = r(p.seed, i, 1) * turn;
    const elapsed = ((sweep - angle) % turn + turn) % turn;
    const glow = Math.exp(-elapsed / 1.22);
    const [px, py] = point(angle, radius * (0.2 + 0.7 * r(p.seed, i, 2)));
    arc(env, px, py, width * (1.5 + 1.8 * glow), 0, turn, sc.fg, opacity * glow, 0);
  }
}

// End each arc where it meets the next row, without erasing the Scene fill.
export function drawSeigaiha(env: DecorEnv, right: boolean) {
  const {W, H, ctx, lt} = env;
  const radius = Math.max(4, Math.min(W, H) * 0.09);
  const drift = (right ? 1 : -1) * ((lt * 0.45) % 2);
  const distance = Math.hypot(1, 0.5);
  ctx.strokeStyle = ACC(env);
  ctx.globalAlpha = 0.23;
  ctx.lineWidth = Math.max(1, radius * 0.055);
  ctx.beginPath();
  for (const scale of [0.25, 0.5, 0.75, 1]) {
    const intersection = (scale ** 2 + distance ** 2 - 1) / (2 * scale * distance);
    const half = Math.atan2(1, -0.5) - Math.acos(intersection);
    const start = -Math.PI / 2 - half, end = -Math.PI / 2 + half;
    const r = scale * radius;
    for (let row = 0; row <= 2 * H / radius + 2; row++) {
      const y = row * radius / 2;
      for (let i = -2; i <= W / (2 * radius) + 2; i++) {
        const x = (2 * i + (row & 1) + drift) * radius;
        ctx.moveTo(x + r * Math.cos(start), y + r * Math.sin(start));
        ctx.arc(x, y, r, start, end);
      }
    }
  }
  ctx.stroke();
}

export function drawCropMarks(env: DecorEnv, box: Box, big: boolean, accent: boolean) {
  const opacity = outE(env);
  if (opacity <= 0.003) return;
  const {W, H, lt, sc} = env, u = U(env), bb = getBB(env, box);
  const w = bb.x1 - bb.x0, h = bb.y1 - bb.y0, short = Math.min(w, h);
  const pad = 19 * u + short * 0.08, gap = 8 * u, length = 26 * u + short * 0.05;
  const margin = gap + length + u, line = Math.max(1, u);
  const left = Math.max(margin, bb.x0 - pad), right = Math.min(W - margin, bb.x1 + pad);
  const top = Math.max(margin, bb.y0 - pad), bottom = Math.min(H - margin, bb.y1 + pad);
  if (right <= left || bottom <= top) return;

  // Draw both trim lines at each corner before advancing clockwise.
  [[-1,-1], [1,-1], [1,1], [-1,1]].forEach(([sx, sy], index) => {
    const progress = E.outExpo((lt - index * 0.05) / 0.45);
    if (!progress) return;
    const x = sx < 0 ? left : right, y = sy < 0 ? top : bottom;
    const end = gap + length * progress;
    for (const offset of [0, 9 * u]) {
      const xx = x + sx * offset, yy = y + sy * offset;
      segs(env, [[x + sx * gap, yy, x + sx * end, yy], [xx, y + sy * gap, xx, y + sy * end]],
        sc.fg, line, opacity * (offset ? 0.55 : 0.9));
    }
  });

  const progress = E.outExpo((lt - 0.15) / 0.45);
  if (!progress) return;
  const cx = (left + right) / 2, cy = (top + bottom) / 2;
  const marks = [[cx, top - gap, 0, -1], [cx, bottom + gap, 0, 1]];
  if (big || h > w) marks.push([left - gap, cy, -1, 0], [right + gap, cy, 1, 0]);
  const size = 20 * u * progress, color = accent ? ACC(env) : sc.fg;
  for (const [x, y, dx, dy] of marks) {
    const mx = x + dx * size * 0.55, my = y + dy * size * 0.55, arm = size * 0.45;
    segs(env, [[x, y, x + dx * size, y + dy * size],
      [mx - dy * arm, my - dx * arm, mx + dy * arm, my + dx * arm]], color, line, 0.85 * opacity);
    if (big) arc(env, mx, my, 6 * u * progress, 0, Math.PI * 2, color, 0.85 * opacity, line);
  }
}
