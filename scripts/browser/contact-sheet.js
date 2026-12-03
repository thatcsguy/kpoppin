// Shows only the photos rendered so far (first 12 per member; click "Show more" first for
// more). To review a whole photo bank see RESEARCH_PLAYBOOK.md §5e.
// Paste into the console on a built group page (npm run dev / preview, or the live site),
// e.g. https://thatcsguy.github.io/kpoppin/groups/nmixx/. Replaces the page with numbered
// thumbnails of every photo, one block per member, so you can spot near-duplicates
// (same outfit / hair / styling) at a glance. Indexes match each member's `photos` array.
// Screenshot it, decide which to drop, then reload the page to get the site back.
((ONLY = null, COLS = 12, HEIGHT = 118) => {
  const members = [...document.querySelectorAll('article.member')].map((a) => ({
    name: a.querySelector('h3').textContent,
    photos: [...a.querySelectorAll('.gallery .zoom')].map((b) => b.dataset.src),
  }));
  document.body.innerHTML = '';
  document.body.style.cssText = 'margin:0;background:#fff;font:12px sans-serif;color:#000';
  for (const m of members) {
    if (ONLY && !ONLY.includes(m.name)) continue;
    const g = document.createElement('div');
    g.style.cssText = `display:grid;grid-template-columns:repeat(${COLS},1fr);gap:2px;padding:2px;border-bottom:4px solid #c00`;
    m.photos.forEach((src, i) => {
      const f = document.createElement('div');
      f.style.position = 'relative';
      f.innerHTML = `<img referrerpolicy="no-referrer" src="${src}" style="width:100%;height:${HEIGHT}px;object-fit:contain;background:#ddd;display:block"><b style="position:absolute;top:0;left:0;background:#000;color:#ff0;font-size:15px;padding:0 3px">${i}</b>`;
      g.appendChild(f);
    });
    document.body.appendChild(Object.assign(document.createElement('div'), { textContent: m.name, style: 'font-weight:700;padding:4px' }));
    document.body.appendChild(g);
  }
  return members.map((m) => `${m.name}: ${m.photos.length}`);
})(/* e.g. ['Lily', 'Haewon'] */);
