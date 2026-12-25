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
