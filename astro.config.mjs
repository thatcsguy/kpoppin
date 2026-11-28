import { defineConfig } from 'astro/config';

// Static output, deployed to GitHub Pages at https://thatcsguy.github.io/kpoppin/
// (see .github/workflows/deploy.yml). Change `site`/`base` for a custom domain.
export default defineConfig({
  output: 'static',
  site: 'https://thatcsguy.github.io',
  base: '/kpoppin/',
});
