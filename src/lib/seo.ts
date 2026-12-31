export const SITE_NAME = 'skyphusion.net';
export const AUTHOR_NAME = 'Conrad Rockenhaus';
export const AUTHOR_EMAIL = 'conrad@skyphusion.org';
export const X_USERNAME = 'rockrockenhaus';
export const DEFAULT_OG_IMAGE = '/og-default.png';
export const DEFAULT_OG_IMAGE_WIDTH = 1200;
export const DEFAULT_OG_IMAGE_HEIGHT = 630;
export const DEFAULT_OG_IMAGE_ALT =
  'skyphusion.net: engineering notes on open source AI, Cloudflare Workers, and self-hosted infrastructure by Conrad Rockenhaus.';

export const FLAGSHIP_NAME = 'Pagefeather';
export const FLAGSHIP_SITE = 'https://www.pagefeather.dev/';
export const FLAGSHIP_REPO = 'https://github.com/skyphusion-labs/pagefeather';

/** Site-wide description. Pagefeather leads; the order is a tested contract (seo.test.ts). */
export const SITE_DESCRIPTION =
  'Pagefeather: WordPress and WooCommerce on Cloudflare Workers, in your own account (pre-alpha, GPL-2.0-or-later, no hosted service). Plus Postern and Vivijure.';

/** Site-wide keywords. Pagefeather terms lead; the order is a tested contract (seo.test.ts). */
export const SITE_KEYWORDS = [
  'Pagefeather',
  'WordPress on Cloudflare',
  'WooCommerce on Cloudflare Workers',
  'WordPress edge hosting',
  'WordPress WebAssembly',
  'Cloudflare Workers',
  'Postern',
  'Vivijure',
  'Skyphusion Labs',
] as const;

/** Blog posts about Pagefeather, by slug. Any featured list shows these first. */
export const PAGEFEATHER_SLUGS = [
  'pagefeather-0-8-0',
  'pagefeather-0-7-2',
  'pagefeather-experimental-edges',
  'pagefeather-0-5-0',
  'wordpress-on-cloudflare',
] as const;

export function isPagefeatherSlug(slug: string): boolean {
  return (PAGEFEATHER_SLUGS as readonly string[]).includes(slug);
}

/** Stable sort: Pagefeather posts first, each group keeps its input order. */
export function pagefeatherFirst<T extends { id: string }>(posts: T[]): T[] {
  return [...posts.filter((p) => isPagefeatherSlug(p.id)), ...posts.filter((p) => !isPagefeatherSlug(p.id))];
}

export const FLAGSHIP_LICENSE_URL = 'https://spdx.org/licenses/GPL-2.0-or-later.html';

/** Maps the SPDX ids we publish to their SPDX page. */
export function licenseUrl(spdx: string): string {
  return `https://spdx.org/licenses/${spdx}.html`;
}

export const NON_AFFILIATION =
  'Not affiliated with or endorsed by WordPress.org or the WordPress Foundation, Automattic (WooCommerce), Cloudflare, or the PHP Group. WordPress is a registered trademark of the WordPress Foundation; WooCommerce is a trademark of Automattic.';

export const PUBLIC_RECORD_URL = 'https://rockenhaus.net/' as const;

export const SOCIAL_PROFILES = [
  `https://x.com/${X_USERNAME}`,
  'https://www.linkedin.com/in/skyphusion/',
  'https://facebook.com/skyphusion',
  'https://instagram.com/skyphusion',
  'https://github.com/skyphusion',
  'https://github.com/skyphusion-labs',
  PUBLIC_RECORD_URL,
  'https://skyphusion.org',
  'https://github.skyphusion.org',
  'https://github.skyphusion.net',
  'https://vivijure.dev',
] as const;

export const PRODUCT_URLS = [
  'https://github.com/skyphusion-labs/pagefeather',
  'https://www.pagefeather.dev',
  'https://github.com/skyphusion-labs/prism',
  'https://github.com/skyphusion-labs/postern',
  'https://github.com/skyphusion-labs/the-hollow-grid',
  'https://github.com/skyphusion-labs/mud-bots',
  'https://github.com/skyphusion-labs/vivijure',
  'https://github.com/skyphusion-labs/slate',
  'https://github.com/skyphusion-labs/SidVicious_exe',
  'https://github.com/skyphusion-labs/common-thread',
  'https://github.com/skyphusion-labs/security-audit',
  'https://github.com/skyphusion-labs/search-mcp',
  'https://github.com/skyphusion-labs/vivijure-backend',
  'https://github.com/skyphusion-labs/vivijure-local-12gb',
  'https://github.com/skyphusion-labs/vivijure-local-16gb',
  'https://github.com/skyphusion-labs/vivijure-upscale',
  'https://skyphusion.org',
  'https://github.skyphusion.org',
  'https://github.skyphusion.net',
  'https://vivijure.dev',
  'https://posternonline.com',
  'https://play.skyphusion.org',
  'https://demo.posternonline.com',
  'https://hollow.skyphusion.org',
  'https://dustfall.skyphusion.org',
] as const;

