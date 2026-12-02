// RONIT — Concept D · Pure SEO environment resolver, strict canonical URL validation, and preview indexing guards.
import { isIP } from 'node:net';

export type SeoEnvSource = Record<string, string | undefined>;

export interface SeoRuntimeConfig {
  canonicalBaseUrl: string | null;
  isValidConfiguredUrl: boolean;
  isProductionRuntime: boolean;
  isPreviewDeployment: boolean;
  indexingRequested: boolean;
  indexingAllowed: boolean;
  googleVerification: string;
  bingVerification: string;
}

const DISALLOWED_HOSTNAMES = new Set([
  'localhost',
  'localhost.localdomain',
  '0.0.0.0',
  'example.com',
  'www.example.com',
  'example.org',
  'www.example.org',
  'example.net',
  'www.example.net',
]);

const DISALLOWED_SUFFIXES = [
  '.local',
  '.localhost',
  '.internal',
  '.invalid',
  '.test',
  '.example',
  '.example.com',
  '.example.org',
  '.example.net',
] as const;

function cleanString(value: string | undefined): string {
  return (value ?? '').trim();
}

function isDisallowedHostname(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!lower) return true;
  if (DISALLOWED_HOSTNAMES.has(lower)) return true;
  if (DISALLOWED_SUFFIXES.some((suffix) => lower.endsWith(suffix))) return true;
  // Reject bare IPv4 or IPv6 addresses (`[::1]`, `127.0.0.1`, etc.)
  const bareHost = lower.startsWith('[') && lower.endsWith(']') ? lower.slice(1, -1) : lower;
  if (isIP(bareHost) !== 0) return true;
  // Require at least one dot for a public DNS hostname
  if (!lower.includes('.')) return true;
  return false;
}

/**
 * Parses and strictly validates the confirmed HTTPS canonical origin from SITE_URL.
 * Rejects http://, credentials, query strings, hash fragments, sub-paths, localhost,
 * raw IP addresses, and RFC example/reserved domains.
 */
export function parseCanonicalSiteUrl(raw: string | undefined): string | null {
  const cleaned = cleanString(raw);
  if (!cleaned) return null;

  try {
    const url = new URL(cleaned);
    if (url.protocol !== 'https:') return null;
    if (url.username || url.password) return null;
    if (url.search || url.hash) return null;
    if (url.pathname !== '' && url.pathname !== '/') return null;
    if (isDisallowedHostname(url.hostname)) return null;
    return url.origin;
  } catch {
    return null;
  }
}

/** Resolves indexing safety, verified domain availability, and Search Console tokens. */
export function resolveSeoConfig(env: SeoEnvSource = process.env): SeoRuntimeConfig {
  const nodeEnv = cleanString(env.NODE_ENV) || 'development';
  const vercelEnv = cleanString(env.VERCEL_ENV).toLowerCase();
  const isVercel = cleanString(env.VERCEL) === '1';

  const isProductionRuntime = nodeEnv === 'production';
  const isPreviewDeployment =
    vercelEnv === 'preview' ||
    vercelEnv === 'development' ||
    cleanString(env.IS_PREVIEW).toLowerCase() === 'true' ||
    cleanString(env.CI_PREVIEW).toLowerCase() === 'true' ||
    (isVercel && vercelEnv !== 'production');

  const validatedUrl = parseCanonicalSiteUrl(env.SITE_URL);
  const canonicalBaseUrl = isPreviewDeployment ? null : validatedUrl;
  const indexingRequested = cleanString(env.SITE_INDEXABLE).toLowerCase() === 'true';

  const indexingAllowed = Boolean(
    canonicalBaseUrl && isProductionRuntime && !isPreviewDeployment && indexingRequested,
  );

  return {
    canonicalBaseUrl,
    isValidConfiguredUrl: Boolean(validatedUrl),
    isProductionRuntime,
    isPreviewDeployment,
    indexingRequested,
    indexingAllowed,
    googleVerification: cleanString(env.GOOGLE_SITE_VERIFICATION),
    bingVerification: cleanString(env.BING_SITE_VERIFICATION),
  };
}

/** Normalizes a route path cleanly (`/` or `/work/slug`, never trailing slash on subpaths). */
export function normalizeRoutePath(routePath: string): string {
  const trimmed = routePath.trim();
  if (!trimmed || trimmed === '/') return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.replace(/\/+$/, '');
}

/** Builds an absolute canonical URL when a confirmed production base URL exists, else null. */
export function resolveCanonicalUrl(
  routePath: string,
  env: SeoEnvSource = process.env,
): string | null {
  const { canonicalBaseUrl } = resolveSeoConfig(env);
  if (!canonicalBaseUrl) return null;
  const normalized = normalizeRoutePath(routePath);
  return `${canonicalBaseUrl}${normalized}`;
}
