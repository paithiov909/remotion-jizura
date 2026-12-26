import type {
  CenterParams, DecorParams, EffectOptions, NoParams, CenterEffect, PopEffect,
  WaveParams, OrbitSmallParams, DangleParams, WaveEffect, OrbitSmallEffect, DangleEffect, SpinEffect, FadeStaggerEffect, WaveInEffect, WipeEffect, DriftEffect, BreatheEffect, KasumiEffect, CheckerStripEffect,
  MixedParams, MixedEffect, SlideLeftEffect, ShrinkEffect, ScatterEffect, JitterParams, JitterEffect, RingsParams, RingsEffect, ReticleParams, ReticleEffect, RadarParams, RadarEffect, CropMarksParams, CropMarksEffect, HandheldParams, HandheldEffect, PushInParams, PushInEffect, StarfieldParams, StarfieldEffect, SeigaihaParams, SeigaihaEffect, BracketsParams, BracketsEffect,
} from '../types.js';
import {builtinDefinitions} from './builtin-definitions.js';
import {resolveBuiltinParams, validateBuiltinParams, type BuiltinDefinition} from './definition.js';
import {customRuntime, attachCustom, customParams} from './custom.js';
import {fail, freeze, keys, record, seed} from '../core/validation.js';
import {effectSeed, itemSeed, rng, selectionSeed} from '../core/random.js';