/** Normalize Astro.site (often trailing slash) so joins never produce //path. */
export function siteOrigin(site: URL | string): string {
  const raw = typeof site === 'string' ? site : site.href;
  return raw.replace(/\/+$/, '') || raw;
}

export function canonicalUrl(pathname: string, site: URL | string): string {
  const base = siteOrigin(site);
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return new URL(path, `${base}/`).href;
}

export function absoluteUrl(path: string, site: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return new URL(path, `${siteOrigin(site)}/`).href;
}

export function tagPath(tag: string): string {
  return `/blog/tags/${encodeURIComponent(tag)}/`;
}

type BreadcrumbItem = {
  name: string;
  url: string;
};

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

type BlogPostingInput = {
  title: string;
  description: string;
  url: string;
  pubDate: Date;
  updatedDate?: Date;
  image?: string;
  tags?: string[];
};

export function blogPostingJsonLd({
  title,
  description,
  url,
  pubDate,
  updatedDate,
  image,
  tags = [],
}: BlogPostingInput) {
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    datePublished: pubDate.toISOString(),
    dateModified: (updatedDate ?? pubDate).toISOString(),
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: 'https://skyphusion.net/about/',
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: 'https://skyphusion.net/',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    url,
  };

  if (image) {
    jsonLd.image = image;
  }

  if (tags.length > 0) {
    jsonLd.keywords = tags.join(', ');
  }

  return jsonLd;
}

export function webSiteJsonLd(site: string) {
  const origin = siteOrigin(site);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: `${origin}/`,
    description: SITE_DESCRIPTION,
    keywords: SITE_KEYWORDS.join(', '),
    about: {
      '@type': 'SoftwareSourceCode',
      name: FLAGSHIP_NAME,
      url: FLAGSHIP_SITE,
      codeRepository: FLAGSHIP_REPO,
      license: FLAGSHIP_LICENSE_URL,
      description:
        'WordPress and WooCommerce on Cloudflare Workers, in your own account. Pre-alpha. There is no hosted Pagefeather service.',
    },
    author: {
      '@type': 'Person',
      name: AUTHOR_NAME,
      url: `${origin}/about/`,
      sameAs: [...SOCIAL_PROFILES, ...PRODUCT_URLS],
    },
    publisher: {
      '@type': 'Organization',
      name: 'Skyphusion Labs',
      url: 'https://skyphusion.org',
      sameAs: [
        'https://github.com/skyphusion-labs',
        'https://github.skyphusion.org',
        'https://github.skyphusion.net',
        'https://skyphusion.net',
        'https://vivijure.dev',
        'https://play.skyphusion.org',
      ],
    },
  };
}

export function blogJsonLd(site: string) {
  const origin = siteOrigin(site);
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `${SITE_NAME} blog`,
    url: `${origin}/blog/`,
    description:
      'Engineering posts on Pagefeather (WordPress on Cloudflare Workers), Postern, Vivijure, Prism, and self-hosted open source from Skyphusion Labs.',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${origin}/`,
    },
  };
}

export function personJsonLd(site: string) {
  const origin = siteOrigin(site);
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: AUTHOR_NAME,
    email: AUTHOR_EMAIL,
    url: `${origin}/about/`,
    description:
      'Conrad Rockenhaus builds Pagefeather (WordPress on Cloudflare Workers), open source AI and Cloudflare infrastructure. Public Michigan court record at rockenhaus.net.',
    sameAs: [...SOCIAL_PROFILES, ...PRODUCT_URLS],
    jobTitle: 'Independent developer',
    worksFor: {
      '@type': 'Organization',
      name: 'Skyphusion Labs',
      url: 'https://skyphusion.org',
      sameAs: [
        'https://github.com/skyphusion-labs',
        'https://github.skyphusion.org',
        'https://github.skyphusion.net',
        'https://www.pagefeather.dev',
        'https://vivijure.dev',
      ],
    },
  };
}

export function projectsJsonLd(
  site: string,
  projects: { name: string; description: string; repo?: string; site?: string; demo?: string; language?: string; license?: string }[],
) {
  const origin = siteOrigin(site);
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Open source projects',
    url: `${origin}/projects/`,
    itemListElement: projects.map((project, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        // A project with public source is SoftwareSourceCode; one without (private, or not yet
        // public) is described only by name and text. The language is GitHub's measured primary
        // language, never assumed.
        '@type': project.repo ? 'SoftwareSourceCode' : 'SoftwareApplication',
        name: project.name,
        description: project.description,
        ...(project.site || project.repo ? { url: project.site ?? project.repo } : {}),
        ...(project.repo ? { codeRepository: project.repo } : {}),
        ...(project.language ? { programmingLanguage: project.language } : {}),
        ...(project.license ? { license: licenseUrl(project.license) } : {}),
        author: {
          '@type': 'Person',
          name: AUTHOR_NAME,
        },
      },
    })),
  };
}
