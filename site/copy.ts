import {ui, originNames, groupNames as englishGroups} from './messages.mjs';
import {localized} from './localize.mjs';

function japanese<T extends Record<string, string>>(namespace: string, source: T): T {
  return Object.fromEntries(Object.entries(source).map(([key, text]) => [key, localized(`${namespace}/${key}`, text).ja])) as T;
}
export const copy = {en: ui, ja: japanese('ui', ui)};
export const originLabels = {en: originNames, ja: japanese('origins', originNames)};
export const groupNames = {en: englishGroups, ja: japanese('groups', englishGroups)};
