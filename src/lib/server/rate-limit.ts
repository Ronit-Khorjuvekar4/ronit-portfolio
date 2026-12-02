// RONIT — Concept D · Server-only rate limiting, trusted platform IP extraction & owner-locked idempotency store.
import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import { isIP } from 'node:net';
import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';
import type { ContactServerConfig, TrustedProxyPlatform } from '@/lib/server/env';

const RATE_LIMIT_TIMEOUT_MS = 4000;
const PENDING_LOCK_TTL_SECONDS = 120;
// Match Resend's 24-hour Idempotency-Key retention so delayed retries of ambiguous outcomes keep original submittedAtIso.
const SETTLED_LOCK_TTL_SECONDS = 86400;

export type SubmissionLockState = 'pending' | 'ambiguous' | 'delivered';

export interface SubmissionLockRecord {
  owner: string;
  state: SubmissionLockState;
  submittedAtIso: string;
}

export interface SubmissionClaimResult {
  ok: boolean;
  duplicate: boolean;
  ownerToken: string;
  submittedAtIso: string;
  reclaimedAmbiguous?: boolean;
}

export interface RateLimitDecision {
  ok: boolean;
  allowed: boolean;
  scope?: 'ip' | 'global';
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
  limitGlobal?(): Promise<{
    success: boolean;
    limit: number;
    remaining: number;
    reset: number;
  }>;
  claimLock?(
    submissionKey: string,
    ownerToken: string,
    submittedAtIso: string,
    ttlSeconds: number,
  ): Promise<{ claimed: boolean; submittedAtIso: string; reclaimedAmbiguous?: boolean }>;
  updateLockStateIfOwned?(
    submissionKey: string,
    ownerToken: string,
    nextState: 'ambiguous' | 'delivered',
    ttlSeconds: number,
  ): Promise<boolean>;
  releaseLockIfOwned?(submissionKey: string, ownerToken: string): Promise<boolean>;
}

/** Hashes client identifiers via SHA-256 so raw IPs never sit in Redis keys or logs. */
export function hashClientIdentifier(rawValue: string): string {
  return createHash('sha256').update(rawValue).digest('hex').slice(0, 32);
}

function normalizeSingleIp(rawHeader: string | null): string | null {
  if (!rawHeader) return null;
  const trimmed = rawHeader.trim();
  // Platform headers supporting multiple hops must still not contain comma-separated injection when strict single IP is expected
  if (!trimmed || trimmed.includes(',')) {
    return null;
  }
  const withoutZone = (trimmed.split('%')[0] ?? '').toLowerCase();
  if (!withoutZone || isIP(withoutZone) === 0) {
    return null;
  }
  if (withoutZone.startsWith('::ffff:')) {
    const mappedV4 = withoutZone.slice(7);
    if (isIP(mappedV4) === 4) {
      return mappedV4;
    }
  }
  return withoutZone;
}

function normalizePlatformLeftmostIp(rawHeader: string | null): string | null {
  if (!rawHeader) return null;
  const firstToken = rawHeader.split(',')[0]?.trim() ?? '';
  return normalizeSingleIp(firstToken);
}

/**
 * Extracts and canonicalizes the trusted client IP strictly per verified hosting platform.
 * - `vercel`: reads Vercel-overwritten `x-vercel-forwarded-for` (or `x-real-ip`), ignoring spoofable Cloudflare / generic headers.
 * - `cloudflare`: reads `cf-connecting-ip` strictly when explicitly configured (never treats `cf-ray` alone as proof).
 * - `reverse-proxy`: reads single sanitized `x-real-ip` when explicitly configured behind a firewall-locked proxy.
 * - `none`: fails closed in production (`null`), returning loopback safely in non-production dev/tests.
 */
export function extractTrustedClientIp(
  headers: Headers,
  options: { platform: TrustedProxyPlatform; isProduction: boolean },
): string | null {
  const { platform, isProduction } = options;

  if (platform === 'vercel') {
    return (
      normalizePlatformLeftmostIp(headers.get('x-vercel-forwarded-for')) ??
      normalizeSingleIp(headers.get('x-real-ip'))
    );
  }

  if (platform === 'cloudflare') {
    return normalizeSingleIp(headers.get('cf-connecting-ip'));
  }

  if (platform === 'reverse-proxy') {
    return normalizeSingleIp(headers.get('x-real-ip'));
  }

  if (!isProduction) {
    return (
      normalizePlatformLeftmostIp(headers.get('x-real-ip')) ??
      normalizePlatformLeftmostIp(headers.get('x-forwarded-for')) ??
      '127.0.0.1'
    );
  }

  return null;
}

