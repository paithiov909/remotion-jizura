const repo = 'https://github.com/paithiov909/remotion-jizura';
export function sourceHref(source, revision) {
  if (source.startsWith('https://')) return source;
  return `${repo}/blob/${revision}/${source}`;
}
