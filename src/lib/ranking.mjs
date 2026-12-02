// Popularity ranking: a weighted blend of two all-time totals, both read from
// kworb tables so a refresh is cheap: Spotify streams (what people actually
// replay, skews international) and official MV views (MV-driven hype and
// fandom streaming). Spotify weighs a bit more because MV views are easier to
// inflate and only exist for songs with an MV.
//
// A song missing one metric (e.g. a b-side with no MV) is scored on the other.

export const METRICS = {
  spotifyStreams: {
    label: 'Spotify streams (all-time)',
    short: 'Spotify',
    weight: 0.6,
    why: 'Best global measure of what people actually replay. Skews international and toward older songs (more time to accumulate).',
  },
  youtubeViews: {
    label: 'Official MV views',
    short: 'MV views',
    weight: 0.4,
    why: 'Captures MV-driven hype. Inflated by organised fandom streaming and only exists for songs with an MV, so b-sides skip it rather than score zero.',
  },
};

/** Song kinds that are not ranked (not really "the group's songs"). */
export const UNRANKED_KINDS = new Set(['collab', 'ost', 'other']);

const log = (v) => Math.log10(v + 1);

/**
 * Score each song 0–100.
 * - count metrics: log scale, min–max within this group's ranked songs
 *   (so 10M vs 100M matters as much as 100M vs 1B).
 * - null (unknown / not applicable): metric skipped, the song is scored on the other one.
 */
export function rankSongs(songs, metrics = METRICS) {
  const pool = songs.filter((s) => !UNRANKED_KINDS.has(s.kind));

  const ranges = {};
  for (const [key, m] of Object.entries(metrics)) {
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
      if (typeof raw === 'number' && ranges[key]) {
        const { min, max } = ranges[key];
        s = max === min ? 1 : (log(raw) - min) / (max - min);
        s = Math.max(0, Math.min(1, s));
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
