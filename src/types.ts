import type * as React from "react";
import type {CustomEffect} from "./custom-types.js";
import type {SceneInspection} from "./inspection.js";

export type Seed = number; // 整数 0..4294967295。文字列や丸め・暗黙の変換は不可
export type Color = string; // #RGB または #RRGGBB のみ。解決時に #RRGGBB に正規化
export type TextRange = Readonly<{start: number; end: number}>;
export type ParsedChunk = Readonly<{
  text: string;
  emphasis: readonly TextRange[];
  source: Readonly<{line: number; cut: number; lineText: string}>;
}>;
export type ParseLinesOptions = Readonly<{numCuts?: "auto"}>;

export type FontSpec = Readonly<{
  family: string; // 単一家族名。CSSのfallbackリストではない
  weight?: number; // 整数 1..1000、既定700
  style?: "normal" | "italic"; // 既定normal
  src?: string; // FontFaceで読み込むURL。省略時は利用側で登録済みのface
}>;
export type JizuraStyle = Readonly<{
  palette?: Readonly<{
    bg?: Color; fg?: Color; sub?: Color; accent?: Color;
    accent2?: Color; ink?: Color; dim?: Color;
  }>;
  fontSize?: number; // design px。指定時も領域へ収める上限
  track?: number; // em
  lead?: number; // em
  emphasisColor?: Color;
}>;

export type EffectDeclaration<G extends string, I extends string, P> = Readonly<{
  group: G; id: I; seed?: Seed; params?: Readonly<Partial<P>>;
}>;
export type CenterParams = {
  sx: number; track: number; sub: boolean; under: boolean;
  accent: boolean; ox: number; oy: number;
};
export type MixedParams = {mode: 'line' | 'stair' | 'wave'; rotAmp: number; smallK: number; accentIdx: number};
export type JitterParams = {amount: number};
export type WaveParams = {amount: number};
export type OrbitSmallParams = {amount: number};
export type DangleParams = {amount: number};
export type WaveEffect = EffectDeclaration<'hold', 'wave', WaveParams>;
export type OrbitSmallEffect = EffectDeclaration<'hold', 'orbitSmall', OrbitSmallParams>;
export type DangleEffect = EffectDeclaration<'hold', 'dangle', DangleParams>;
export type RingsParams = {n: number};
export type ReticleParams = {right: boolean; low: boolean};
export type RadarParams = ReticleParams;
export type CropMarksParams = {big: boolean; accent: boolean};
export type HandheldParams = {amount: number; speed: number};
export type PushInParams = {zoom: number};
export type StarfieldParams = {speed: number; shoot: boolean};
export type StarfieldEffect = EffectDeclaration<'decor', 'starfield', StarfieldParams>;
export type SeigaihaParams = {right: boolean};
export type BracketsParams = {pad: number; stroke: number; accent: boolean};
export type MixedEffect = EffectDeclaration<'layout', 'mixed', MixedParams>;
export type SlideLeftEffect = EffectDeclaration<'enter', 'slideLeft', NoParams>;
export type SpinEffect = EffectDeclaration<'enter', 'spin', NoParams>;
export type FadeStaggerEffect = EffectDeclaration<'enter', 'fadeStagger', NoParams>;
export type WaveInEffect = EffectDeclaration<'enter', 'waveIn', NoParams>;
export type ShrinkEffect = EffectDeclaration<'exit', 'shrink', NoParams>;
export type ScatterEffect = EffectDeclaration<'exit', 'scatter', NoParams>;
export type JitterEffect = EffectDeclaration<'hold', 'jitter', JitterParams>;
export type RingsEffect = EffectDeclaration<'decor', 'rings', RingsParams>;
export type ReticleEffect = EffectDeclaration<'decor', 'reticle', ReticleParams>;
export type RadarEffect = EffectDeclaration<'decor', 'radar', RadarParams>;
export type CropMarksEffect = EffectDeclaration<'decor', 'cropMarks', CropMarksParams>;
export type HandheldEffect = EffectDeclaration<'decor', 'handheld', HandheldParams>;
export type PushInEffect = EffectDeclaration<'decor', 'pushIn', PushInParams>;
export type SeigaihaEffect = EffectDeclaration<'decor', 'seigaiha', SeigaihaParams>;
export type BracketsEffect = EffectDeclaration<'decor', 'brackets', BracketsParams>;
export type NoParams = Readonly<Record<string, never>>;
export type DecorParams = {
  n: number; right: boolean; low: boolean; accent: boolean;
  corner: boolean; big: boolean; mode: "count" | "index";
  from: number; to: number; v: number; r: number;
};
export type CenterEffect = EffectDeclaration<"layout", "center", CenterParams>;
export type PopEffect = EffectDeclaration<"enter", "pop", NoParams>;
export type WipeEffect = EffectDeclaration<"enter", "wipe", NoParams>;
export type DriftEffect = EffectDeclaration<"exit", "drift", NoParams>;
export type BreatheEffect = EffectDeclaration<"hold", "breathe", NoParams>;
export type KasumiEffect = EffectDeclaration<"decor", "kasumi", DecorParams>;
export type CheckerStripEffect = EffectDeclaration<"decor", "checkerStrip", DecorParams>;
export type LayoutInput = CustomEffect<"layout"> | "center" | "mixed" | CenterEffect | MixedEffect;
export type EnterInput = CustomEffect<"enter"> | "pop" | "wipe" | "slideLeft" | PopEffect | WipeEffect | SlideLeftEffect | "spin" | "fadeStagger" | "waveIn" | SpinEffect | FadeStaggerEffect | WaveInEffect | null;
export type ExitInput = CustomEffect<"exit"> | "drift" | "shrink" | "scatter" | ScatterEffect | DriftEffect | ShrinkEffect | null;
export type HoldInput = CustomEffect<"hold"> | "breathe" | "jitter" | BreatheEffect | JitterEffect | "wave" | "orbitSmall" | "dangle" | WaveEffect | OrbitSmallEffect | DangleEffect | null;
export type DecorInput = CustomEffect<"decor"> | "kasumi" | "checkerStrip" | "brackets" | KasumiEffect | CheckerStripEffect | "rings" | RingsEffect | "reticle" | ReticleEffect | "radar" | RadarEffect | "cropMarks" | CropMarksEffect | "handheld" | HandheldEffect | "pushIn" | PushInEffect | "starfield" | StarfieldEffect | "seigaiha" | SeigaihaEffect | BracketsEffect;
export type EffectOptions<P> = Readonly<{seed?: Seed; params?: Readonly<Partial<P>>}>;

export type JizuraCutProps = Readonly<{
  text: string | ParsedChunk;
  seed?: Seed;
  from?: number;
  durationInFrames?: number;
  enterDurationInFrames?: number;
  exitDurationInFrames?: number;
  layout?: LayoutInput;
  enter?: EnterInput;
  exit?: ExitInput;
  hold?: HoldInput;
  decor?: readonly DecorInput[];
  treat?: null; bg?: null; cam?: null; fx?: null; trans?: null;
  font?: FontSpec;
  style?: JizuraStyle;
}>;
export type JizuraSceneProps = Readonly<{
  durationInFrames: number;
  width?: number; height?: number;
  seed?: Seed;
  font?: FontSpec;
  style?: JizuraStyle;
  background?: Color | null;
  motionFps?: number | null;
  onInspect?: (inspection: SceneInspection) => void;
  children?: React.ReactNode;
}>;
