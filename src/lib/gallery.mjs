// Shapes a gallery (list of Photo) for the page: what's rendered up front, the filter
// chips, and the compact rows served as /groups/<slug>/photos/<gallery>.json for "Show more".
import { CATEGORIES, categoryOf, thumb } from './photos.mjs';

/** Compact row: [thumb, full url, alt, credit line, source url, category]. */
export const row = (p) => [thumb(p.url), p.url, p.alt, `${p.caption ? `${p.caption} · ` : ''}${p.credit} · ${p.license}`, p.sourceUrl, categoryOf(p)];

/** Category chips with counts, in CATEGORIES order, only for categories present. */
export function chips(photos) {
  const counts = {};
  for (const p of photos) { const c = categoryOf(p); counts[c] = (counts[c] ?? 0) + 1; }
  return Object.entries(CATEGORIES).filter(([k]) => counts[k]).map(([key, label]) => ({ key, label, count: counts[key] }));
}

/** Every gallery of a group, keyed as in the JSON file names. */
export const galleriesOf = (group) => ({
  group: group.groupGallery,
  ...Object.fromEntries(group.members.map((m) => [m.id, m.gallery])),
});
