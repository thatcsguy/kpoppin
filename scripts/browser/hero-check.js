// Paste into the console on the homepage (npm run dev / preview, or the live site,
// https://thatcsguy.github.io/kpoppin/). Replaces the page with every group's hero photo
// (groupPhotos[0]) shown large and uncropped, labelled with the member count, so you can
// check that each one shows ALL current members with every face clearly visible
// (playbook §5d). Pass slugs to check only some groups. Reload to get the site back.
((ONLY = null, HEIGHT = 420) => {
  const rows = [...document.querySelectorAll('.index li a')].map((a) => ({
    slug: a.getAttribute('href').split('/').filter(Boolean).pop(),
    name: a.querySelector('h2').firstChild.textContent.trim(),
    members: (a.querySelector('.label').textContent.match(/(\d+) members/) || [])[1],
    src: a.querySelector('img')?.src,
  }));
  document.body.innerHTML = '';
  document.body.style.cssText = 'margin:0;background:#fff;font:14px sans-serif;color:#000';
  for (const r of rows) {
    if (ONLY && !ONLY.includes(r.slug)) continue;
    const d = document.createElement('div');
    d.style.cssText = 'padding:6px;border-bottom:4px solid #c00';
    d.innerHTML = `<b>${r.name}: ${r.members} members</b><br>` +
      (r.src ? `<img referrerpolicy="no-referrer" src="${r.src}" style="height:${HEIGHT}px;max-width:100%;object-fit:contain;background:#ddd">` : '<i>no hero photo</i>');
    document.body.appendChild(d);
  }
  return rows.map((r) => `${r.slug}: ${r.members}`);
})(/* e.g. ['nmixx', 'twice'] */);
