// RONIT — Concept D · Automated technical SEO, canonical guard, preview noindex, sitemap, robots, and JSON-LD tests.
import assert from 'node:assert/strict';
import test from 'node:test';
import buildRobotsDefault, { buildRobotsConfig } from '@/app/robots';
import { buildSitemapEntries } from '@/app/sitemap';
import { serializeJsonLd } from '@/components/seo/JsonLd';
import {
  getCaseStudyBySlug,
  getPublishedCaseStudies,
} from '@/content/case-studies';
import { siteConfig } from '@/content/site';
import {
  parseCanonicalSiteUrl,
  resolveCanonicalUrl,
  resolveSeoConfig,
} from '@/lib/seo/config';
import {
  buildCaseStudyMetadata,
  buildHomeMetadata,
  buildRootMetadata,
} from '@/lib/seo/metadata';
import {
  buildCaseStudyStructuredData,
  buildHomeStructuredData,
} from '@/lib/seo/structured-data';

const CONFIG_A = {
  NODE_ENV: 'production',
  SITE_URL: '',
  SITE_INDEXABLE: 'false',
};

const CONFIG_B = {
  NODE_ENV: 'production',
  SITE_URL: 'https://ronitkhorjuvekar.dev/',
  SITE_INDEXABLE: 'true',
  GOOGLE_SITE_VERIFICATION: 'google-token-abc',
  BING_SITE_VERIFICATION: 'bing-token-xyz',
};

test('parseCanonicalSiteUrl accepts clean HTTPS origins and rejects unsafe or placeholder inputs', () => {
  assert.equal(parseCanonicalSiteUrl('https://ronit.dev'), 'https://ronit.dev');
  assert.equal(parseCanonicalSiteUrl('https://ronit.dev/'), 'https://ronit.dev');

  assert.equal(parseCanonicalSiteUrl('http://ronit.dev'), null);
  assert.equal(parseCanonicalSiteUrl('https://localhost:3000'), null);
  assert.equal(parseCanonicalSiteUrl('https://127.0.0.1'), null);
  assert.equal(parseCanonicalSiteUrl('https://example.com'), null);
  assert.equal(parseCanonicalSiteUrl('https://www.example.org'), null);
  assert.equal(parseCanonicalSiteUrl('https://user:pass@ronit.dev'), null);
  assert.equal(parseCanonicalSiteUrl('https://ronit.dev?foo=1'), null);
  assert.equal(parseCanonicalSiteUrl('https://ronit.dev/#top'), null);
  assert.equal(parseCanonicalSiteUrl('https://ronit.dev/portfolio'), null);
  assert.equal(parseCanonicalSiteUrl('not-a-url'), null);
});

test('resolveSeoConfig blocks indexing in Config A, development, and inherited Vercel preview deployments', () => {
  const a = resolveSeoConfig(CONFIG_A);
  assert.equal(a.canonicalBaseUrl, null);
  assert.equal(a.indexingAllowed, false);

  const missingUrlWithFlag = resolveSeoConfig({
    NODE_ENV: 'production',
    SITE_URL: '',
    SITE_INDEXABLE: 'true',
  });
  assert.equal(missingUrlWithFlag.indexingAllowed, false);

  const inheritedPreview = resolveSeoConfig({
    NODE_ENV: 'production',
    VERCEL: '1',
    VERCEL_ENV: 'preview',
    SITE_URL: 'https://ronit.dev',
    SITE_INDEXABLE: 'true',
  });
  assert.equal(inheritedPreview.isPreviewDeployment, true);
  assert.equal(inheritedPreview.indexingAllowed, false);
  assert.equal(inheritedPreview.canonicalBaseUrl, null);

  const b = resolveSeoConfig(CONFIG_B);
  assert.equal(b.canonicalBaseUrl, 'https://ronitkhorjuvekar.dev');
  assert.equal(b.indexingAllowed, true);
  assert.equal(resolveCanonicalUrl('/work/the-kerala-table/', CONFIG_B), 'https://ronitkhorjuvekar.dev/work/the-kerala-table');
});

