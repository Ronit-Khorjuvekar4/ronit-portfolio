// RONIT — Concept D · Environment-aware robots.txt protecting previews while allowing noindex discovery.
import type { MetadataRoute } from 'next';
import { resolveSeoConfig, type SeoEnvSource } from '@/lib/seo/config';

/** Builds robots rules: production advertises /sitemap.xml; non-indexable modes omit invalid sitemap URLs. */
export function buildRobotsConfig(env: SeoEnvSource = process.env): MetadataRoute.Robots {
  const seo = resolveSeoConfig(env);

  if (seo.indexingAllowed && seo.canonicalBaseUrl) {
    return {
      rules: [
        {
          userAgent: '*',
          allow: '/',
          disallow: ['/api/'],
        },
      ],
      sitemap: `${seo.canonicalBaseUrl}/sitemap.xml`,
    };
  }

  // Keep HTML pages fetchable so search bots can observe <meta name="robots" content="noindex, nofollow">
  // and X-Robots-Tag headers without advertising an unconfirmed or preview sitemap.
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
  };
}

export default function robots(): MetadataRoute.Robots {
  return buildRobotsConfig(process.env);
}