const limiterCache = new Map<
  string,
  { limiter: Ratelimit; globalLimiter: Ratelimit; redis: Redis }
>();

function getUpstashTriple(config: ContactServerConfig): {
  limiter: Ratelimit;
  globalLimiter: Ratelimit;
  redis: Redis;
} {
  const cacheKey = `${config.upstashRedisUrl}|${config.rateLimit.max}|${config.rateLimit.window}|${config.globalRateLimit.max}|${config.globalRateLimit.window}`;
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

  const globalLimiter = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(
      config.globalRateLimit.max,
      config.globalRateLimit.window,
    ),
    analytics: false,
    prefix: 'ronit:contact:rl:global',
    ephemeralCache: new Map(),
  });

  const bundle = { limiter, globalLimiter, redis };
  limiterCache.set(cacheKey, bundle);
  return bundle;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  promise.catch(() => undefined);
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

function getSubmissionDedupKey(submissionId: string): string {
  return `ronit:contact:dedup:${hashClientIdentifier(submissionId.trim())}`;
}

const LUA_CLAIM_LOCK = `
local raw = redis.call("GET", KEYS[1])
if not raw then
  redis.call("SET", KEYS[1], ARGV[1], "EX", tonumber(ARGV[2]))
  return {"CLAIMED", ARGV[4], "0"}
end
local ok, rec = pcall(cjson.decode, raw)
if not ok or type(rec) ~= "table" then
  return {"DUPLICATE", "", "0"}
end
if rec.state == "ambiguous" then
  rec.state = "pending"
  rec.owner = ARGV[3]
  redis.call("SET", KEYS[1], cjson.encode(rec), "EX", tonumber(ARGV[2]))
  return {"CLAIMED", tostring(rec.submittedAtIso or ARGV[4]), "1"}
end
return {"DUPLICATE", "", "0"}
`;

const LUA_UPDATE_IF_OWNED = `
local raw = redis.call("GET", KEYS[1])
if not raw then
  return 0
end
local ok, rec = pcall(cjson.decode, raw)
if not ok or type(rec) ~= "table" or rec.owner ~= ARGV[1] then
  return 0
end
rec.state = ARGV[2]
redis.call("SET", KEYS[1], cjson.encode(rec), "EX", tonumber(ARGV[3]))
return 1
`;

const LUA_RELEASE_IF_OWNED = `
local raw = redis.call("GET", KEYS[1])
if not raw then
  return 0
end
local ok, rec = pcall(cjson.decode, raw)
if not ok or type(rec) ~= "table" or rec.owner ~= ARGV[1] then
  return 0
end
return redis.call("DEL", KEYS[1])
`;

/**
 * Atomically claims a submission lock (`pending`) with a unique owner token.
 * Blocks concurrent (`pending`) and settled (`delivered`) duplicates with `duplicate: true`,
 * while safely allowing same-key retry (`reclaimedAmbiguous: true`) preserving original `submittedAtIso`.
 */
