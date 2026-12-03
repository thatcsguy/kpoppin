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
   title, total streams and the Spotify track ID for every song.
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

## 3. Releases and track lists (≈3 min)

The ranking only uses Spotify streams and MV views, so song chart peaks are not needed.

1. Web-fetch `en.wikipedia.org/wiki/<Group>_discography`. Ask for every album/EP/single
   album (date, KOR album-chart peak, sales, certification, title track) and collaborations.
   The album peak goes in the release's `circlePeak` ("—" means `"NC"`, unknown means `null`).
2. Track lists: web-fetch each album's Wikipedia article. Smaller releases often have no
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
   sub-categories, drops signatures/logos, tags each photo with a `shoot` key and picks up
   to 12 photos per member spread over time, at most 2 per shoot (different eras help
   recognition).
3. Paste the JSON into the group file. The first `groupPhotos` entry is the hero
   image: pick it with §5d, not just the first group shot the script found.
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
   round-robin across categories, and take ~30 candidates spread over time (more than you
   need: step 5c will cut some).
4. Photo fields: `url` = the image src, `sourceUrl` = `https://kpopping.com/kpics/<slug>`,
   `credit` = "kpopping (<category>)". Images need `referrerpolicy="no-referrer"`
   (the components already set it); a hotlink that dies is hidden automatically.
   `shoot` = `"<YYYY-MM-DD> <short-event-slug>"` from the title's YYMMDD prefix
   (kpopping's `photoDate` is sometimes wrong).

## 5c. Curate each gallery for variety (≈5 min, required)

The point of the galleries is learning faces, so a member needs many *different looks*,
not many photos. Commons uploaders post 4 to 7 frames of one airport walk or press event,
and a music-show day often shows up again as an SNS post in the same outfit. Raw count
is not the goal: 20 distinct looks beat 40 photos of 8 looks.

1. **Group candidates by shoot.** Every photo has a `shoot` key
   (`"YYYY-MM-DD short-slug"`). Same date + same event = same key. Use the metadata
   first: kpopping titles/YYMMDD prefixes, Commons file names (numbered series like
   `… Airport Departure 1/3/4`), captions and uploader.
2. **Then look at them.** Open the group page (dev server, preview or the live site) in
   the browser and run `scripts/browser/contact-sheet.js`: it shows every member's photos
   as numbered thumbnails (indexes = `photos` array order). Screenshot it and look for
   the same outfit, hair and styling. When one look spans several dates or events
   (a tour outfit, two airport days in the same jacket, a photoshoot drip-fed over a
   week), give those photos one shared `shoot` key (e.g. `"2026-03 world-tour-stage-outfit"`).
3. **Keep at most 2 per shoot**, and only 2 when they really differ (a face close-up
   plus a full-body shot). Prefer, in order: different eras and hair colours, then
   angle and expression, then a mix of close-up face shots, full-body shots, stage
   shots and candid/SNS selfies. Drop collages, tiny or far-away shots, and shots where
   the face is hidden (masks, hoods, blur) when there is anything better.
4. **Refill thin galleries.** If a member ends up under ~18 distinct shoots
   (`npm run validate` warns), pull more candidates from kpopping (5b) or Commons for
   dates and events not already covered, look at them the same way, and add the best.
5. The last photo in a member's list is also their portrait at the top of their card:
   make it a clear, recent face shot.

`npm run validate` enforces the cap (more than 2 photos sharing a `shoot` key fails the
build, as does the same URL twice) and warns about thin galleries. It can't see outfits,
so step 2 is still on you.

## 5d. Pick the hero photo (≈5 min, required)

`groupPhotos[0]` is the group's picture on the homepage and at the top of its page, so it
is the first thing anyone sees. It must:

- **Show every current member.** Count the people against `members`; a photo missing one
  member (hiatus, injury, a pre-debut or pre-lineup-change shot) does not qualify. Extra
  people (dancers, MCs) are fine only if the members are clearly the focus.
- **Show every face clearly.** Faces toward the camera, nobody hidden behind someone else,
  no sunglasses, masks, hoods or backs to the camera, and members big enough to recognise:
  no far-away stadium or arena-wide shots where they're specks.
- **Be landscape** (roughly 4:3 to 2:1). The site shows it uncropped, so a portrait shot
  would be huge and a panorama would make everyone tiny.

Prefer, in order: **red carpet / photo wall** shots (award shows, showcases, brand photo
calls: everyone lined up facing the camera), then **concert or music-show stage** shots
where all members are close and facing front, then anything else that meets the rules.
Airport, behind-the-scenes and fan-meeting candids are a last resort. Newer beats older
when both qualify, so the line-up and hair match the current era.

Where to look: the group's Commons category and `Category:<Group> by year` (award-show and
showcase press photos from TV10 / K-POPIT are usually ideal), then kpopping group posts
(search `kpopping.com/kpics` for `<group>` + `red carpet`, `photowall`, `showcase`,
`awards`, `concert`) with the usual fan-photo fields (§5b).

Check it by looking, not by the caption: run `scripts/browser/hero-check.js` on the
homepage (live site or dev server) and count faces in each group's hero. Put the
member names left to right in `alt` when you can tell them apart.

## 5e. Photo bank: every kpopping post (≈10 min, piloted on aespa)

On top of the hand-picked `photos` / `groupPhotos`, a group can have a photo bank at
`data/photos/<slug>.json`: one cover photo per kpopping post, for every member and for the
group, often 800+ per member. The page shows the hand-picked photos first, then the bank,
with category filter chips (concerts, music shows, events, shoots, fan events, airport, SNS)
and "Show more"; the group's bank fills the "Group photos" section.

1. On any kpopping.com page, set the member/group UUIDs in
   `scripts/browser/kpopping-posts.js` and run it (lists every post, ~1.2s per 100, stops
   on 429). Export each key with `window._dump('<id>')` and merge into one JSON file.
2. `node scripts/kpopping-gallery.mjs <slug> <dump.json>` writes the bank: solo posts only
   for members (another member named or tagged = skipped), whole-group posts only for the
   group, `shoot` = date + event words (max 2 per shoot, counted with the hand-picked
   photos), `category` guessed from the title by `categorize()` in `src/lib/photos.mjs`.
   Add the member's alternate names to `NAMES` in the script first.
3. Spot-check by looking: fetch the pushed bank from raw.githubusercontent on a kpopping
   tab and render a numbered sheet of every ~10th photo per member plus the first ~80
   group photos. Fix bad categories with an explicit `category` on the photo.

Thumbnails: the grid uses `thumb()` (Commons' own 500px thumbs; kpopping's newer r2 photos
through the wsrv.nl proxy). Older kpopping uploads (`kpopping.com/documents/…`) block
proxies and load full size, which is why the grid lazy-loads and grows in batches.
