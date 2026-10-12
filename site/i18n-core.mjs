import {createHash} from 'node:crypto';
import {ui, originNames, groupNames, rights, demoNotes} from './messages.mjs';

export const sourceHash = text => createHash('sha256').update(text, 'utf8').digest('hex');
export function messagesFor(metadata, demos) {
  const messages = {};
  const add = (key, text) => {
    if (typeof text !== 'string' || !text.trim()) throw new Error(`Empty English message: ${key}`);
    if (Object.hasOwn(messages, key)) throw new Error(`Duplicate message key: ${key}`);
    messages[key] = text;
  };
  for (const [namespace, source] of Object.entries({ui, origins: originNames, groups: groupNames}))
    for (const [key, text] of Object.entries(source)) add(`${namespace}/${key}`, text);
  add('demos/rights', rights);
  const keys = new Set();
  for (const demo of demos) {
    if (keys.has(demo.key)) throw new Error(`Duplicate listing key: ${demo.key}`);
    keys.add(demo.key);
    const facts = metadata.find(entry => `${entry.group}/${entry.id}` === demo.key);
    if (!facts || facts.status !== 'implemented') throw new Error(`Missing implemented source: ${demo.key}`);
    const prefix = `effects/${demo.key}`;
    add(`${prefix}/name`, facts.name); add(`${prefix}/description`, facts.description);
    for (const field of ['conditions', 'constraints']) {
      if (!facts[field].length) throw new Error(`Empty ${field}: ${demo.key}`);
      facts[field].forEach((text, i) => add(`${prefix}/${field}/${i}`, text));
    }
    for (const [key, field] of Object.entries(facts.parameters)) add(`${prefix}/parameters/${key}/description`, field.description);
    if (demoNotes[demo.key]) add(`demos/${demo.key}/note`, demoNotes[demo.key]);
  }
  return messages;
}
export function inventory(messages, translations) {
  return Object.entries(messages).map(([key, english]) => {
    const currentHash = sourceHash(english), entry = translations[key];
    const problems = [];
    if (!entry) problems.push('missing');
    else {
      if (typeof entry.text !== 'string' || !entry.text.trim()) problems.push('empty');
      if (entry.sourceHash !== currentHash) problems.push('stale');
    }
    return {key, english, sourceHash: currentHash, status: problems.length ? problems.join(',') : 'current'};
  });
}
export function checkTranslations(messages, translations) {
  const failures = inventory(messages, translations).filter(entry => entry.status !== 'current');
  if (failures.length) throw new Error(failures.map(entry => `${entry.status}: ${entry.key}`).join('\n'));
  return Object.keys(messages).length;
}
