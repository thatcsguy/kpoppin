// Popularity ranking: a weighted blend of several metrics so no single
// platform's bias (Spotify = international/streaming fans, YouTube = MV
// hype + fandom streaming, Circle = Korean general public) decides alone.
//
// Everything here is deliberately simple and shown on the site's
// methodology page, so a reader can check any song's score by hand.

export const METRICS = {
  spotifyStreams: {
    label: 'Spotify streams (all-time)',
    short: 'Spotify',
    weight: 0.3,
    kind: 'count',
    why: 'Best global measure of what people actually replay. Skews international and toward older songs (more time to accumulate).',
  },
  youtubeViews: {
    label: 'Official MV views',
    short: 'MV views',
    weight: 0.25,
    kind: 'count',
    why: 'Captures MV-driven hype. Inflated by organised fandom streaming and only exists for songs with an MV, so b-sides skip it rather than score zero.',
  },
  circlePeak: {
    label: 'Circle Digital Chart peak (Korea)',
    short: 'Circle peak',
    weight: 0.25,
    kind: 'peak',
    maxPosition: 200,
    why: 'The Korean general public. Corrects for international-fandom skew; a song that never charted in Korea scores 0 here.',
  },
  spotifyDaily: {
    label: 'Spotify daily streams (current)',
    short: 'Daily',
    weight: 0.15,
    kind: 'count',
    why: 'Momentum: what people are listening to right now. Offsets the head start older songs get on all-time totals.',
  },
  globalPeak: {
    label: 'Billboard global chart peak',
    short: 'Global peak',
    weight: 0.05,
    kind: 'peak',
    maxPosition: 200,
    why: 'Small bonus for genuine worldwide breakouts. Rarely available, so it is weighted lightly.',
  },
};

/** Song kinds that are not ranked (not really "the group's songs"). */
export const UNRANKED_KINDS = new Set(['collab', 'ost', 'other']);

const log = (v) => Math.log10(v + 1);

/**
 * Score each song 0–100.
 * - count metrics: log scale, min–max within this group's ranked songs
 *   (so 10M vs 100M matters as much as 100M vs 1B).
 * - peak metrics: 1 - log(peak)/log(max+1); #1 → 1.0, #10 ≈ 0.57, #100 ≈ 0.13, "NC" → 0.
 * - null (unknown / not applicable): metric skipped, the song's other weights renormalise.
 */
export function rankSongs(songs, metrics = METRICS) {
  const pool = songs.filter((s) => !UNRANKED_KINDS.has(s.kind));

  const ranges = {};
  for (const [key, m] of Object.entries(metrics)) {
    if (m.kind !== 'count') continue;
    const vals = pool.map((s) => s.metrics[key]).filter((v) => typeof v === 'number' && v > 0);
    ranges[key] = vals.length ? { min: log(Math.min(...vals)), max: log(Math.max(...vals)) } : null;
  }

  const scored = pool.map((song) => {
    const parts = {};
    let weightUsed = 0;
    let total = 0;
    for (const [key, m] of Object.entries(metrics)) {
      const raw = song.metrics[key];
      let s = null;
      if (m.kind === 'count' && typeof raw === 'number' && ranges[key]) {
        const { min, max } = ranges[key];
        s = max === min ? 1 : (log(raw) - min) / (max - min);
        s = Math.max(0, Math.min(1, s));
      } else if (m.kind === 'peak') {
        if (raw === 'NC') s = 0;
        else if (typeof raw === 'number') s = Math.max(0, 1 - Math.log(raw) / Math.log(m.maxPosition + 1));
      }
      parts[key] = s;
      if (s !== null) {
        weightUsed += m.weight;
        total += m.weight * s;
      }
    }
    const score = weightUsed > 0 ? (total / weightUsed) * 100 : 0;
    const coverage = weightUsed / Object.values(metrics).reduce((a, m) => a + m.weight, 0);
    return { song, parts, score, coverage };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.map((r, i) => ({ ...r, rank: i + 1 }));
}
