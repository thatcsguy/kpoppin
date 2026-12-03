// Loads all group data files at build time (Vite glob import) and validates them.
import { Group, PhotoBank } from './schema.mjs';

const files = import.meta.glob('../../data/groups/*.json', { eager: true, import: 'default' });
const banks = import.meta.glob('../../data/photos/*.json', { eager: true, import: 'default' });
const bankFor = (slug) => PhotoBank.parse(banks[`../../data/photos/${slug}.json`] ?? {});

export const groups = Object.values(files)
  .map((raw) => Group.parse(raw))
  .map((g) => {
    // Hand-picked photos first, then the bank, as one gallery per member and one for the group.
    const bank = bankFor(g.slug);
    return {
      ...g,
      members: g.members.map((m) => ({ ...m, gallery: [...m.photos, ...(bank.members[m.id] ?? [])] })),
      groupGallery: [...g.groupPhotos, ...bank.group],
    };
  })
  .sort((a, b) => a.name.localeCompare(b.name));

export const getGroup = (slug) => groups.find((g) => g.slug === slug);
