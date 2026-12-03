// Schema for one group's data file (data/groups/<slug>.json).
// Plain JS (not TS) so both the Astro build and scripts/validate.mjs can import it.
import { z } from 'zod';
import { CATEGORIES } from './photos.mjs';

const isoDate = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, 'YYYY-MM-DD or YYYY-MM');

/** Where a fact or number came from. Every metric and photo must cite one. */
export const Source = z.object({
  name: z.string(), // e.g. "kworb (Spotify)", "Wikipedia: Nmixx discography"
  url: z.string().url(),
  retrieved: isoDate, // when Claude read it
});

/** An album chart peak: a position number, "NC" (source confirms it did not chart), or null (unknown). */
const ChartPeak = z.union([z.number().int().positive(), z.literal('NC'), z.null()]);

export const Song = z.object({
  title: z.string(),
  release: z.string().optional(), // id of a release in `releases`
  year: z.number().int(),
  kind: z.enum(['title', 'pre-release', 'b-side', 'single', 'unit', 'collab', 'ost', 'other']),
  credited: z.string().optional(), // e.g. "Jiwoo & Kyujin" for unit tracks
  youtubeId: z.string().optional(), // official MV
  spotifyId: z.string().optional(),
  metrics: z.object({
    spotifyStreams: z.number().nonnegative().nullable().default(null),
    youtubeViews: z.number().nonnegative().nullable().default(null),
  }),
  note: z.string().optional(),
});

export const Photo = z.object({
  url: z.string().url(), // hotlinked, never re-hosted unless the license allows it
  alt: z.string(),
  credit: z.string(), // photographer / uploader as the source states it
  license: z.string(), // e.g. "CC BY 3.0", "Official promo (linked, not copied)"
  sourceUrl: z.string().url(), // page the photo came from
  caption: z.string().optional(), // era / event, useful for recognising hair colours etc.
  // Which photoshoot / event / day this photo is from, as "YYYY-MM-DD short-slug"
  // (e.g. "2026-09-11 airport-departure"). Photos showing the same outfit and styling
  // share a key even across dates. Validation caps each member at MAX_PER_SHOOT per key
  // so galleries show varied looks instead of one shoot repeated.
  shoot: z.string().min(1),
  // Gallery filter (concert, stage, event, shoot, fan, airport, sns). Optional: photos
  // without one are categorised from their caption at build time.
  category: z.enum(Object.keys(CATEGORIES)).optional(),
});

/** Most photos of one member from a single shoot (same outfit/styling). */
export const MAX_PER_SHOOT = 2;
/** Fewer distinct shoots than this per member triggers a "refill the gallery" warning. */
export const MIN_SHOOTS = 18;

export const Member = z.object({
  id: z.string(),
  stageName: z.string(),
  hangul: z.string().optional(),
  birthName: z.string().optional(),
  birthday: isoDate.optional(),
  birthplace: z.string().optional(),
  nationality: z.string().optional(),
  positions: z.array(z.string()).default([]),
  heightCm: z.string().optional(),
  mbti: z.string().optional(),
  symbol: z.string().optional(), // representative animal/emoji
  color: z.string().optional(), // representative colour as a CSS colour
  recognitionTips: z.array(z.string()).default([]), // "how to tell them apart"
  facts: z.array(z.string()).default([]),
  photos: z.array(Photo).default([]),
  photoSearch: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
});

export const Release = z.object({
  id: z.string(),
  title: z.string(),
  type: z.enum(['studio album', 'EP', 'single album', 'digital single', 'japanese album', 'other']),
  date: isoDate,
  titleTracks: z.array(z.string()).default([]),
  circlePeak: ChartPeak.optional(),
  salesKor: z.number().optional(),
  certification: z.string().optional(),
  note: z.string().optional(),
});

export const Group = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  hangul: z.string().optional(),
  agency: z.string(),
  debut: isoDate,
  debutSong: z.string().optional(),
  fandom: z.string().optional(),
  tagline: z.string(), // one-sentence "why you should care"
  intro: z.string(), // short paragraph for newcomers
  startHere: z.array(z.object({ title: z.string(), why: z.string() })).default([]),
  formerMembers: z.array(z.object({ name: z.string(), left: z.string(), note: z.string().optional() })).default([]),
  members: z.array(Member),
  groupPhotos: z.array(Photo).default([]),
  releases: z.array(Release),
  songs: z.array(Song),
  // Research record only: kept in the JSON for refreshes, never shown on the site.
  sources: z.record(z.string(), Source).default({}), // keyed by metric name or topic
  lastUpdated: isoDate,
  caveats: z.array(z.string()).default([]),
});

/**
 * The big photo bank for a group: data/photos/<slug>.json, kept apart from the group
 * file because it runs to thousands of entries (one per kpopping post, written by
 * scripts/kpopping-gallery.mjs). Shown after the hand-picked `photos` / `groupPhotos`.
 */
export const PhotoBank = z.object({
  members: z.record(z.string(), z.array(Photo)).default({}),
  group: z.array(Photo).default([]),
});

