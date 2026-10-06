import type {CatalogEntry} from 'remotion-jizura';

/** Local drawing links; task23 owns the later static-site/media manifest. */
export type CatalogVisual = Readonly<{
  route: 'review' | 'custom' | 'image-effects' | 'batch'; candidate: string;
  frame: number; composition: string; video: string;
}>;
export type CatalogExample = CatalogEntry & Readonly<{visual: CatalogVisual}>;
const review = (candidate: string, frame: number): CatalogVisual => ({route: 'review', candidate, frame,
  composition: 'ReviewWorkbench', video: `artifacts/remotion/stage08/${candidate}.mp4`});
const batch = (candidate: string, frame: number): CatalogVisual => ({route: 'batch', candidate, frame,
  composition: 'FirstEffectBatch', video: `artifacts/remotion/stage13/${candidate}.mp4`});
const custom: CatalogVisual = {route: 'custom', candidate: 'baseline', frame: 24,
  composition: 'CustomEffects', video: 'artifacts/remotion/stage09/custom.mp4'};
const image = (candidate: string): CatalogVisual => ({route: 'image-effects', candidate, frame: 24,
  composition: 'ImageEffects', video: 'artifacts/remotion/stage10/image-effects.mp4'});
export const catalogPresentation: Readonly<Record<string, CatalogVisual>> = {
  'layout/center': review('center', 24), 'enter/pop': review('pop', 6), 'enter/wipe': review('wipe', 6),
  'exit/drift': review('drift', 52), 'hold/breathe': review('breathe', 24),
  'decor/kasumi': review('kasumi', 24), 'decor/checkerStrip': review('checkerStrip', 24),
  'image/io.jizura.sliceGlitch': image('glitch'),
  'layout/mixed': batch('mixed', 24), 'enter/slideLeft': batch('slideLeft', 6),
  'exit/shrink': batch('shrink', 54), 'hold/jitter': batch('jitter', 24), 'decor/brackets': batch('brackets', 24),
  'layout/example.offsetLines': custom, 'hold/example.glyphWave': custom, 'decor/example.boxRule': custom,
  'image/dev.remotion.effects.blur': image('standard'),
};
