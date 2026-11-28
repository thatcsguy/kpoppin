export const compact = (n) =>
  n == null ? '—' : new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
export const full = (n) => (n == null ? '—' : new Intl.NumberFormat('en').format(n));
export const peak = (p) => (p == null ? '—' : p === 'NC' ? 'NC' : `#${p}`);
export const date = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, day || 1)).toLocaleDateString('en-US', {
    year: 'numeric', month: 'short', ...(day ? { day: 'numeric' } : {}), timeZone: 'UTC',
  });
};
export const age = (birthday, asOf) => {
  const b = new Date(birthday), n = new Date(asOf);
  let a = n.getUTCFullYear() - b.getUTCFullYear();
  if (n.getUTCMonth() < b.getUTCMonth() || (n.getUTCMonth() === b.getUTCMonth() && n.getUTCDate() < b.getUTCDate())) a--;
  return a;
};
