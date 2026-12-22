import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import cloudflare from '@astrojs/cloudflare';
import { buildSiteLastmodMap } from './scripts/site-lastmod.mjs';

// lastmod for every page, not only posts (skyphusion-net#153).
const siteLastmod = buildSiteLastmodMap();

export default defineConfig({
  site: 'https://skyphusion.net',
  integrations: [
    sitemap({
      serialize(item) {
        const pathname = new URL(item.url).pathname;
        const lastmod = siteLastmod.get(pathname);

        if (lastmod) {
          return { ...item, lastmod: lastmod.toISOString() };
        }

        return item;
      },
    }),
  ],

  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true,
    },
  },

  // The site is fully prerendered and the Worker is assets only (skyphusion-net#200).
  // The adapter otherwise adds a SESSION (KV) and an IMAGES binding to the deploy.
  // `session: false` turns sessions off. `compile` optimizes images at build time,
  // so no IMAGES binding is needed. scripts/check-bindings.mjs holds this in CI.
  session: false,
  adapter: cloudflare({ imageService: 'compile' }),
});
