// Paste into the console on https://kworb.net/spotify/artist/<id>_songs.html .
// Returns [title, totalStreams, dailyStreams, spotifyTrackId] for every row.
// Rows whose title starts with "*" are songs where the group is only featured (use kind "collab").
[...[...document.querySelectorAll('table')].at(-1).querySelectorAll('tbody tr')].map((tr) => {
  const td = tr.querySelectorAll('td');
  const a = tr.querySelector('a[href*="/track/"]');
  const n = (s) => Number(s.replace(/[^0-9]/g, '')) || null;
  return [td[0].innerText.trim(), n(td[1].innerText), n(td[2].innerText), a?.href.match(/track\/(\w+)/)?.[1] ?? null];
});
