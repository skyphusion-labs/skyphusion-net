import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'skyphusion-net',
    compatibilityDate: '2026-05-13',
    compatibilityFlags: ['global_fetch_strictly_public'],
    domains: ['skyphusion.net', 'www.skyphusion.net'],
    observability: { enabled: true },
    env: { ASSETS: bindings.assets() },
  },
});
