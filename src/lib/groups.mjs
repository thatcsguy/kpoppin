// Loads all group data files at build time (Vite glob import) and validates them.
import { Group } from './schema.mjs';

const files = import.meta.glob('../../data/groups/*.json', { eager: true, import: 'default' });

export const groups = Object.values(files)
  .map((raw) => Group.parse(raw))
  .sort((a, b) => a.name.localeCompare(b.name));

export const getGroup = (slug) => groups.find((g) => g.slug === slug);
