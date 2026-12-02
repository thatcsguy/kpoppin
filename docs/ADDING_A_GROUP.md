# Adding (or refreshing) a group

Every group is one JSON file: `data/groups/<slug>.json`. The site renders it;
nothing is fetched when someone views a page. Claude does the research and
writes the file; `npm run build` validates it against `src/lib/schema.mjs`
and refuses to build if anything is malformed.

**Keep the site clean.** Don't add disclaimers, methodology notes, source
lists, "estimated" labels, footnotes or photo-credit captions to pages or
components. `sources` and `caveats` in the JSON are an internal research
record for the next refresh and are never rendered. Photo `credit`,
`license` and `sourceUrl` stay in the data (they show on hover and in the
lightbox only).

`data/groups/nmixx.json` is the reference example. Copy its shape.

**How to actually find each piece of data (tools, snippets, dead ends): see
[`RESEARCH_PLAYBOOK.md`](RESEARCH_PLAYBOOK.md).**

## The prompt

Paste this into Claude (in this repo), replacing the group name:

> Add a page for **<GROUP>** following `docs/ADDING_A_GROUP.md` and
> `docs/RESEARCH_PLAYBOOK.md`. Use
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
| Photos | Wikimedia Commons (free licences) + kpopping fan/press galleries | Commons: `node scripts/commons-photos.mjs "Category:Members of <Group>" "Category:<Group> by year"` (or `scripts/browser/commons-photos.js`); kpopping: playbook §5b. Hotlink the URLs, keep `credit`, `license`, `sourceUrl` and a `shoot` key for every photo. Then curate for variety (playbook §5c): at most 2 photos per shoot/outfit, judged by actually looking at a contact sheet. |

## Checklist before opening the PR

- [ ] `npm run build` passes (it runs `npm run validate` first)
- [ ] Every member has photos; group has at least one `groupPhotos` entry
- [ ] Hero photo (`groupPhotos[0]`, shown on the homepage and at the top of the group page) shows ALL current members with every face clearly visible, landscape, ideally a red carpet or concert/stage shot (playbook §5d; check it with `scripts/browser/hero-check.js`)
- [ ] Galleries curated for variety (playbook §5c): looked at every member's contact sheet, no more than 2 photos of the same shoot/outfit, ~18+ distinct looks per member, last photo is a clear face shot
- [ ] `sources` has an entry for every source used, with `retrieved` dates (internal record, not shown)
- [ ] `caveats` lists anything missing, estimated or inferred (internal record, not shown)
- [ ] No disclaimer or methodology text added to the site
- [ ] Top 10 of the ranking looks sane to a fan (if not, say why in the PR rather than hand-tuning numbers)
