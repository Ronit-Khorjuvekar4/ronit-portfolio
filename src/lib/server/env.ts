// RONIT — Concept D · Server-only environment resolver and fail-closed operating modes.
import 'server-only';
import { extractHeaderAddress } from '@/lib/server/email-utils';

export type ContactOperatingMode = 'disabled' | 'mock' | 'live';

export interface ContactRateLimitConfig {
  max: number;
  window: `${number} ${'s' | 'm' | 'h' | 'd'}`;
  windowSeconds: number;
}

export interface ContactServerConfig {
  mode: ContactOperatingMode;
  nodeEnv: string;
  isProduction: boolean;
  missingConfig: string[];
  resendApiKey: string;
  fromEmail: string;
  toEmail: string;
  turnstileSiteKey: string;
  turnstileSecretKey: string;
  turnstileAllowedHostnames: string[];
  upstashRedisUrl: string;
  upstashRedisToken: string;
  rateLimit: ContactRateLimitConfig;
  allowedOrigins: string[];
}

const DEFAULT_RATE_LIMIT_MAX = 5;
const DEFAULT_RATE_LIMIT_WINDOW = '10 m' as const;
const DEFAULT_WINDOW_SECONDS = 600;
const SIMPLE_EMAIL_RE = /^[^\s@<>]+@(?:[^\s@.<>]+\.)+[^\s@.]{2,}$/;

function cleanEnvString(value: string | undefined): string {
  return (value ?? '').trim();
}

function isValidUrl(value: string, requireHttps: boolean): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol === 'https:') return true;
    if (!requireHttps && parsed.protocol === 'http:') {
      return (
        parsed.hostname === 'localhost' ||
        parsed.hostname === '127.0.0.1' ||
        parsed.hostname === '[::1]'
      );
    }
    return false;
  } catch {
    return false;
  }
}

export function normalizeOrigin(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

function parseRateLimitMax(raw: string | undefined): number {
  const parsed = Number.parseInt(cleanEnvString(raw), 10);
  if (!Number.isFinite(parsed) || parsed < 1 || parsed > 50) {
    return DEFAULT_RATE_LIMIT_MAX;
  }
  return parsed;
}

const DURATION_TO_SECONDS = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
} as const;

function parseRateLimitWindow(raw: string | undefined): {
  window: `${number} ${'s' | 'm' | 'h' | 'd'}`;
  windowSeconds: number;
} {
  const normalized = cleanEnvString(raw).toLowerCase();
  const match = normalized.match(/^(\d+)\s*([smhd])$/);
  if (!match) {
    return {
      window: DEFAULT_RATE_LIMIT_WINDOW,
      windowSeconds: DEFAULT_WINDOW_SECONDS,
    };
  }
  const amount = Number.parseInt(match[1], 10);
  const unit = match[2] as 's' | 'm' | 'h' | 'd';
  if (!Number.isFinite(amount) || amount < 1) {
    return {
      window: DEFAULT_RATE_LIMIT_WINDOW,
      windowSeconds: DEFAULT_WINDOW_SECONDS,
    };
  }
  const windowSeconds = amount * DURATION_TO_SECONDS[unit];
  // Bound rate window between 10 seconds and 24 hours to prevent misconfiguration
  if (windowSeconds < 10 || windowSeconds > 86400) {
    return {
      window: DEFAULT_RATE_LIMIT_WINDOW,
      windowSeconds: DEFAULT_WINDOW_SECONDS,
    };
  }
  return {
    window: `${amount} ${unit}`,
    windowSeconds,
  };
}

export type ContactEnvSource = Record<string, string | undefined>;

function resolveAllowedOrigins(env: ContactEnvSource, isProduction: boolean): string[] {
  const origins = new Set<string>();

  const explicit = cleanEnvString(env.CONTACT_ALLOWED_ORIGINS);
  if (explicit) {
    for (const part of explicit.split(',')) {
      const normalized = normalizeOrigin(part);
      if (normalized) {
        origins.add(normalized);
      }
    }
  }

  const candidateOrigins = [
    cleanEnvString(env.SITE_URL),
    cleanEnvString(env.NEXT_PUBLIC_SITE_URL),
    cleanEnvString(env.VERCEL_URL) ? `https://${cleanEnvString(env.VERCEL_URL)}` : '',
    cleanEnvString(env.VERCEL_BRANCH_URL)
      ? `https://${cleanEnvString(env.VERCEL_BRANCH_URL)}`
      : '',
    cleanEnvString(env.VERCEL_PROJECT_PRODUCTION_URL)
      ? `https://${cleanEnvString(env.VERCEL_PROJECT_PRODUCTION_URL)}`
      : '',
  ];

  for (const candidate of candidateOrigins) {
    if (!candidate) continue;
    const normalized = normalizeOrigin(candidate);
    if (normalized) {
      origins.add(normalized);
    }
  }

  // Allow common local dev ports strictly outside production builds
  if (!isProduction) {
    for (const port of ['3000', '3001']) {
      origins.add(`http://localhost:${port}`);
      origins.add(`http://127.0.0.1:${port}`);
    }
  }

  return Array.from(origins);
}