test('metadata builders omit fake URLs in Config A and produce full canonical + OG tags in Config B', () => {
  const rootA = buildRootMetadata(CONFIG_A);
  assert.equal(rootA.metadataBase, undefined);
  assert.equal((rootA.robots as { index?: boolean })?.index, false);

  const homeA = buildHomeMetadata(CONFIG_A);
  assert.equal(homeA.alternates, undefined);
  assert.equal(homeA.openGraph?.images, undefined);
  assert.equal(homeA.twitter?.images, undefined);

  const rootB = buildRootMetadata(CONFIG_B);
  assert.equal(rootB.metadataBase?.toString(), 'https://ronitkhorjuvekar.dev/');
  assert.equal((rootB.robots as { index?: boolean })?.index, true);
  assert.equal(rootB.verification?.google, 'google-token-abc');
  assert.equal(rootB.verification?.other?.['msvalidate.01'], 'bing-token-xyz');

  const homeB = buildHomeMetadata(CONFIG_B);
  assert.equal(homeB.alternates?.canonical, '/');
  assert.deepEqual(homeB.twitter?.images, ['https://ronitkhorjuvekar.dev/og/home.png']);
  assert.equal(siteConfig.defaultTitle, 'Ronit Khorjuvekar — Creative Full-Stack Developer');
  assert.equal(/freelance/i.test(siteConfig.defaultTitle), false);
  assert.equal(/freelance/i.test(siteConfig.defaultDescription), false);
  assert.match(siteConfig.defaultDescription, /Next\.js/i);
  assert.match(siteConfig.defaultDescription, /Node\.js/i);
  assert.match(siteConfig.defaultDescription, /Python/i);

  const study = getCaseStudyBySlug('only-test-series');
  assert.ok(study);
  const studyMeta = buildCaseStudyMetadata(study, CONFIG_B);
  assert.equal(studyMeta.alternates?.canonical, '/work/only-test-series');
  assert.equal(studyMeta.openGraph?.siteName, siteConfig.siteName);
  assert.equal(studyMeta.openGraph?.locale, siteConfig.locale);
  assert.equal(
    studyMeta.openGraph?.url,
    'https://ronitkhorjuvekar.dev/work/only-test-series',
  );

  const missingMeta = buildCaseStudyMetadata(null, CONFIG_B);
  assert.equal((missingMeta.robots as { index?: boolean })?.index, false);
});

test('sitemap and robots exclude unpublished slugs, return empty in Config A, and emit 5 canonical URLs in Config B', () => {
  assert.deepEqual(buildSitemapEntries(CONFIG_A), []);
  const robotsA = buildRobotsConfig(CONFIG_A);
  assert.equal(robotsA.sitemap, undefined);

  const sitemapB = buildSitemapEntries(CONFIG_B);
  assert.equal(sitemapB.length, 5);
  assert.deepEqual(
    sitemapB.map((entry) => entry.url),
    [
      'https://ronitkhorjuvekar.dev/',
      'https://ronitkhorjuvekar.dev/work/the-kerala-table',
      'https://ronitkhorjuvekar.dev/work/practice-architects',
      'https://ronitkhorjuvekar.dev/work/only-test-series',
      'https://ronitkhorjuvekar.dev/work/only-education',
    ],
  );
  assert.ok(!sitemapB.some((e) => e.url.includes('yes-its-pawsible')));
  assert.ok(sitemapB.every((e) => e.lastModified === undefined));

  const robotsB = buildRobotsConfig(CONFIG_B);
  assert.equal(robotsB.sitemap, 'https://ronitkhorjuvekar.dev/sitemap.xml');
  assert.equal(typeof buildRobotsDefault, 'function');
});

test('JSON-LD graphs omit unconfirmed domain entities in Config A, build valid graphs in Config B, and escape script-closing tokens', () => {
  assert.equal(buildHomeStructuredData(CONFIG_A), null);
  const ots = getCaseStudyBySlug('only-test-series');
  assert.equal(buildCaseStudyStructuredData(ots, CONFIG_A), null);

  const homeGraph = buildHomeStructuredData(CONFIG_B);
  assert.ok(homeGraph);
  assert.equal(homeGraph['@context'], 'https://schema.org');
  const types = homeGraph['@graph'].map((n) => n['@type']);
  assert.ok(types.includes('WebSite'));
  assert.ok(types.includes('Person'));
  assert.ok(types.includes('ProfilePage'));
  assert.equal(types.filter((t) => t === 'Person').length, 1);
  assert.equal(types.filter((t) => t === 'Service').length, 0);

  const personNode = homeGraph['@graph'].find((n) => n['@type'] === 'Person');
  assert.ok(personNode);
  assert.equal(personNode.image, undefined);
  assert.equal(personNode.sameAs, undefined);

  for (const study of getPublishedCaseStudies()) {
    const graph = buildCaseStudyStructuredData(study, CONFIG_B);
    assert.ok(graph);
    const breadcrumb = graph['@graph'].find((n) => n['@type'] === 'BreadcrumbList') as
      | { itemListElement: Array<{ position: number; name: string; item: string }> }
      | undefined;
    assert.ok(breadcrumb);
    assert.equal(breadcrumb.itemListElement.length, 2);
    assert.equal(breadcrumb.itemListElement[0].name, 'Home');
    assert.equal(breadcrumb.itemListElement[0].item, 'https://ronitkhorjuvekar.dev/');
    assert.equal(breadcrumb.itemListElement[1].name, study.title);
    assert.equal(
      breadcrumb.itemListElement[1].item,
      `https://ronitkhorjuvekar.dev/work/${study.slug}`,
    );
  }

  const xssAttempt = {
    '@context': 'https://schema.org' as const,
    '@graph': [{ '@type': 'WebPage', name: '</script><script>alert(1)</script>' }],
  };
  const serialized = serializeJsonLd(xssAttempt);
  assert.ok(!serialized.includes('</script>'));
  assert.deepEqual(JSON.parse(serialized), xssAttempt);
});
