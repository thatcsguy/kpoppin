// Paste into the browser console on https://imvdb.com/n/<group> .
// Prints every video on the artist page with its YouTube ID and IMVDb view count.
(async () => {
  const links = [...new Set([...document.querySelectorAll('a[href*="/video/"]')].map((a) => a.href))];
  const rows = [];
  for (const url of links) {
    const html = await fetch(url).then((r) => r.text());
    const ids = [...new Set([...html.matchAll(/(?:youtube\.com\/(?:embed\/|watch\?v=)|youtu\.be\/|ytimg\.com\/vi\/)([A-Za-z0-9_-]{11})/g)].map((m) => m[1]))];
    rows.push({ video: url.split('/').pop(), youtubeId: ids[0] ?? '', allIds: ids.join(' ') });
  }
  console.table(rows);
  return rows;
})();
