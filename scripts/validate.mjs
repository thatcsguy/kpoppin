// Validates every data/groups/*.json against the schema and checks
// cross-references. Run by `npm run build`, so bad data never ships.
import fs from 'node:fs';
import path from 'node:path';
import { Group, PhotoBank, MAX_PER_SHOOT, MIN_SHOOTS } from '../src/lib/schema.mjs';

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
    // Optional photo bank (data/photos/<slug>.json): same per-shoot cap and no duplicates,
    // counted together with the hand-picked photos.
    const bankFile = path.resolve('data/photos', file);
    let bank = { members: {}, group: [] };
    if (fs.existsSync(bankFile)) {
      const b = PhotoBank.safeParse(JSON.parse(fs.readFileSync(bankFile, 'utf8')));
      if (!b.success) for (const issue of b.error.issues) problems.push(`photos/${file} ${issue.path.join('.')}: ${issue.message}`);
      else bank = b.data;
      const ids = new Set(g.members.map((m) => m.id));
      for (const id of Object.keys(bank.members)) if (!ids.has(id)) problems.push(`photos/${file}: unknown member "${id}"`);
    }
    const checkSet = (who, photos) => {
      const perShoot = new Map();
      for (const p of photos) perShoot.set(p.shoot, (perShoot.get(p.shoot) ?? 0) + 1);
      for (const [shoot, n] of perShoot) if (n > MAX_PER_SHOOT) problems.push(`${who} has ${n} photos from shoot "${shoot}" (max ${MAX_PER_SHOOT}); keep the most different ones`);
      const urls = new Set();
      for (const p of photos) { if (urls.has(p.url)) problems.push(`${who} has a duplicate photo ${p.url}`); urls.add(p.url); }
    };
    checkSet('group gallery', [...g.groupPhotos, ...bank.group]);
    for (const m of g.members) {
      checkSet(`${m.stageName} (with photo bank)`, [...m.photos, ...(bank.members[m.id] ?? [])]);
      if (m.photos.length === 0) console.warn(`  warn: ${file}: ${m.stageName} has no photos`);
      const perShoot = new Map();
      for (const p of m.photos) perShoot.set(p.shoot, (perShoot.get(p.shoot) ?? 0) + 1);
      for (const [shoot, n] of perShoot) if (n > MAX_PER_SHOOT) problems.push(`${m.stageName} has ${n} photos from shoot "${shoot}" (max ${MAX_PER_SHOOT}); keep the most different ones`);
      const urls = new Set();
      for (const p of m.photos) { if (urls.has(p.url)) problems.push(`${m.stageName} has a duplicate photo ${p.url}`); urls.add(p.url); }
      if (m.photos.length && perShoot.size < MIN_SHOOTS) console.warn(`  warn: ${file}: ${m.stageName} has only ${perShoot.size} distinct shoots; refill from another source`);
    }
  }
  if (problems.length) { failed = true; console.error(`✗ ${file}\n  ${problems.join('\n  ')}`); }
  else console.log(`✓ ${file}`);
}
process.exit(failed ? 1 : 0);
