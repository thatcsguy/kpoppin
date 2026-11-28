// Lists freely licensed photos of each member from Wikimedia Commons, ready
// to paste into a group's JSON `photos` arrays.
//
//   node scripts/commons-photos.mjs "Category:Members of Nmixx" "Category:Nmixx by year"
//
// The first argument is a category whose sub-categories are the members;
// the optional second is a category of group photos. Picks up to 12 photos
// per member spread across time (so you see different eras / hair colours).
// Only works where commons.wikimedia.org is reachable; if it isn't, run the
// same logic from a browser console on a commons.wikimedia.org page.

const API = 'https://commons.wikimedia.org/w/api.php?format=json&origin=*&';
const UA = { 'User-Agent': 'kpoppin-static-site/0.1 (photo credit collection)' };
const api = (q) => fetch(API + q, { headers: UA }).then((r) => r.json());
const strip = (s = '') => s.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function filesIn(cat, depth = 0, seen = new Set()) {
  if (seen.has(cat) || depth > 3) return [];
  seen.add(cat);
  const r = await api('action=query&list=categorymembers&cmlimit=500&cmtitle=' + encodeURIComponent(cat));
  let out = [];
  for (const m of r.query.categorymembers) {
    if (m.title.startsWith('File:')) out.push(m.title);
    else if (m.title.startsWith('Category:')) out = out.concat(await filesIn(m.title, depth + 1, seen));
  }
  return [...new Set(out)];
}

async function info(titles) {
  const out = [];
  for (let i = 0; i < titles.length; i += 40) {
    const r = await api('action=query&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&titles=' + encodeURIComponent(titles.slice(i, i + 40).join('|')));
    for (const p of Object.values(r.query.pages)) {
      const ii = p.imageinfo?.[0];
      if (!ii || !/\.(jpe?g|png|webp)$/i.test(p.title) || /signature|logo/i.test(p.title)) continue;
      const e = ii.extmetadata || {};
      out.push({
        url: (ii.thumburl || ii.url).split('?')[0],
        sourceUrl: ii.descriptionurl,
        credit: strip(e.Artist?.value).slice(0, 80),
        license: e.LicenseShortName?.value ?? 'see source',
        date: strip(e.DateTimeOriginal?.value).slice(0, 10),
        title: p.title.replace(/^File:|\.\w+$/g, ''),
      });
    }
  }
  return out;
}

// One shoot = same date + same title once trailing numbers are dropped
// ("…Airport Departure 1", "…Airport Departure 4" are one shoot).
const shootOf = (p) => `${p.date || 'undated'} ${p.title.replace(/[\s_(]*\d+\)?$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-')}`;

// Spread picks over time, at most MAX_PER_SHOOT per shoot (see src/lib/schema.mjs).
// Still look at the picks: the same outfit can span several dates and titles.
const spread = (arr, n, maxPerShoot = 2) => {
  arr.sort((a, b) => (a.date || a.title).localeCompare(b.date || b.title));
  const per = new Map();
  arr = arr.map((p) => ({ ...p, shoot: shootOf(p) })).filter((p) => { const c = (per.get(p.shoot) ?? 0) + 1; per.set(p.shoot, c); return c <= maxPerShoot; });
  if (arr.length <= n) return arr;
  return Array.from({ length: n }, (_, i) => arr[Math.floor((i * arr.length) / n)]);
};

const [membersCat, groupCat] = process.argv.slice(2);
if (!membersCat) { console.error('usage: node scripts/commons-photos.mjs "Category:Members of X" ["Category:X by year"]'); process.exit(1); }
const result = {};
const subs = (await api('action=query&list=categorymembers&cmlimit=500&cmtitle=' + encodeURIComponent(membersCat))).query.categorymembers.filter((m) => m.title.startsWith('Category:'));
for (const s of subs) result[s.title.replace('Category:', '')] = spread(await info(await filesIn(s.title)), 12);
if (groupCat) result._group = spread(await info(await filesIn(groupCat)), 6);
console.log(JSON.stringify(result, null, 2));
