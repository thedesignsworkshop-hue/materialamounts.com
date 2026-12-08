import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Site URL is a placeholder until materialamounts.com is bought and connected by the owner.
// Change this to https://materialamounts.com after the domain is live.
export default defineConfig({
  site: 'https://materialamounts.com',
  output: 'static',
  integrations: [sitemap()],
});
