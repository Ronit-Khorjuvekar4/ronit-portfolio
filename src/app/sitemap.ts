// RONIT — Concept D · Dynamic XML Sitemap derived from published case studies only.
import type { MetadataRoute } from 'next';
import { getPublishedCaseStudies } from '@/content/case-studies';
import { resolveCanonicalUrl, resolveSeoConfig, type SeoEnvSource } from '@/lib/seo/config';

/** Generates indexable canonical entries when production indexing is verified; returns empty otherwise. */
export function buildSitemapEntries(env: SeoEnvSource = process.env): MetadataRoute.Sitemap {
  const seo = resolveSeoConfig(env);
  if (!seo.indexingAllowed) {
    return [];
  }

  const homeUrl = resolveCanonicalUrl('/', env);
  if (!homeUrl) {
    return [];
  }

  const entries: MetadataRoute.Sitemap = [{ url: homeUrl }];

  for (const study of getPublishedCaseStudies()) {
    if (!study.caseStudyUrl) continue;
    const canonical = resolveCanonicalUrl(study.caseStudyUrl, env);
    if (canonical) {
      entries.push({ url: canonical });
    }
  }

  return entries;
}

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries(process.env);
}
