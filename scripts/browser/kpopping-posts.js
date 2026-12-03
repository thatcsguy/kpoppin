// Run in the browser on any kpopping.com page (same-origin API). Lists EVERY kpopping post
// for each member and for the group, newest first, into window._all, ~1.2s apart to stay
// under kpopping's rate limit (stops on HTTP 429). Takes a few minutes for a big group:
// it runs un-awaited, so poll `window._log` until it says ALL DONE.
// Then export one key per call (results over ~25k tokens land in a local tool-results file):
//   window._dump('karina')   …   window._dump('group')
// merge them into one {"<member id>": [...], "group": [...]} file and run
//   node scripts/kpopping-gallery.mjs <slug> <that file>
// Member ids must match `members[].id` in data/groups/<slug>.json. Idol UUIDs: match
// `\"idol\":{\"id\":\"…` in /profiles/idol/<Name> HTML; the group UUID the same way with
// `\"group\":{\"id\":\"…` on /profiles/group/<name>.
((ENTITIES = {
  // karina: 'idolId=077c4f02-7ca6-49a6-9daf-df1dabc55d0f',
  // group: 'groupId=8198b0b8-5a43-46ce-bdb9-86ca1d870748',
}) => {
  window._all = {};
  window._log = [];
  window._dump = (k) => JSON.stringify({
    [k]: window._all[k].map((p) => [
      p.slug, p.title,
      p.src.replace(/^https:\/\/pub-[0-9a-f]+\.r2\.dev\/kpics\//, 'R/').replace('https://kpopping.com/documents/', 'D/'),
      p.category, p.photoDate, p.albumCount, p.likes, p.taggedIdolIds.length, p.taggedGroupIds.length,
    ]),
  });
  (async () => {
    for (const [k, q] of Object.entries(ENTITIES)) {
      window._all[k] = [];
      for (let off = 0; off < 5000; off += 100) {
        const r = await fetch(`/api/photos?${q}&limit=100&offset=${off}&sort=new`);
        if (r.status !== 200) { window._log.push(`${k} ${off} HTTP ${r.status}`); if (r.status === 429) return; break; }
        const page = await r.json();
        if (!page.length) break;
        window._all[k].push(...page);
        await new Promise((res) => setTimeout(res, 1200));
      }
      window._log.push(`${k} done ${window._all[k].length}`);
    }
    window._log.push('ALL DONE');
  })();
  return 'started';
})();
