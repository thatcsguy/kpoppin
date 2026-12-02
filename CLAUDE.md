# kpoppin

Static Astro site; one JSON file per K-pop group in `data/groups/`.

- Adding or refreshing a group: follow `docs/ADDING_A_GROUP.md` and `docs/RESEARCH_PLAYBOOK.md` (browser snippets in `scripts/browser/`). Never invent numbers: unknown = `null` plus a caveat in the JSON.
- Keep the site clean: no disclaimers, methodology page, source lists, caveats, "estimated" notes or visible photo-credit captions on pages. `sources`/`caveats` are an internal record and are not rendered.
- Photos: Wikimedia Commons (free licences) plus kpopping fan/press galleries (Patrick approved), all hotlinked with credit/license/sourceUrl in the data (shown only on hover and in the lightbox).
- Galleries are for learning faces, so curate for variety (`docs/RESEARCH_PLAYBOOK.md` §5c): tag every photo with a `shoot` key, look at each member's photos (`scripts/browser/contact-sheet.js`), keep at most 2 per shoot/outfit (validation enforces it), favour different eras, hair colours, angles and close-up/full-body/candid mix, and refill thin galleries from another source.
- Hero photo (`groupPhotos[0]`, homepage + top of group page): must show ALL current members with every face clearly visible; prefer red carpet or concert shots (`docs/RESEARCH_PLAYBOOK.md` §5d, check with `scripts/browser/hero-check.js`).
- Ranking weights live in `src/lib/ranking.mjs`; changing them affects every group, so mention it in the PR.
- `npm run build` runs schema validation first; it must pass before a PR.
