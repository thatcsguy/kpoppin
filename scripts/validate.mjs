// Validates every data/groups/*.json against the schema and checks
// cross-references. Run by `npm run build`, so bad data never ships.
import fs from 'node:fs';
import path from 'node:path';
import { Group } from '../src/lib/schema.mjs';

const dir = path.resolve('data/groups');
let failed = false;
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
  const raw = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  const res = Group.safeParse(raw);
  const problems = [];
  if (!res.success) {
    for (const issue of res.error.issues) problems.push(`${issue.path.join('.')}: ${issue.message}`);
  } else {
    const g = res.data;
    if (`${g.slug}.json` !== file) problems.push(`slug "${g.slug}" must match filename`);
    const releaseIds = new Set(g.releases.map((r) => r.id));
    for (const s of g.songs) if (s.release && !releaseIds.has(s.release)) problems.push(`song "${s.title}" references unknown release "${s.release}"`);
    const titles = new Set();
    for (const s of g.songs) { if (titles.has(s.title)) problems.push(`duplicate song "${s.title}"`); titles.add(s.title); }
    for (const s of g.songs) if (s.metrics.youtubeViews != null && !s.youtubeId && s.kind !== 'collab') problems.push(`song "${s.title}" has MV views but no youtubeId`);
    for (const m of g.members) if (m.photos.length === 0) console.warn(`  warn: ${file}: ${m.stageName} has no photos`);
  }
  if (problems.length) { failed = true; console.error(`✗ ${file}\n  ${problems.join('\n  ')}`); }
  else console.log(`✓ ${file}`);
}
process.exit(failed ? 1 : 0);