export async function claimSubmissionLock(params: {
  submissionId: string;
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<SubmissionClaimResult> {
  const cleanId = params.submissionId.trim();
  const ownerToken = randomUUID();
  const submittedAtIso = new Date().toISOString();

  if (!cleanId) {
    return { ok: true, duplicate: false, ownerToken, submittedAtIso };
  }

  const dedupKey = getSubmissionDedupKey(cleanId);

  try {
    if (params.store?.claimLock) {
      const res = await withTimeout(
        params.store.claimLock(
          dedupKey,
          ownerToken,
          submittedAtIso,
          PENDING_LOCK_TTL_SECONDS,
        ),
        RATE_LIMIT_TIMEOUT_MS,
      );
      return {
        ok: true,
        duplicate: !res.claimed,
        ownerToken,
        submittedAtIso: res.submittedAtIso,
        reclaimedAmbiguous: res.reclaimedAmbiguous,
      };
    }

    if (params.config.mode !== 'live') {
      return { ok: true, duplicate: false, ownerToken, submittedAtIso };
    }

    const { redis } = getUpstashTriple(params.config);
    const initialRecord: SubmissionLockRecord = {
      owner: ownerToken,
      state: 'pending',
      submittedAtIso,
    };

    const res = (await withTimeout(
      redis.eval(
        LUA_CLAIM_LOCK,
        [dedupKey],
        [
          JSON.stringify(initialRecord),
          String(PENDING_LOCK_TTL_SECONDS),
          ownerToken,
          submittedAtIso,
        ],
      ),
      RATE_LIMIT_TIMEOUT_MS,
    )) as [string, string, string];

    return {
      ok: true,
      duplicate: res?.[0] !== 'CLAIMED',
      ownerToken,
      submittedAtIso: res?.[1] || submittedAtIso,
      reclaimedAmbiguous: res?.[2] === '1',
    };
  } catch {
    return {
      ok: false,
      duplicate: false,
      ownerToken,
      submittedAtIso,
    };
  }
}

/** Transitions lock state (`delivered` or `ambiguous`) ONLY if caller still owns the lock token. */
export async function markSubmissionLockStateIfOwned(params: {
  submissionId: string;
  ownerToken: string;
  nextState: 'ambiguous' | 'delivered';
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<boolean> {
  const cleanId = params.submissionId.trim();
  if (!cleanId) return true;

  const dedupKey = getSubmissionDedupKey(cleanId);

  try {
    if (params.store?.updateLockStateIfOwned) {
      return await withTimeout(
        params.store.updateLockStateIfOwned(
          dedupKey,
          params.ownerToken,
          params.nextState,
          SETTLED_LOCK_TTL_SECONDS,
        ),
        RATE_LIMIT_TIMEOUT_MS,
      );
    }

    if (params.config.mode !== 'live') {
      return true;
    }

    const { redis } = getUpstashTriple(params.config);
    const updated = await withTimeout(
      redis.eval(
        LUA_UPDATE_IF_OWNED,
        [dedupKey],
        [params.ownerToken, params.nextState, String(SETTLED_LOCK_TTL_SECONDS)],
      ),
      RATE_LIMIT_TIMEOUT_MS,
    );
    return Number(updated) === 1;
  } catch {
    return false;
  }
}

/** Releases lock ONLY after definitive non-delivery rejection AND strict owner token verification. */
export async function releaseSubmissionLockIfOwned(params: {
  submissionId: string;
  ownerToken: string;
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<boolean> {
  const cleanId = params.submissionId.trim();
  if (!cleanId) return true;

  const dedupKey = getSubmissionDedupKey(cleanId);

  try {
    if (params.store?.releaseLockIfOwned) {
      return await withTimeout(
        params.store.releaseLockIfOwned(dedupKey, params.ownerToken),
        RATE_LIMIT_TIMEOUT_MS,
      );
    }

    if (params.config.mode !== 'live') {
      return true;
    }

    const { redis } = getUpstashTriple(params.config);
    const deleted = await withTimeout(
      redis.eval(LUA_RELEASE_IF_OWNED, [dedupKey], [params.ownerToken]),
      RATE_LIMIT_TIMEOUT_MS,
    );
    return Number(deleted) === 1;
  } catch {
    return false;
  }
}

/** Enforces both per-IP sliding-window limit and bounded global enquiry quota cleanly via Upstash Redis. */
export async function checkContactRateLimit(params: {
  ipHash: string;
  config: ContactServerConfig;
  store?: RateLimitStore;
}): Promise<RateLimitDecision> {
  const { ipHash, config, store } = params;

  try {
    let perIpCheck: (k: string) => Promise<{
      success: boolean;
      limit: number;
      remaining: number;
      reset: number;
    }>;
    let globalCheck: (() => Promise<{
      success: boolean;
      limit: number;
      remaining: number;
      reset: number;
    }>) | null = null;

    if (store) {
      perIpCheck = (k: string) => store.limit(k);
      globalCheck = store.limitGlobal ? () => store.limitGlobal!() : null;
    } else {
      const { limiter, globalLimiter } = getUpstashTriple(config);
      perIpCheck = (k: string) => limiter.limit(k);
      globalCheck = () => globalLimiter.limit('global');
    }

    const ipResult = await withTimeout(perIpCheck(ipHash), RATE_LIMIT_TIMEOUT_MS);
    if (!ipResult.success) {
      return {
        ok: true,
        allowed: false,
        scope: 'ip',
        retryAfterSeconds: Math.max(1, Math.ceil((ipResult.reset - Date.now()) / 1000)),
        limit: ipResult.limit,
        remaining: Math.max(0, ipResult.remaining),
      };
    }

    if (globalCheck) {
      const globalResult = await withTimeout(globalCheck(), RATE_LIMIT_TIMEOUT_MS);
      if (!globalResult.success) {
        return {
          ok: true,
          allowed: false,
          scope: 'global',
          retryAfterSeconds: Math.max(1, Math.ceil((globalResult.reset - Date.now()) / 1000)),
          limit: globalResult.limit,
          remaining: Math.max(0, globalResult.remaining),
        };
      }
    }

    return {
      ok: true,
      allowed: true,
      retryAfterSeconds: 0,
      limit: ipResult.limit,
      remaining: Math.max(0, ipResult.remaining),
    };
  } catch {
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
