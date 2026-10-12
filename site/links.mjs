const repo = 'https://github.com/paithiov909/remotion-jizura';
export function sourceHref(source, revision) {
  if (source.startsWith('https://')) return source;
  if (source === '@remotion/effects/blur') return 'https://www.remotion.dev/docs/effects/blur';
  return `${repo}/blob/${revision}/${source}`;
}
