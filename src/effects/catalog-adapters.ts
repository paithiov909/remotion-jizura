import type {CatalogEntry, CatalogParameter} from '../catalog-types.js';
import type {BuiltinDefinition} from './definition.js';
import type {InteractivitySchema} from 'remotion';

export function fromDefinition(definition: BuiltinDefinition): CatalogEntry {
  const {group, id, name, description, autoSelect, layer, conditions, constraints, sources, evidence} = definition;
  const parameters = Object.fromEntries(Object.entries(definition.parameters).map(([key, field]): [string, CatalogParameter] =>
    [key, field.type === 'number' ? {...field, bounds: 'input'} : {...field}]));
  return {group, id, name, description, autoSelect, conditions, constraints, parameters,
    kind: group === 'layout' ? 'layout' : group === 'decor' ? 'decor' : 'motion', origin: 'builtin', status: 'implemented', backend: '2d',
    provenance: {description: 'source', sources, evidence}, ...(layer ? {layer} : {})};
}

// Native numeric bounds are validated inputs. Standard numeric bounds are editor
// hints. The installed descriptor supplies defaults for both kinds of records.
export function imageParameters(schema: InteractivitySchema, bounds: 'input' | 'editor',
  facts: Readonly<Record<string, Readonly<{description?: string; unit?: string; required?: boolean}>>>): Record<string, CatalogParameter> {
  return Object.fromEntries(Object.entries(schema).map(([key, field]): [string, CatalogParameter] => {
    const fact = facts[key];
    const common = {description: fact?.description ?? ('description' in field ? field.description : undefined) ?? key,
      ...(fact?.unit ? {unit: fact.unit} : {}), ...(fact?.required ? {required: true} : {}), usage: 'effective' as const};
    if (field.type === 'number' && field.min !== undefined && field.max !== undefined && typeof field.default === 'number') {
      return [key, {...common, type: 'number', min: field.min, max: field.max, bounds, integer: field.integer,
        default: {kind: 'fixed', value: field.default}}];
    }
    if (field.type === 'boolean') return [key, {...common, type: 'boolean', default: {kind: 'fixed', value: field.default}}];
    throw new Error(`Unsupported image schema field: ${key}`);
  }));
}
