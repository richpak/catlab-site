import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://www.catlab.org',
  outDir: './dist.nosync',
  trailingSlash: 'always',
  integrations: [sitemap()],
});
