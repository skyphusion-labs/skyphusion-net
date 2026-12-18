// Pagefeather is the flagship (skyphusion-net#196). These tests go red if the order regresses.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import {
  NON_AFFILIATION,
  PAGEFEATHER_SLUGS,
  SITE_DESCRIPTION,
  SITE_KEYWORDS,
  pagefeatherFirst,
  projectsJsonLd,
  webSiteJsonLd,
} from './src/lib/seo';
import { PROJECTS } from './src/lib/projects';

describe('flagship SEO', () => {
  it('site description names Pagefeather before Vivijure and states the limits', () => {
    expect(SITE_DESCRIPTION).toContain('Pagefeather');
    expect(SITE_DESCRIPTION.indexOf('Pagefeather')).toBeLessThan(SITE_DESCRIPTION.indexOf('Vivijure'));
    expect(SITE_DESCRIPTION).toMatch(/pre-alpha/);
    expect(SITE_DESCRIPTION).toMatch(/no hosted service/);
  });

  it('keywords lead with Pagefeather and list it before Vivijure', () => {
    expect(SITE_KEYWORDS[0]).toBe('Pagefeather');
    expect(SITE_KEYWORDS.indexOf('Pagefeather')).toBeLessThan(SITE_KEYWORDS.indexOf('Vivijure'));
  });

  it('WebSite JSON-LD leads with Pagefeather', () => {
    const ld = webSiteJsonLd('https://skyphusion.net/') as Record<string, any>;
    expect(ld.description).toBe(SITE_DESCRIPTION);
    expect(ld.keywords.startsWith('Pagefeather')).toBe(true);
    expect(ld.about.name).toBe('Pagefeather');
    expect(ld.author.sameAs.indexOf('https://github.com/skyphusion-labs/pagefeather')).toBeLessThan(
      ld.author.sameAs.indexOf('https://github.com/skyphusion-labs/vivijure'),
    );
  });

  it('projects ItemList puts Pagefeather at position 1', () => {
    const ld = projectsJsonLd('https://skyphusion.net/', PROJECTS) as Record<string, any>;
    expect(ld.itemListElement[0].item.name).toBe('Pagefeather');
  });

  it('pagefeatherFirst moves Pagefeather posts ahead and keeps each group order', () => {
    const input = [
      { id: 'vivijure-first-run' },
      { id: 'pagefeather-0-5-0' },
      { id: 'postern' },
      { id: 'wordpress-on-cloudflare' },
    ];
    expect(pagefeatherFirst(input).map((p) => p.id)).toEqual([
      'pagefeather-0-5-0',
      'wordpress-on-cloudflare',
      'vivijure-first-run',
      'postern',
    ]);
  });

  it('every Pagefeather slug is a real post', () => {
    for (const slug of PAGEFEATHER_SLUGS) expect(existsSync(`src/content/blog/${slug}.md`)).toBe(true);
  });

  it('llms.txt lists Pagefeather first under Primary products', () => {
    const txt = readFileSync('public/llms.txt', 'utf8');
    const first = txt.split('## Primary products\n')[1].split('\n')[0];
    expect(first).toMatch(/^- Pagefeather/);
  });

  it('JSON-LD states the Pagefeather licence as the SPDX URL and carries no ratings, reviews or offers', () => {
    const site = webSiteJsonLd('https://skyphusion.net/') as Record<string, any>;
    expect(site.about.license).toBe('https://spdx.org/licenses/GPL-2.0-or-later.html');
    const list = projectsJsonLd('https://skyphusion.net/', PROJECTS) as Record<string, any>;
    expect(list.itemListElement[0].item.license).toBe('https://spdx.org/licenses/GPL-2.0-or-later.html');
    const all = JSON.stringify([site, list]);
    for (const banned of ['aggregateRating', 'review', 'offers']) expect(all).not.toContain(`"${banned}"`);
  });

  it('copy never says production-ready, managed or a signup, and states the non-affiliation note', () => {
    const copy = [SITE_DESCRIPTION, PROJECTS[0].description, readFileSync('public/llms.txt', 'utf8').split('\n').filter((l) => /pagefeather/i.test(l)).join('\n')].join('\n');
    expect(copy).not.toMatch(/production-ready|sign up|signup|free trial|managed hosting/i);
    expect(NON_AFFILIATION).toMatch(/WordPress Foundation.*Automattic.*Cloudflare.*PHP Group/);
  });
});
