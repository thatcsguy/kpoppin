# Adding (or refreshing) a group

Every group is one JSON file: `data/groups/<slug>.json`. The site renders it;
nothing is fetched when someone views a page. Claude does the research and
writes the file; `npm run build` validates it against `src/lib/schema.mjs`
and refuses to build if anything is malformed.

`data/groups/nmixx.json` is the reference example. Copy its shape.

## The prompt

Paste this into Claude (in this repo), replacing the group name:

> Add a page for **<GROUP>** following `docs/ADDING_A_GROUP.md`. Use
> `data/groups/nmixx.json` as the template. Real numbers only, with sources;
> if you can't get a number, leave it `null` and add a caveat. Then run
> `npm run build` and open a PR with a short summary of the top 10 songs and
> any gaps.

To refresh an existing group: "Refresh the numbers for **<GROUP>** following
`docs/ADDING_A_GROUP.md`." Update metrics, `retrieved` dates, `lastUpdated`,
and add any new releases, songs and photos.

## Where each field comes from

| Data | Source | Notes |
|---|---|---|
| Spotify all-time + daily streams, track IDs | `kworb.net/spotify/artist/<spotify-artist-id>_songs.html` | Find the artist ID from any kworb track page. Rows marked `*` are songs led by another artist: use `kind: "collab"`. Skip instrumentals, remixes and alternate-language versions. |
| MV views, YouTube IDs | kworb YouTube pages (the agency's channel page, e.g. `kworb.net/youtube/artist/jypentertainment.html`) | Fall back to IMVDb (`imvdb.com/n/<group>`) for MVs kworb doesn't list; note those as rounded in `song.note`. Every song with `youtubeViews` must also have its `youtubeId` (validation enforces it): IMVDb video pages embed the YouTube ID. Performance videos, visualizers and story films are not MVs: leave `youtubeViews` null. |
| Circle Digital Chart peaks, Billboard global peaks, album sales and certifications | Wikipedia "<Group> discography" | `"NC"` only when the table lists the song with "—". If the song isn't in any table, use `null` (unknown). The ranking treats these differently on purpose. |
| Track lists | Wikipedia album articles | Each song's `release` must match a release `id`. |
| Member profiles | Wikipedia + kprofiles.com | Paraphrase; don't copy text. `recognitionTips` should be things that genuinely help tell members apart (height, role in songs, habits), not guesses about looks. |
| Photos | Wikimedia Commons only | Run `node scripts/commons-photos.mjs "Category:Members of <Group>" "Category:<Group> by year"`. Hotlink the URLs, keep `credit`, `license` and `sourceUrl` for every photo. Never re-host or use photos without a free licence. |

## Network notes

Claude's cloud sandbox may not reach kworb, Wikipedia or Commons directly.
What worked for NMIXX: web-fetch for kworb/Wikipedia/IMVDb, and the Claude
desktop app's built-in browser (running the `commons-photos.mjs` logic in the
console on a commons.wikimedia.org page) for photos.

## Checklist before opening the PR

- [ ] `npm run build` passes (it runs `npm run validate` first)
- [ ] Every member has photos; group has at least one `groupPhotos` entry (the first is the hero image)
- [ ] `sources` has an entry for every source used, with `retrieved` dates
- [ ] `caveats` lists anything missing, estimated or inferred
- [ ] Top 10 of the ranking looks sane to a fan (if not, say why in the PR rather than hand-tuning numbers)