export type Group = 'layout' | 'enter' | 'exit' | 'hold' | 'decor';
type ParamValue = number | boolean | string;
export type Declaration = Readonly<{group: Group; id: string; seed?: number; params?: Readonly<Record<string, ParamValue>>}>;
export type ResolvedEffect = Readonly<{
  group: Group; id: string; seed: number; itemSeed: number;
  params: Readonly<Record<string, ParamValue>>; explicitParams: readonly string[];
  layer?: 'back' | 'front'; customKey?: number;
}>;
// Supported text/decor IDs are implemented by center/mixed, motion and decor.
// Candidate order/weights remain the API v1 equal-probability selection.
export const CANDIDATES = freeze({layout: ['center'], enter: ['pop', 'wipe'], exit: ['drift'], hold: ['breathe'], decor: ['kasumi', 'checkerStrip']});
// Accepted IDs are separate from the unchanged automatic candidate list.
export const SUPPORTED = freeze({layout: ['center', 'mixed'], enter: ['pop', 'wipe', 'slideLeft', 'spin', 'fadeStagger', 'waveIn'], exit: ['drift', 'shrink', 'scatter'], hold: ['breathe', 'jitter', 'wave', 'orbitSmall', 'dangle'], decor: ['kasumi', 'checkerStrip', 'brackets', 'rings', 'reticle', 'radar', 'starfield', 'seigaiha', 'pushIn', 'handheld', 'cropMarks']});
function builtinDefinition(group: Group, id: string): BuiltinDefinition {
  const definition = builtinDefinitions.find(definition => definition.group === group && definition.id === id);
  if (!definition) throw new Error(`Missing built-in definition: ${group}/${id}`);
  return definition;
}
function params(value: unknown, group: Group, path: string, id: string) {
  return validateBuiltinParams(value, builtinDefinition(group, id), path);
}
export function validateDeclaration(value: unknown, group: Group, path: string): Declaration {
  const v = typeof value === 'string' ? {group, id: value} : record(value, path, 'E_EFFECT');
  keys(v, ['group', 'id', 'seed', 'params'], path, 'E_EFFECT');
  const custom = customRuntime(v);
  if (v.group !== group || typeof v.id !== 'string' || (!custom && !SUPPORTED[group].includes(v.id)) ||
      (custom && (custom.metadata.group !== group || custom.metadata.id !== v.id || SUPPORTED[group].includes(v.id)))) fail('E_EFFECT', path, 'Unsupported effect ID or group.');
  const p = custom ? customParams(v.params, custom.metadata.schema, `${path}.params`) : params(v.params, group, `${path}.params`, v.id as string);
  const declaration = freeze({group, id: v.id as string,
    ...(v.seed === undefined ? {} : {seed: seed(v.seed, `${path}.seed`)}),
    ...(p === undefined ? {} : {params: p})});
  if (custom) attachCustom(declaration, custom);
  return declaration;
}
function factory(group: Group, id: string, options: unknown): Declaration {
  const o = options === undefined ? {} : record(options, id, 'E_EFFECT');
  keys(o, ['seed', 'params'], id, 'E_EFFECT');
  return validateDeclaration({group, id, ...o}, group, id);
}
export function center(o?: EffectOptions<CenterParams>): CenterEffect { return factory('layout', 'center', o) as CenterEffect; }
export function pop(o?: EffectOptions<NoParams>): PopEffect { return factory('enter', 'pop', o) as PopEffect; }
export function wipe(o?: EffectOptions<NoParams>): WipeEffect { return factory('enter', 'wipe', o) as WipeEffect; }
export function drift(o?: EffectOptions<NoParams>): DriftEffect { return factory('exit', 'drift', o) as DriftEffect; }
export function breathe(o?: EffectOptions<NoParams>): BreatheEffect { return factory('hold', 'breathe', o) as BreatheEffect; }
export function kasumi(o?: EffectOptions<DecorParams>): KasumiEffect { return factory('decor', 'kasumi', o) as KasumiEffect; }
export function checkerStrip(o?: EffectOptions<DecorParams>): CheckerStripEffect { return factory('decor', 'checkerStrip', o) as CheckerStripEffect; }
export function mixed(o?: EffectOptions<MixedParams>): MixedEffect {return factory('layout', 'mixed', o) as MixedEffect;}
export function slideLeft(o?: EffectOptions<NoParams>): SlideLeftEffect {return factory('enter', 'slideLeft', o) as SlideLeftEffect;}
export function shrink(o?: EffectOptions<NoParams>): ShrinkEffect {return factory('exit', 'shrink', o) as ShrinkEffect;}
export function scatter(o?: EffectOptions<NoParams>): ScatterEffect {return factory('exit', 'scatter', o) as ScatterEffect;}
export function jitter(o?: EffectOptions<JitterParams>): JitterEffect {return factory('hold', 'jitter', o) as JitterEffect;}
export function brackets(o?: EffectOptions<BracketsParams>): BracketsEffect {return factory('decor', 'brackets', o) as BracketsEffect;}
export function rings(o?: EffectOptions<RingsParams>): RingsEffect {return factory('decor', 'rings', o) as RingsEffect;}
export function reticle(o?: EffectOptions<ReticleParams>): ReticleEffect {return factory('decor', 'reticle', o) as ReticleEffect;}
export function radar(o?: EffectOptions<RadarParams>): RadarEffect {return factory('decor', 'radar', o) as RadarEffect;}
export function starfield(o?: EffectOptions<StarfieldParams>): StarfieldEffect {return factory('decor', 'starfield', o) as StarfieldEffect;}
export function seigaiha(o?: EffectOptions<SeigaihaParams>): SeigaihaEffect {return factory('decor', 'seigaiha', o) as SeigaihaEffect;}
export function spin(o?: EffectOptions<NoParams>): SpinEffect {return factory('enter', 'spin', o) as SpinEffect;}
export function fadeStagger(o?: EffectOptions<NoParams>): FadeStaggerEffect {return factory('enter', 'fadeStagger', o) as FadeStaggerEffect;}
export function waveIn(o?: EffectOptions<NoParams>): WaveInEffect {return factory('enter', 'waveIn', o) as WaveInEffect;}
export function wave(o?: EffectOptions<WaveParams>): WaveEffect {return factory('hold', 'wave', o) as WaveEffect;}
export function orbitSmall(o?: EffectOptions<OrbitSmallParams>): OrbitSmallEffect {return factory('hold', 'orbitSmall', o) as OrbitSmallEffect;}
export function dangle(o?: EffectOptions<DangleParams>): DangleEffect {return factory('hold', 'dangle', o) as DangleEffect;}
export function resolveEffect(value: unknown, group: Group, cut: number, path: string, slot = 0): ResolvedEffect | null {
  if (value === null && group !== 'layout' && group !== 'decor') return null;
  const declaration = validateDeclaration(value === undefined ? rng(selectionSeed(cut, group)).pick(CANDIDATES[group]) : value, group, path);
  const s = declaration.seed ?? effectSeed(cut, group, declaration.id, slot);
  const custom = customRuntime(declaration);
  const definition = custom ? undefined : builtinDefinition(group, declaration.id);
  const effect = freeze({group, id: declaration.id, seed: s, itemSeed: itemSeed(s, 0),
    ...(custom ? {customKey: custom.key} : {}),
    params: custom ? customParams(declaration.params, custom.metadata.schema, `${path}.params`, true)
      : resolveBuiltinParams(definition!, s, declaration.params),
    explicitParams: Object.keys(declaration.params ?? {}),
    ...(group === 'decor' ? {layer: custom?.metadata.layer ?? definition?.layer ?? 'front' as const} : {})});
  if (custom) attachCustom(effect, custom);
  return effect;
}
export function pushIn(o?: EffectOptions<PushInParams>): PushInEffect {return factory('decor', 'pushIn', o) as PushInEffect;}
export function handheld(o?: EffectOptions<HandheldParams>): HandheldEffect {return factory('decor', 'handheld', o) as HandheldEffect;}
export function cropMarks(o?: EffectOptions<CropMarksParams>): CropMarksEffect {return factory('decor', 'cropMarks', o) as CropMarksEffect;}
