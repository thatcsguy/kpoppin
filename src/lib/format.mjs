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
// Age on a given day (default: today). Pages render it at build time and the browser
// recomputes it from the viewer's own today (see Members.astro), so it never goes stale.
export const age = (birthday, asOf = new Date()) => {
  const [by, bm, bd] = birthday.split('-').map(Number);
  const n = asOf instanceof Date ? asOf : new Date(asOf);
  const [ny, nm, nd] = asOf instanceof Date
    ? [n.getFullYear(), n.getMonth() + 1, n.getDate()]
    : [n.getUTCFullYear(), n.getUTCMonth() + 1, n.getUTCDate()];
  return ny - by - (nm < bm || (nm === bm && nd < bd) ? 1 : 0);
};
