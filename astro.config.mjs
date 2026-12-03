import { defineConfig } from 'astro/config';
import sanity from '@sanity/astro';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://chathurakulathunga.com',
  prefetch: {
    prefetchAll: true,
    defaultStrategy: 'viewport',
  },
  integrations: [
    sanity({
      projectId: 'xsg8551p',
      dataset: 'production',
      useCdn: false,
      apiVersion: '2024-05-30',
    }),
    sitemap(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});