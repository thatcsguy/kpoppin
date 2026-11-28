# kpoppin

Static Astro site; one JSON file per K-pop group in `data/groups/`.

- Adding or refreshing a group: follow `docs/ADDING_A_GROUP.md` and `docs/RESEARCH_PLAYBOOK.md` (browser snippets in `scripts/browser/`). Never invent numbers: unknown = `null` plus a caveat in the JSON.
- Keep the site clean: no disclaimers, methodology page, source lists, caveats, "estimated" notes or visible photo-credit captions on pages. `sources`/`caveats` are an internal record and are not rendered.
- Photos: Wikimedia Commons (free licences) plus kpopping fan/press galleries (Patrick approved), all hotlinked with credit/license/sourceUrl in the data (shown only on hover and in the lightbox).
- Ranking weights live in `src/lib/ranking.mjs`; changing them affects every group, so mention it in the PR.
- `npm run build` runs schema validation first; it must pass before a PR.
