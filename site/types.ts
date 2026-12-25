import type {CatalogEntry, CatalogParameter} from 'remotion-jizura';
export type Locale = 'ja' | 'en';
export type Route = {locale: Locale; kind: 'home' | 'catalog' | 'group' | 'detail'; path: string; group?: string; key?: string};
type Localized = Record<Locale, string>;
type LocalizedParameter<T = CatalogParameter> = T extends CatalogParameter ? Omit<T, 'description'> & {description: Localized} : never;
// External effects can expose multiple implementations in the site catalog.
export type SiteEntry = Omit<CatalogEntry, 'backend'> & {backend: string};
type SiteMetadata = Omit<SiteEntry, 'origin' | 'name' | 'description' | 'conditions' | 'constraints' | 'parameters'> & {
  origin: keyof typeof import('./messages.mjs').originNames;
  parameters: Record<string, LocalizedParameter>;
};
export type Demo = {
  key: string; group: string; id: string; mode: 'player' | 'video'; frame: number; example: 'single';
  name: Record<Locale, string>; description: Record<Locale, string>; rights: Record<Locale, string>;
  params: Record<string, unknown>; input: Record<string, unknown>; code: string; module: string;
  poster: string; movie?: string; metadata: SiteMetadata; note?: Localized;
  conditions: Record<Locale, readonly string[]>; constraints: Record<Locale, readonly string[]>;
};
export type SiteData = {dev?: boolean;version: string; sourceRevision: string; sourceFingerprint: string; demos: Demo[]};
