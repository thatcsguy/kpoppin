# kpoppin

A static site that makes getting into a K-pop group fast. Each group page has:

- **Most popular songs**, ranked by a weighted blend of Spotify streams, MV views, Korean chart peaks (Circle), current momentum and global chart peaks, so no single platform's bias decides. The weights and maths live in [`src/lib/ranking.mjs`](src/lib/ranking.mjs): counts are log-scaled between the group's least- and most-played songs, chart peaks score `1 − log(peak)/log(201)`, and missing data is skipped (other weights scale up) rather than counted as zero.
- **Every member** with a profile, "how to spot them" tips and a gallery of photos (hotlinked from Wikimedia Commons and kpopping; credit and licence are on hover and in the lightbox).
- **Discography**, newest first, with title tracks and MV links.

Group data is researched by Claude and stored as one JSON file per group in [`data/groups/`](data/groups). Pages are generated from that at build time; nothing is scraped when someone visits.

The site is deliberately clean: no methodology page, footers, source lists, caveats or "estimated" notes. Sources and caveats are still recorded in each JSON file for the next refresh, they just aren't rendered.

## Run it

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # validates data, then builds to dist/
```

Built with [Astro](https://astro.build). `dist/` is plain HTML/CSS. Pushes to `main` deploy to GitHub Pages (https://thatcsguy.github.io/kpoppin/) via `.github/workflows/deploy.yml`.

## Add a group

See [docs/ADDING_A_GROUP.md](docs/ADDING_A_GROUP.md). Short version: ask Claude to "add a page for <group> following docs/ADDING_A_GROUP.md".

## Layout

```
data/groups/<slug>.json   one file per group (the only thing Claude edits to add a group)
src/lib/schema.mjs        data schema (zod); build fails on bad data
src/lib/ranking.mjs       ranking metrics, weights, scoring
src/components/           SongRanking, Members, Discography
src/pages/                index, groups/[slug]
scripts/validate.mjs      schema + cross-reference checks
scripts/commons-photos.mjs  collects credited Commons photos for members
```
