// Turns a kpopping post dump (from scripts/browser/kpopping-posts.js) into the big
// photo gallery file data/photos/<slug>.json: one cover photo per kpopping post,
// for every member and for the group, each tagged with a `shoot` key and a `category`.
//
//   node scripts/kpopping-gallery.mjs <slug> <dump.json>
//
// The dump is {"<member id>": [...posts], "group": [...posts]}, each post
// [slug, title, src, category, photoDate, albumCount, likes, taggedIdolCount, taggedGroupCount]
// with src compressed as "R/…" (kpopping r2 bucket) or "D/…" (kpopping.com/documents).
// Photos already in the group file (same kpopping post or URL) are skipped, so the
// hand-curated set stays first and nothing shows twice.
import fs from 'node:fs';
import { categorize } from '../src/lib/photos.mjs';

const [slug, dumpPath] = process.argv.slice(2);
if (!slug || !dumpPath) throw new Error('usage: node scripts/kpopping-gallery.mjs <slug> <dump.json>');
const group = JSON.parse(fs.readFileSync(`data/groups/${slug}.json`, 'utf8'));
const dump = JSON.parse(fs.readFileSync(dumpPath, 'utf8'));

const R2 = 'https://pub-dc9a9c6ac2a64ba48bce426ced0ac56a.r2.dev/kpics/';
const src = (s) => s.replace(/^R\//, R2).replace(/^D\//, 'https://kpopping.com/documents/');
const postKey = (u) => {
  const m = u.match(/kpopping\.com\/kpics\/([^/?#]+)/i);
  return m ? m[1].toLowerCase() : null;
};

// Names that mark a post as being about one member (alt spellings and real names too).
const NAMES = {
  karina: ['karina', 'yu jimin'],
  giselle: ['giselle', 'aeri', 'uchinaga'],
  winter: ['winter', 'minjeong', 'minjung'],
  ningning: ['ningning', 'ning ning', 'yizhuo'],
};
const names = Object.fromEntries(group.members.map((m) => [m.id, NAMES[m.id] ?? [m.stageName.toLowerCase()]]));
const mentions = (title, id) => names[id].some((n) => new RegExp(`(^|[^a-z])${n}([^a-z]|$)`, 'i').test(title));

const dateOf = (title, photoDate) => {
  const m = title.match(/^\s*(\d{2})(\d{2})(\d{2})\b/);
  if (m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31) return `20${m[1]}-${m[2]}-${m[3]}`;
  return photoDate || null;
};
const STOP = new Set(['aespa', 'at', 'the', 'in', 'with', 'and', 'of', 'for', 'a', 'on', 'to', 'x', 'update', 'updates', 'photos', 'photo', 'day']);
const eventSlug = (title) => {
  let t = title.replace(/^\s*\d{6}\s*-?\s*/, '').toLowerCase();
  for (const list of Object.values(names)) for (const n of list) t = t.replaceAll(n, ' ');
  const words = t.match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w)) ?? [];
  return words.slice(0, 6).join('-') || 'post';
};
const cleanTitle = (title) => title.replace(/^\s*\d{6}\s*-?\s*/, '').replace(/\s+/g, ' ').trim();

const toPhoto = (p, who) => {
  const [pslug, title, s, cat, photoDate] = p;
  const date = dateOf(title, photoDate);
  const event = cleanTitle(title);
  return {
    url: src(s),
    alt: `${who} — ${event}${date ? ` (${date})` : ''}`,
    credit: `kpopping (${cat})`,
    license: 'Fan/press photo, hotlinked with credit',
    sourceUrl: `https://kpopping.com/kpics/${pslug}`,
    caption: date ? `${event} · ${date}` : event,
    shoot: `${date ?? 'undated'} ${eventSlug(title)}`,
    category: categorize(title, cat),
  };
};

// Keep at most 2 per shoot, newest first, no URL or post seen before.
const build = (posts, who, existing) => {
  const seen = new Set(existing.flatMap((p) => [p.url, postKey(p.sourceUrl)]).filter(Boolean));
  const perShoot = new Map();
  for (const p of existing) perShoot.set(p.shoot, (perShoot.get(p.shoot) ?? 0) + 1);
  const out = [];
  for (const p of posts) {
    const photo = toPhoto(p, who);
    const key = p[0].toLowerCase();
    if (seen.has(photo.url) || seen.has(key)) continue;
    if ((perShoot.get(photo.shoot) ?? 0) >= 2) continue;
    seen.add(photo.url).add(key);
    perShoot.set(photo.shoot, (perShoot.get(photo.shoot) ?? 0) + 1);
    out.push(photo);
  }
  return out.sort((a, b) => b.shoot.localeCompare(a.shoot));
};

const ids = group.members.map((m) => m.id);
const out = { members: {}, group: [] };
const skipped = {};
for (const m of group.members) {
  const posts = (dump[m.id] ?? []).filter((p) => {
    const [, title, , , , , , ti, tg] = p;
    const others = ids.filter((id) => id !== m.id && mentions(title, id));
    const ok = others.length === 0 && ti <= 1 && tg <= 1;
    if (!ok) skipped[m.id] = (skipped[m.id] ?? 0) + 1;
    return ok;
  });
  out.members[m.id] = build(posts, m.stageName, m.photos);
}
const groupPosts = (dump.group ?? []).filter((p) => {
  const [, title, , , , , , ti, tg] = p;
  const named = ids.filter((id) => mentions(title, id)).length;
  // Whole-group posts only: no single member named (or all of them), no other group tagged.
  const ok = (named === 0 || named === ids.length) && (ti === 0 || ti >= ids.length) && tg <= 1;
  if (!ok) skipped.group = (skipped.group ?? 0) + 1;
  return ok;
});
out.group = build(groupPosts, group.name, group.groupPhotos);

fs.mkdirSync('data/photos', { recursive: true });
fs.writeFileSync(`data/photos/${slug}.json`, JSON.stringify(out, null, 1) + '\n');
const count = (list) => Object.entries(list.reduce((a, p) => ({ ...a, [p.category]: (a[p.category] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ');
for (const [id, list] of Object.entries(out.members)) console.log(`${id}: ${list.length} (${count(list)})`);
console.log(`group: ${out.group.length} (${count(out.group)})`);
console.log('skipped (other members / other groups tagged):', skipped);
