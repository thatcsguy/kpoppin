# Research playbook

How the NMIXX data was actually found, step by step, including the dead ends.
Follow this when adding a group; `ADDING_A_GROUP.md` says *what* goes in the
file, this says *how to get it fast*.

## 0. Know your access first

Claude's cloud sandbox has almost no direct web access (npm works; kworb,
Wikipedia, Commons, YouTube don't). Two tools do work:

| Tool | Good for | Fails on |
|---|---|---|
| **web-fetch / web search** | Wikipedia articles, kworb pages, IMVDb, kprofiles, news articles | YouTube (bot wall), Commons API, any URL not seen in search results |
| **Desktop built-in browser** (`Claude_Browser`, needs Patrick's app open) | Running JS on a page: Commons API, IMVDb, kworb tables, news embeds | Nothing so far; it's the most reliable path |

Rule of thumb: use web-fetch for reading prose, and the built-in browser plus
the snippets in `scripts/browser/` for anything tabular or API-shaped. Same-origin
`fetch()` from a page on that site sidesteps CORS.

## 1. Spotify streams (≈2 min)

1. Web-search `kworb <group> spotify` to find any kworb track page; it links to the
   artist page, which links to **Songs** (`kworb.net/spotify/artist/<id>_songs.html`).
2. In the browser on that page, run `scripts/browser/kworb-spotify-songs.js`. You get
   title, total streams, daily streams and the Spotify track ID for every song.
3. Rows starting with `*` are songs where the group is only featured: use `kind: "collab"`.
   Drop instrumentals, remixes and alternate-language versions.
4. Note the page's "Last updated" date in `sources.spotify.name`.

Gotcha: some songs simply aren't on the list (NMIXX's *Party O'Clock* and *Roller
Coaster*). Leave Spotify `null` and add a caveat, don't guess.

## 2. MV views and YouTube IDs (≈3 min)

1. **IMVDb first**: open `imvdb.com/n/<group>` in the browser and run
   `scripts/browser/imvdb-mvs.js`. It returns every video with its YouTube ID. The artist
   page also shows view counts (rounded to 0.1M), and they matched kworb exactly where both list a video.
2. **Exact counts**: the agency's kworb channel page (e.g.
   `kworb.net/youtube/artist/jypentertainment.html`) lists exact totals, but only for the
   bigger, older videos. Use it where it covers a song; IMVDb for the rest.
3. kworb video pages (`kworb.net/youtube/video/<id>.html`) for newer "trending" videos show
   daily views plus a **yearly estimate**, not a total. Usable as a labelled estimate.
4. Not on IMVDb yet (very new MVs)? The Soompi "Watch: <group> ... MV" article embeds
   it: the first YouTube iframe under the newest "Updated" heading is the MV.
5. Every song with `youtubeViews` must have `youtubeId`; validation enforces it.

Dead ends: kworb has no per-artist YouTube page for many groups (searching the archive
didn't find NMIXX); youtube.com itself returns a bot wall to web-fetch.

## 3. Chart peaks, sales, track lists (≈3 min)

1. Web-fetch `en.wikipedia.org/wiki/<Group>_discography`. Ask for: every album/EP/single
   album (date, KOR peak, sales, certification, title track), the singles table with
   **every chart column named**, the "other charted songs" table, and collaborations.
2. `KOR` = Circle Digital Chart → `circlePeak`. `WW` / Billboard Global → `globalPeak`.
   "—" in a table means `"NC"`; absent from all tables means `null`.
3. Track lists: web-fetch each album's Wikipedia article. Smaller releases often have no
   article; fall back to Soompi's comeback article (track lists there are usually images,
   so the release year + Spotify list is the practical fallback; mark it as inferred in caveats).

## 4. Member profiles (≈2 min)

Web-fetch the group's kprofiles page (search `kprofiles <group> members profile`).
Ask for stage/birth names, birthday, birthplace, nationality, positions, height, MBTI,
representative animal/colour, and distinctive facts. Paraphrase. Cross-check birthdays
and the leader against Wikipedia.

Turn facts into `recognitionTips` only when they help tell members apart in a video
(tallest, main rapper, leader, maknae, signature habit). Don't describe faces.

## 5. Photos (≈2 min)

1. Commons categories follow the pattern `Category:Members of <Group>` →
   `Category:<Member>` → `Category:<Member> by year`. Check `Category:<Group>` first;
   capitalisation matters (`Category:NMIXX` was a redirect to `Category:Nmixx`).
2. In the browser on any commons.wikimedia.org page, run
   `scripts/browser/commons-photos.js` with the two category names. It walks
   sub-categories, drops signatures/logos, and picks up to 12 photos per member spread
   over time (different eras help recognition).
3. Paste the JSON into the group file. Make the first `groupPhotos` entry a landscape
   group shot (it's the hero image).
4. Sanity-check the picks: duo photos land in both members' categories, and a few
   uploads are mis-categorised.

## 6. Finish

- `npm run build` (validates).
- Print the top 15 ranking and eyeball it: does it match what a fan would say? If a
  song looks wrong, check its data, not the weights.
- List every gap in `caveats` (internal record for the next refresh; it is not shown on the site).

## 5b. Fan photos from kpopping (≈5 min, Patrick approved hotlinking these)

Commons is thin for newer groups. kpopping has fan-taken, SNS, music-show and
photoshoot galleries with far more variety.

1. In the browser on any kpopping.com page, find each member's idol slug (e.g.
   `kpopping.com/profiles/idol/Lily3`); the profile page exposes the numeric idolId.
2. Same-origin `fetch('/api/photos?idolId=<id>&limit=50&offset=0&sort=new')` returns posts
   with `src`, `slug`, `title`, `photoDate`, `category`. Page with `offset`.
3. Keep solo posts (title names the member and no other member), bucket by half-year,
   round-robin across categories, and take ~24 spread over time.
4. Photo fields: `url` = the image src, `sourceUrl` = `https://kpopping.com/kpics/<slug>`,
   `credit` = "kpopping (<category>)". Images need `referrerpolicy="no-referrer"`
   (the components already set it); a hotlink that dies is hidden automatically.
