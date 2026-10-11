import type {CatalogEntry} from 'remotion-jizura';
export type Locale = 'ja' | 'en';
export type Route = {locale: Locale; kind: 'home' | 'catalog' | 'group' | 'detail'; path: string; group?: string; key?: string};
export type Demo = {
  key: string; group: string; id: string; mode: 'player' | 'video'; frame: number; example: 'single';
  name: Record<Locale, string>; description: Record<Locale, string>; rights: Record<Locale, string>;
  params: Record<string, unknown>; input: Record<string, unknown>; code: string; module: string;
  poster: string; movie?: string; metadata: CatalogEntry; notesEn: string;
};
export type SiteData = {version: string; sourceRevision: string; sourceFingerprint: string; demos: Demo[]};
