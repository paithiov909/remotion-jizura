import {lerp, rs} from './math.js';

export type CameraFrame = {
  localFrame: number; durationInFrames: number; fps: number;
  width: number; height: number; seed: number;
};
export type CameraPose = {
  x?: number; y?: number; rotation?: number; skewX?: number;
  scaleX?: number; scaleY?: number;
};

/** Pixel offsets and degrees. Use style on a composition-sized wrapper or ctx.transform(...matrix). */
export function evaluateCamera(frame: CameraFrame,
  sample: (time: Readonly<CameraFrame & {seconds: number; progress: number}>) => CameraPose) {
  const {width, height, localFrame, fps, durationInFrames, seed} = frame;
  if (![width, height, fps, durationInFrames].every(n => Number.isFinite(n) && n > 0)
    || !Number.isInteger(durationInFrames) || !Number.isFinite(localFrame) || !Number.isFinite(seed)) {
    throw new RangeError('Invalid camera frame');
  }
  const progress = durationInFrames === 1 ? 0 : Math.min(1, Math.max(0, localFrame / (durationInFrames - 1)));
  const {x = 0, y = 0, rotation = 0, skewX = 0, scaleX = 1, scaleY = 1} =
    sample({...frame, seconds: localFrame / fps, progress});
  const angle = rotation * Math.PI / 180, shear = Math.tan(skewX * Math.PI / 180);
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const a = cos * scaleX, b = sin * scaleX;
  const c = (cos * shear - sin) * scaleY, d = (sin * shear + cos) * scaleY;
  const matrix = [a, b, c, d, x + ((1 - a) * width - c * height) / 2,
    y + ((1 - d) * height - b * width) / 2] as const;
  if (!matrix.every(Number.isFinite)) throw new RangeError('Invalid camera pose');
  return {matrix, style: {transformOrigin: '0 0', transform: 'matrix(' + matrix.join(',') + ')'}};
}

/** Sample each axis independently so seeking never depends on previous frames. */
export function handheldPose({width, height, seconds, seed}: CameraFrame & {seconds: number},
  amount: number, speed: number): CameraPose {
  if (amount === 0) return {};
  const noise = (channel: number, frequency: number) => {
    const t = seconds * speed * frequency, i = Math.floor(t), f = t - i;
    return lerp(rs(seed, channel, i), rs(seed, channel, i + 1), f * f * (3 - 2 * f));
  };
  const scale = 1 + 0.012 * amount;
  return {
    x: (0.7 * noise(0, 1.1) + 0.3 * noise(1, 2.9)) * width * 0.007 * amount,
    y: (0.7 * noise(2, 0.9) + 0.3 * noise(3, 3.3)) * height * 0.009 * amount,
    rotation: noise(4, 0.8) * 0.7 * amount, scaleX: scale, scaleY: scale,
  };
}
