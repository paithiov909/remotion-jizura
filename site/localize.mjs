import translations from './locales/ja.json' with {type: 'json'};

// Freshness is checked by the Node gate before production output is written.
// Runtime localization also fails on missing text; Japanese never falls back.
export function localized(key, english, catalog = translations) {
  const text = catalog[key]?.text;
  if (typeof text !== 'string' || !text.trim()) throw new Error(`Missing Japanese translation: ${key}`);
  return {en: english, ja: text};
}
export function localizedDemo(demo, facts, catalog = translations) {
  const prefix = `effects/${demo.key}`;
  const message = (field, english) => localized(`${prefix}/${field}`, english, catalog);
  const {name, description, conditions, constraints, parameters, ...structure} = facts;
  return {...demo, name: message('name', name), description: message('description', description),
    conditions: {en: conditions, ja: conditions.map((text, i) => message(`conditions/${i}`, text).ja)},
    constraints: {en: constraints, ja: constraints.map((text, i) => message(`constraints/${i}`, text).ja)},
    metadata: {...structure, parameters: Object.fromEntries(Object.entries(parameters).map(([key, field]) =>
      [key, {...field, description: message(`parameters/${key}/description`, field.description)}]))}};
}
