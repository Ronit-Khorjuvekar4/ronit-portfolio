// RONIT — Concept D · Server-only serverless rate limiting (Upstash Redis) & duplicate submission lock.
import 'server-only';
import { createHash } from 'node:crypto';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import type { ContactServerConfig } from '@/lib/server/env';

const RATE_LIMIT_TIMEOUT_MS = 4000;
const DEDUP_TTL_SECONDS = 600;
const IPV4_OR_IPV6_RE = /^[0-9a-fA-F:.]{2,45}$/;

export interface RateLimitDecision {
  ok: boolean;
  allowed: boolean;
  retryAfterSeconds: number;
  limit: number;
  remaining: number;
  providerUnavailable?: boolean;
}

export interface RateLimitStore {
  limit(key: string): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }>;
  claimSubmission?(submissionKey: string, ttlSeconds: number): Promise<boolean>;
}

/** Hashes client identifiers via SHA-256 so raw IPs never sit in Redis keys or logs. */
export function hashClientIdentifier(rawValue: string): string {
  return createHash('sha256').update(rawValue).digest('hex').slice(0, 32);
}

/**
 * Extracts the trusted client IP from Vercel / Cloudflare proxy headers.
 * Rejects spoofed multi-value garbage via strict address syntax checks.
 */
export function extractTrustedClientIp(headers: Headers): string {
  const candidates = [
    headers.get('cf-connecting-ip'),
    headers.get('x-vercel-forwarded-for'),
    headers.get('x-real-ip'),
    headers.get('x-forwarded-for'),
  ];

  for (const headerValue of candidates) {
    if (!headerValue) continue;
    const firstIp = headerValue.split(',')[0]?.trim() ?? '';
    const withoutZone = firstIp.split('%')[0] ?? '';
    if (withoutZone && IPV4_OR_IPV6_RE.test(withoutZone)) {
      return withoutZone;
    }
  }

  return 'unknown';
}

const limiterCache = new Map<string, { limiter: Ratelimit; redis: Redis }>();

function getUpstashPair(config: ContactServerConfig): { limiter: Ratelimit; redis: Redis } {
  const cacheKey = `${config.upstashRedisUrl}|${config.rateLimit.max}|${config.rateLimit.window}`;
  const existing = limiterCache.get(cacheKey);
  if (existing) return existing;

  const redis = new Redis({
    url: config.upstashRedisUrl,
    token: config.upstashRedisToken,
  });

  const limiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(config.rateLimit.max, config.rateLimit.window),
    analytics: false,
    prefix: 'ronit:contact:rl',
    ephemeralCache: new Map(),
  });

  const pair = { limiter, redis };
  limiterCache.set(cacheKey, pair);
  return pair;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error('RATE_LIMIT_TIMEOUT')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Claims an opaque submission ID once (SET NX EX) to drop replay / accidental double clicks. */
export async function claimSubmissionId(params: {
  submissionId: string;
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<{ ok: boolean; duplicate: boolean }> {
  const cleanId = params.submissionId.trim();
  if (!cleanId) {
    return { ok: true, duplicate: false };
  }

  const dedupKey = `ronit:contact:dedup:${hashClientIdentifier(cleanId)}`;

  try {
    if (params.store?.claimSubmission) {
      const claimed = await withTimeout(
        params.store.claimSubmission(dedupKey, DEDUP_TTL_SECONDS),
        RATE_LIMIT_TIMEOUT_MS,
      );
      return { ok: true, duplicate: !claimed };
    }

    if (params.config.mode !== 'live') {
      return { ok: true, duplicate: false };
    }

    const { redis } = getUpstashPair(params.config);
    const result = await withTimeout(
      redis.set(dedupKey, '1', { nx: true, ex: DEDUP_TTL_SECONDS }),
      RATE_LIMIT_TIMEOUT_MS,
    );
    return { ok: true, duplicate: result === null };
  } catch {
    return { ok: false, duplicate: false };
  }
}

/** Enforces sliding-window rate limit per hashed client IP via Upstash Redis. */
export async function checkContactRateLimit(params: {
  ipHash: string;
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<RateLimitDecision> {
  const { ipHash, config, store } = params;

  try {
    const limiter: RateLimitStore =
      store ??
      (() => {
        const { limiter: upstashLimiter } = getUpstashPair(config);
        return {
          limit: (key: string) => upstashLimiter.limit(key),
        };
      })();

    const result = await withTimeout(limiter.limit(ipHash), RATE_LIMIT_TIMEOUT_MS);
    const retryAfterSeconds = result.success
      ? 0
      : Math.max(1, Math.ceil((result.reset - Date.now()) / 1000));

    return {
      ok: true,
      allowed: result.success,
      retryAfterSeconds,
      limit: result.limit,
      remaining: Math.max(0, result.remaining),
    };
  } catch {
    // Fail closed if the distributed store cannot verify quota in live mode.
    return {
      ok: false,
      allowed: false,
      retryAfterSeconds: 60,
      limit: config.rateLimit.max,
      remaining: 0,
      providerUnavailable: true,
    };
  }
}
