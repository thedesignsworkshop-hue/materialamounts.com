import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Site URL: live domain, connected 9 Dec 2026.
export default defineConfig({
  site: 'https://materialamounts.com',
  output: 'static',
  integrations: [sitemap()],
});
