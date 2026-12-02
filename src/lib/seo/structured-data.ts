// RONIT — Concept D · Schema.org JSON-LD graph builders keyed off verified canonical URLs.
import type { CaseStudyRecord } from '@/content/case-studies';
import { profile } from '@/content/profile';
import { siteConfig } from '@/content/site';
import { resolveSeoConfig, type SeoEnvSource } from '@/lib/seo/config';

export interface JsonLdGraph {
  '@context': 'https://schema.org';
  '@graph': Record<string, unknown>[];
}

function slugifyFragment(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Builds homepage WebSite, Person, ProfilePage, and Service entities when canonicalBaseUrl is confirmed. */
export function buildHomeStructuredData(
  env: SeoEnvSource = process.env,
): JsonLdGraph | null {
  const { canonicalBaseUrl } = resolveSeoConfig(env);
  if (!canonicalBaseUrl) {
    return null;
  }

  const websiteId = `${canonicalBaseUrl}/#website`;
  const personId = `${canonicalBaseUrl}/#person`;
  const profileId = `${canonicalBaseUrl}/#profile`;
  const homeUrl = `${canonicalBaseUrl}/`;

  const personEntity: Record<string, unknown> = {
    '@type': 'Person',
    '@id': personId,
    name: profile.name,
    jobTitle: profile.title,
    description: siteConfig.defaultDescription,
    url: homeUrl,
    homeLocation: {
      '@type': 'Place',
      name: siteConfig.locationLabel,
    },
    knowsAbout: [...siteConfig.knownCapabilities],
    ...(siteConfig.verifiedSocialUrls.length > 0
      ? { sameAs: [...siteConfig.verifiedSocialUrls] }
      : {}),
  };

  const websiteEntity = {
    '@type': 'WebSite',
    '@id': websiteId,
    url: homeUrl,
    name: siteConfig.siteName,
    description: siteConfig.defaultDescription,
    inLanguage: siteConfig.language,
    publisher: { '@id': personId },
  };

  const profilePageEntity = {
    '@type': 'ProfilePage',
    '@id': profileId,
    url: homeUrl,
    name: siteConfig.defaultTitle,
    description: siteConfig.defaultDescription,
    isPartOf: { '@id': websiteId },
    mainEntity: { '@id': personId },
  };

  const serviceEntities = siteConfig.services.map((service) => ({
    '@type': 'Service',
    '@id': `${canonicalBaseUrl}/#service-${slugifyFragment(service.title)}`,
    name: service.title,
    serviceType: service.title,
    description: service.desc,
    provider: { '@id': personId },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [websiteEntity, personEntity, profilePageEntity, ...serviceEntities],
  };
}

/** Builds WebPage, CreativeWork (case study), Person reference, and BreadcrumbList entities cleanly. */
export function buildCaseStudyStructuredData(
  study: CaseStudyRecord | null,
  env: SeoEnvSource = process.env,
): JsonLdGraph | null {
  if (!study || !study.published) {
    return null;
  }

  const { canonicalBaseUrl } = resolveSeoConfig(env);
  if (!canonicalBaseUrl) {
    return null;
  }

  const canonicalUrl = `${canonicalBaseUrl}/work/${study.slug}`;
  const websiteId = `${canonicalBaseUrl}/#website`;
  const personId = `${canonicalBaseUrl}/#person`;
  const webPageId = `${canonicalUrl}#webpage`;
  const creativeWorkId = `${canonicalUrl}#case-study`;
  const breadcrumbId = `${canonicalUrl}#breadcrumb`;

  const desktopImageUrl = study.screenshots.desktop
    ? `${canonicalBaseUrl}${study.screenshots.desktop.src}`
    : undefined;

  const webPageEntity: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': webPageId,
    url: canonicalUrl,
    name: `${study.metadata.title} | ${profile.name}`,
    description: study.metadata.description,
    inLanguage: siteConfig.language,
    isPartOf: { '@id': websiteId },
    about: { '@id': creativeWorkId },
    breadcrumb: { '@id': breadcrumbId },
    ...(desktopImageUrl
      ? {
          primaryImageOfPage: {
            '@type': 'ImageObject',
            url: desktopImageUrl,
            width: study.screenshots.desktop?.width,
            height: study.screenshots.desktop?.height,
          },
        }
      : {}),
  };

  const creativeWorkEntity: Record<string, unknown> = {
    '@type': 'CreativeWork',
    '@id': creativeWorkId,
    name: `${study.title} — Website Case Study`,
    headline: study.title,
    description: study.summary,
    url: canonicalUrl,
    genre: study.category,
    author: { '@id': personId },
    isPartOf: { '@id': websiteId },
    ...(desktopImageUrl ? { image: desktopImageUrl } : {}),
    about: {
      '@type': 'WebSite',
      name: study.title,
      ...(study.liveUrl ? { url: study.liveUrl } : {}),
    },
  };

  const breadcrumbEntity = {
    '@type': 'BreadcrumbList',
    '@id': breadcrumbId,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${canonicalBaseUrl}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: study.title,
        item: canonicalUrl,
      },
    ],
  };

  const personSummary = {
    '@type': 'Person',
    '@id': personId,
    name: profile.name,
    url: `${canonicalBaseUrl}/`,
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [personSummary, webPageEntity, creativeWorkEntity, breadcrumbEntity],
  };
}
