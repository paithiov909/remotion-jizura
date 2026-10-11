import type {EffectSchema} from '../custom-types.js';
import {motionDefinitions} from './motion-definitions.js';

// Internal compatibility view for consumers that still need the scalar schema.
// Fixed values and meanings come from the same definitions as runtime resolution.
export const batchSchemas: Readonly<Record<string, EffectSchema>> = Object.fromEntries(
  motionDefinitions.filter(definition => Object.keys(definition.parameters).length).map(definition => [definition.id,
    Object.fromEntries(Object.entries(definition.parameters).map(([key, field]) => {
      if (field.default.kind !== 'fixed') throw new Error(`Seeded parameter in fixed schema: ${key}`);
      return [key, {...field, default: field.default.value}];
    })) as EffectSchema,
  ]),
);
