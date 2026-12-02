// RONIT — Concept D · Centralized Next.js Metadata builders with strict canonical & indexing guards.
import type { Metadata } from 'next';
import type { CaseStudyRecord } from '@/content/case-studies';
import { siteConfig } from '@/content/site';
import { resolveSeoConfig, type SeoEnvSource } from '@/lib/seo/config';

function buildRobotsDirective(indexingAllowed: boolean): Metadata['robots'] {
  if (indexingAllowed) {
    return {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    };
  }

  return {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
    },
  };
}

function buildVerificationMetadata(
  googleVerification: string,
  bingVerification: string,
): Metadata['verification'] | undefined {
  if (!googleVerification && !bingVerification) {
    return undefined;
  }

  return {
    ...(googleVerification ? { google: googleVerification } : {}),
    ...(bingVerification ? { other: { 'msvalidate.01': bingVerification } } : {}),
  };
}

/** Root layout metadata defining safe metadataBase, title template, robots guard, and webmaster verification. */
export function buildRootMetadata(env: SeoEnvSource = process.env): Metadata {
  const seo = resolveSeoConfig(env);
  const verification = buildVerificationMetadata(seo.googleVerification, seo.bingVerification);

  return {
    ...(seo.canonicalBaseUrl ? { metadataBase: new URL(seo.canonicalBaseUrl) } : {}),
    title: {
      default: siteConfig.defaultTitle,
      template: siteConfig.titleTemplate,
    },
    description: siteConfig.defaultDescription,
    applicationName: siteConfig.siteName,
    authors: [{ name: siteConfig.developerName }],
    creator: siteConfig.developerName,
    robots: buildRobotsDirective(seo.indexingAllowed),
    ...(verification ? { verification } : {}),
  };
}

/** Homepage metadata preserving absolute developer title, self-referencing canonical, and shared OG defaults. */
export function buildHomeMetadata(env: SeoEnvSource = process.env): Metadata {
  const seo = resolveSeoConfig(env);
  const ogImageUrl = seo.canonicalBaseUrl
    ? `${seo.canonicalBaseUrl}${siteConfig.ogImages.home}`
    : undefined;

  return {
    title: {
      absolute: siteConfig.defaultTitle,
    },
    description: siteConfig.defaultDescription,
    ...(seo.canonicalBaseUrl ? { alternates: { canonical: '/' } } : {}),
    openGraph: {
      type: 'website',
      siteName: siteConfig.siteName,
      locale: siteConfig.locale,
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      ...(seo.canonicalBaseUrl ? { url: `${seo.canonicalBaseUrl}/` } : {}),
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                type: 'image/png',
                alt: `${siteConfig.developerName} — ${siteConfig.jobTitle} portfolio preview`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      title: siteConfig.defaultTitle,
      description: siteConfig.defaultDescription,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}

/** Case study route metadata preserving all shared Open Graph defaults alongside project-specific assets. */
export function buildCaseStudyMetadata(
  study: CaseStudyRecord | null,
  env: SeoEnvSource = process.env,
): Metadata {
  if (!study) {
    return {
      title: 'Case Study Not Found',
      description: 'The requested portfolio case study is unavailable or unpublished.',
      robots: buildRobotsDirective(false),
    };
  }

  const seo = resolveSeoConfig(env);
  const fullTitle = `${study.metadata.title} | ${siteConfig.developerName}`;
  const canonicalPath = `/work/${study.slug}`;
  const ogImageUrl = seo.canonicalBaseUrl
    ? `${seo.canonicalBaseUrl}${siteConfig.ogImages.caseStudyPrefix}/${study.slug}.png`
    : undefined;

  return {
    title: study.metadata.title,
    description: study.metadata.description,
    ...(seo.canonicalBaseUrl ? { alternates: { canonical: canonicalPath } } : {}),
    robots: buildRobotsDirective(seo.indexingAllowed),
    openGraph: {
      type: 'article',
      siteName: siteConfig.siteName,
      locale: siteConfig.locale,
      title: fullTitle,
      description: study.metadata.description,
      ...(seo.canonicalBaseUrl ? { url: `${seo.canonicalBaseUrl}${canonicalPath}` } : {}),
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                width: 1200,
                height: 630,
                type: 'image/png',
                alt: `${study.title} — ${study.category} case study preview`,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: ogImageUrl ? 'summary_large_image' : 'summary',
      title: fullTitle,
      description: study.metadata.description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
