// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

// TODO(launch): replace with the final domain once chosen.
export default defineConfig({
  site: 'https://alok-patel-portfolio.vercel.app',
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/foundation') })],
  prefetch: { prefetchAll: true },
});
