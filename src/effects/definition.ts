import type {EffectGroup, ParameterValue} from '../custom-types.js';
import {fail, keys, record} from '../core/validation.js';
import {parameterSeed, rng} from '../core/random.js';

// Internal input schemas allow seeded defaults without a fixed placeholder.
// The public custom EffectSchema still requires a fixed default for every field.
export type ParameterDefinition = Readonly<{
  description: string; unit?: string; usage: 'effective' | 'ignored';
  default: Readonly<{kind: 'fixed'; value: ParameterValue} | {kind: 'seeded'}>;
} & (
  {type: 'number'; min: number; max: number; integer?: boolean; exclusiveMax?: boolean} |
  {type: 'boolean'} | {type: 'enum'; values: readonly string[]}
)>;
export type ParameterBag = Readonly<Record<string, ParameterValue>>;
export type BuiltinDefinition = Readonly<{
  group: EffectGroup; id: string; name: string; description: string;
  autoSelect: boolean; layer?: 'back' | 'front';
  conditions: readonly string[]; constraints: readonly string[];
  sources: readonly string[]; evidence: readonly string[];
  parameters: Readonly<Record<string, ParameterDefinition>>;
  parameterOrder: 'schema' | 'input';
  seededParams?: (random: ReturnType<typeof rng>) => ParameterBag;
}>;

export function validateBuiltinParams(value: unknown, definition: BuiltinDefinition, path: string): ParameterBag | undefined {
  if (value === undefined) return undefined;
  const input = record(value, path, 'E_EFFECT');
  keys(input, Object.keys(definition.parameters), path, 'E_EFFECT');
  const out: Record<string, ParameterValue> = {};
  // Schema-based effects also read known non-enumerable fields. Shared decor
  // bags retain their original enumerable input order instead.
  const entries = definition.parameterOrder === 'schema'
    ? Object.keys(definition.parameters).map(key => [key] as const) : Object.entries(input);
  for (const [key, entryValue] of entries) {
    const value = definition.parameterOrder === 'schema' ? input[key] : entryValue;
    if (value === undefined) continue;
    const field = definition.parameters[key];
    const valid = field.type === 'number'
      ? typeof value === 'number' && Number.isFinite(value) && value >= field.min && value <= field.max &&
        (!field.exclusiveMax || value < field.max) && (!field.integer || Number.isSafeInteger(value))
      : field.type === 'boolean' ? typeof value === 'boolean' : typeof value === 'string' && field.values.includes(value);
    if (!valid) fail('E_EFFECT', `${path}.${key}`, 'Parameter does not match its schema.');
    out[key] = value as ParameterValue;
  }
  return out;
}

export function resolveBuiltinParams(definition: BuiltinDefinition, effectSeed: number, overrides?: ParameterBag): ParameterBag {
  // Resolve the entire stream before overrides. Even an overridden field consumes
  // its original draw, including discarded draws in the effect resolver.
  const generated = definition.seededParams?.(rng(parameterSeed(effectSeed))) ?? {};
  const fixed = Object.fromEntries(Object.entries(definition.parameters)
    .flatMap(([key, field]) => field.default.kind === 'fixed' ? [[key, field.default.value]] : []));
  return {...generated, ...fixed, ...overrides};
}
