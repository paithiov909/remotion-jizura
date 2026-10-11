declare module '#site-data' {
  const data: import('./types.ts').SiteData;
  export default data;
}
interface ImportMeta {
  glob<T>(pattern: string): Record<string, () => Promise<T>>;
}