function parseHostnameList(raw: string | undefined): string[] {
  const value = cleanEnvString(raw);
  if (!value) return [];
  return value
    .split(',')
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Resolves the contact backend configuration from environment variables.
 * Never activates `mock` mode when NODE_ENV === "production", and fails closed
 * into `disabled` whenever live mode is enabled without complete valid secrets.
 */
export function resolveContactConfig(
  env: ContactEnvSource = process.env,
): ContactServerConfig {
  const nodeEnv = cleanEnvString(env.NODE_ENV) || 'development';
  const isProduction = nodeEnv === 'production';

  const enabled = cleanEnvString(env.CONTACT_FORM_ENABLED).toLowerCase() === 'true';
  const testModeRequested = cleanEnvString(env.CONTACT_TEST_MODE).toLowerCase() === 'mock';

  const resendApiKey = cleanEnvString(env.RESEND_API_KEY);
  const fromEmail = cleanEnvString(env.CONTACT_FROM_EMAIL);
  const toEmail = cleanEnvString(env.CONTACT_TO_EMAIL);
  const turnstileSiteKey = cleanEnvString(env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
  const turnstileSecretKey = cleanEnvString(env.TURNSTILE_SECRET_KEY);
  const turnstileAllowedHostnames = parseHostnameList(env.TURNSTILE_ALLOWED_HOSTNAMES);
  const upstashRedisUrl = cleanEnvString(env.UPSTASH_REDIS_REST_URL);
  const upstashRedisToken = cleanEnvString(env.UPSTASH_REDIS_REST_TOKEN);

  const windowConfig = parseRateLimitWindow(env.CONTACT_RATE_LIMIT_WINDOW);
  const rateLimit: ContactRateLimitConfig = {
    max: parseRateLimitMax(env.CONTACT_RATE_LIMIT_MAX),
    window: windowConfig.window,
    windowSeconds: windowConfig.windowSeconds,
  };

  const allowedOrigins = resolveAllowedOrigins(env, isProduction);

  const missingConfig: string[] = [];
  if (!enabled) missingConfig.push('CONTACT_FORM_ENABLED');
  if (!resendApiKey) missingConfig.push('RESEND_API_KEY');
  if (!fromEmail || !SIMPLE_EMAIL_RE.test(extractHeaderAddress(fromEmail))) {
    missingConfig.push('CONTACT_FROM_EMAIL');
  }
  if (!toEmail || !SIMPLE_EMAIL_RE.test(toEmail)) {
    missingConfig.push('CONTACT_TO_EMAIL');
  }
  if (!turnstileSiteKey) missingConfig.push('NEXT_PUBLIC_TURNSTILE_SITE_KEY');
  if (!turnstileSecretKey) missingConfig.push('TURNSTILE_SECRET_KEY');
  if (!isValidUrl(upstashRedisUrl, isProduction)) {
    missingConfig.push('UPSTASH_REDIS_REST_URL');
  }
  if (!upstashRedisToken) missingConfig.push('UPSTASH_REDIS_REST_TOKEN');
  if (allowedOrigins.length === 0) missingConfig.push('CONTACT_ALLOWED_ORIGINS');

  // Strict production guard: testing mock mode can NEVER run under NODE_ENV=production.
  let mode: ContactOperatingMode = 'disabled';
  if (!isProduction && testModeRequested && enabled) {
    mode = 'mock';
  } else if (enabled && missingConfig.length === 0) {
    mode = 'live';
  }

  return {
    mode,
    nodeEnv,
    isProduction,
    missingConfig,
    resendApiKey,
    fromEmail,
    toEmail,
    turnstileSiteKey,
    turnstileSecretKey,
    turnstileAllowedHostnames,
    upstashRedisUrl,
    upstashRedisToken,
    rateLimit,
    allowedOrigins,
  };
}
