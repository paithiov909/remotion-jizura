const normalize = value => value.normalize('NFKC').toLowerCase();
export function search(demos, {q = '', group = '', origin = ''} = {}) {
  const tokens = normalize(q).trim().split(/\s+/).filter(Boolean);
  return demos.filter(d => (!group || d.group === group) && (!origin || d.metadata.origin === origin) &&
    tokens.every(token => normalize([d.key, ...Object.values(d.name), ...Object.values(d.description), d.metadata.origin,
      d.metadata.backend, ...Object.values(d.conditions).flat(), ...Object.values(d.constraints).flat(), ...Object.values(d.note ?? {})].join(' ')).includes(token)));
}
export function pageNumber(value, count) {
  const number = Number(value);
  return Math.max(1, Math.min(Math.max(1, Math.ceil(count / 12)), Number.isSafeInteger(number) ? number : 1));
}
