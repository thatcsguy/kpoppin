// Paste into the console on any https://commons.wikimedia.org page.
// Same logic as scripts/commons-photos.mjs, for when Node can't reach Commons.
// Set MEMBERS_CAT / GROUP_CAT first, e.g. "Category:Members of Nmixx", "Category:Nmixx by year".
(async (MEMBERS_CAT, GROUP_CAT) => {
  const api = (q) => fetch('/w/api.php?format=json&' + q).then((r) => r.json());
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
        out.push({ url: (ii.thumburl || ii.url).split('?')[0], sourceUrl: ii.descriptionurl, credit: strip(e.Artist?.value).slice(0, 80), license: e.LicenseShortName?.value, date: strip(e.DateTimeOriginal?.value).slice(0, 10), title: p.title });
      }
    }
    return out;
  }
  // One shoot = same date + title minus trailing numbers; at most 2 per shoot, then spread over time.
  const shootOf = (p) => `${p.date || 'undated'} ${p.title.replace(/^File:|\.\w+$/g, '').replace(/[\s_(]*\d+\)?$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 6).join('-')}`;
  const spread = (arr, n) => { arr.sort((a, b) => (a.date || a.title).localeCompare(b.date || b.title)); const per = new Map(); arr = arr.map((p) => ({ ...p, shoot: shootOf(p) })).filter((p) => { const c = (per.get(p.shoot) ?? 0) + 1; per.set(p.shoot, c); return c <= 2; }); return arr.length <= n ? arr : Array.from({ length: n }, (_, i) => arr[Math.floor((i * arr.length) / n)]); };
  const result = {};
  const subs = (await api('action=query&list=categorymembers&cmlimit=500&cmtitle=' + encodeURIComponent(MEMBERS_CAT))).query.categorymembers.filter((m) => m.title.startsWith('Category:'));
  for (const s of subs) result[s.title.replace('Category:', '')] = spread(await info(await filesIn(s.title)), 12);
  if (GROUP_CAT) result._group = spread(await info(await filesIn(GROUP_CAT)), 6);
  const json = JSON.stringify(result);
  console.log(json);
  return json;
})('Category:Members of Nmixx', 'Category:Nmixx by year');
