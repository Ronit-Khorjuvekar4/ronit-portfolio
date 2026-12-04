// RONIT — Concept D · Automated unit & integration tests for Contact validation, proxy IP security, email idempotency, lock ownership, Turnstile, rate limiting, and POST /api/contact.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  isBrowserAutofilled,
  resolveSafeHoneypotValue,
} from '@/components/contact/honeypot';
import { handleContactSubmission } from '@/lib/server/contact-handler';
import { sendContactNotification } from '@/lib/server/email';
import {
  escapeHtml,
  formatContactEmail,
  stripCrlf,
} from '@/lib/server/email-utils';
import { resolveContactConfig, type ContactEnvSource } from '@/lib/server/env';
import {
  claimSubmissionLock,
  extractTrustedClientIp,
  hashClientIdentifier,
  releaseSubmissionLockIfOwned,
  type RateLimitStore,
  type SubmissionLockRecord,
} from '@/lib/server/rate-limit';
import { verifyTurnstileToken } from '@/lib/server/turnstile';
import {
  CONTACT_LIMITS,
  contactPayloadSchema,
  validateContactForm,
} from '@/lib/validation/contact';

function makeValidPayload(overrides: Record<string, unknown> = {}) {
  return {
    name: 'Aarav Mehta',
    email: 'aarav@example.com',
    topic: 'Technical Discussion',
    message: 'Curious about how the Canvas 2D hero ribbon performs across mobile viewports.',
    turnstileToken: 'test-turnstile-token-value',
    website: '',
    submissionId: 'sub_test123456',
    ...overrides,
  };
}

function makeLiveEnv(overrides: ContactEnvSource = {}): ContactEnvSource {
  return {
    CONTACT_FORM_ENABLED: 'true',
    TRUSTED_PROXY_PLATFORM: 'vercel',
    RESEND_API_KEY: 're_test_mock_key_value',
    CONTACT_FROM_EMAIL: 'Portfolio Contact <contact@ronit.dev>',
    CONTACT_TO_EMAIL: 'ronit.khorjuvekar04@gmail.com',
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: '1x00000000000000000000AA',
    TURNSTILE_SECRET_KEY: '1x0000000000000000000000000000000AA',
    UPSTASH_REDIS_REST_URL: 'https://example-redis.upstash.io',
    UPSTASH_REDIS_REST_TOKEN: 'upstash_mock_token',
    CONTACT_ALLOWED_ORIGINS: 'https://ronit.dev,https://www.ronit.dev',
    CONTACT_RATE_LIMIT_MAX: '5',
    CONTACT_RATE_LIMIT_WINDOW: '10 m',
    NODE_ENV: 'production',
    ...overrides,
  };
}

function makeMemoryRateLimitStore(maxAllowed = 5, maxGlobalAllowed = 100): RateLimitStore & {
  locks: Map<string, SubmissionLockRecord>;
} {
  const hits = new Map<string, number>();
  let globalHits = 0;
  const locks = new Map<string, SubmissionLockRecord>();

  return {
    locks,
    async limit(key: string) {
      const count = (hits.get(key) ?? 0) + 1;
      hits.set(key, count);
      return {
        success: count <= maxAllowed,
        limit: maxAllowed,
        remaining: Math.max(0, maxAllowed - count),
        reset: Date.now() + 600_000,
      };
    },
    async limitGlobal() {
      globalHits += 1;
      return {
        success: globalHits <= maxGlobalAllowed,
        limit: maxGlobalAllowed,
        remaining: Math.max(0, maxGlobalAllowed - globalHits),
        reset: Date.now() + 3_600_000,
      };
    },
    async claimLock(submissionKey, ownerToken, submittedAtIso) {
      const existing = locks.get(submissionKey);
      if (!existing) {
        locks.set(submissionKey, {
          owner: ownerToken,
          state: 'pending',
          submittedAtIso,
        });
        return { claimed: true, submittedAtIso, reclaimedAmbiguous: false };
      }
      if (existing.state === 'ambiguous') {
        const preservedTime = existing.submittedAtIso;
        locks.set(submissionKey, {
          owner: ownerToken,
          state: 'pending',
          submittedAtIso: preservedTime,
        });
        return { claimed: true, submittedAtIso: preservedTime, reclaimedAmbiguous: true };
      }
      return { claimed: false, submittedAtIso: existing.submittedAtIso };
    },
    async updateLockStateIfOwned(submissionKey, ownerToken, nextState) {
      const existing = locks.get(submissionKey);
      if (!existing || existing.owner !== ownerToken) {
        return false;
      }
      locks.set(submissionKey, {
        ...existing,
        state: nextState,
      });
      return true;
    },
    async releaseLockIfOwned(submissionKey, ownerToken) {
      const existing = locks.get(submissionKey);
      if (!existing || existing.owner !== ownerToken) {
        return false;
      }
      locks.delete(submissionKey);
      return true;
    },
  };
}

function makeJsonRequest(
  body: unknown,
  options?: {
    origin?: string | null;
    contentType?: string | null;
    headers?: Record<string, string>;
    rawBodyText?: string;
    includeDefaultVercelIp?: boolean;
  },
): Request {
  const headers = new Headers(options?.headers);
  if (options?.contentType !== null) {
    headers.set('content-type', options?.contentType ?? 'application/json');
  }
  if (options?.origin !== null) {
    headers.set('origin', options?.origin ?? 'https://ronit.dev');
  }
  if (
    options?.includeDefaultVercelIp !== false &&
    !headers.has('x-vercel-forwarded-for') &&
    !headers.has('cf-connecting-ip') &&
    !headers.has('x-real-ip')
  ) {
    headers.set('x-vercel-forwarded-for', '203.0.113.10');
  }

  const serialized =
    options?.rawBodyText !== undefined ? options.rawBodyText : JSON.stringify(body);

  return new Request('https://ronit.dev/api/contact', {
    method: 'POST',
    headers,
    body: serialized,
  });
}

test('Zod validation accepts valid trimmed data and normalizes line breaks', () => {
  const parsed = contactPayloadSchema.safeParse(
    makeValidPayload({
      name: '  Maya Kapoor  ',
      email: '  maya@studio.in  ',
      topic: '',
      message: 'Line one.\r\nLine two with sufficient discussion detail.',
    }),
  );

  assert.equal(parsed.success, true);
  assert.equal(parsed.data.name, 'Maya Kapoor');
  assert.equal(parsed.data.email, 'maya@studio.in');
  assert.equal(parsed.data.topic, '');
  assert.equal(parsed.data.message, 'Line one.\nLine two with sufficient discussion detail.');
});

test('Zod validation rejects invalid fields, control chars, wrong types, and removed/unknown keys', () => {
  const emptyErrors = validateContactForm({
    name: '   ',
    email: 'invalid-email',
    topic: 'Invalid Option',
    message: 'short',
  });

  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.topic);
  assert.ok(emptyErrors.message);

  const crlfAttempt = contactPayloadSchema.safeParse(
    makeValidPayload({ name: 'Eve\r\nBcc: victim@example.com' }),
  );
  assert.equal(crlfAttempt.success, false);

  const wrongType = contactPayloadSchema.safeParse(
    makeValidPayload({ topic: 5000 }),
  );
  assert.equal(wrongType.success, false);

  const removedBudgetKey = contactPayloadSchema.safeParse(
    makeValidPayload({ budget: '$5k' }),
  );
  assert.equal(removedBudgetKey.success, false, 'Removed budget field must be rejected');

  const unexpectedKey = contactPayloadSchema.safeParse(
    makeValidPayload({ role: 'admin' }),
  );
  assert.equal(unexpectedKey.success, false);
});

test('Environment config fails closed and enforces platform trust and production mock prohibition', () => {
  const disabled = resolveContactConfig({ NODE_ENV: 'production' });
  assert.equal(disabled.mode, 'disabled');
  assert.ok(disabled.missingConfig.includes('CONTACT_FORM_ENABLED'));

  const incomplete = resolveContactConfig(
    makeLiveEnv({ RESEND_API_KEY: '' }),
  );
  assert.equal(incomplete.mode, 'disabled');
  assert.ok(incomplete.missingConfig.includes('RESEND_API_KEY'));

  // Generic non-Vercel production without TRUSTED_PROXY_PLATFORM must fail closed
  const noProxyTrust = resolveContactConfig(
    makeLiveEnv({ TRUSTED_PROXY_PLATFORM: '' }),
  );
  assert.equal(noProxyTrust.mode, 'disabled');
  assert.ok(noProxyTrust.missingConfig.includes('TRUSTED_PROXY_PLATFORM'));

  // VERCEL=1 automatically sets vercel trustedProxyPlatform cleanly
  const vercelAuto = resolveContactConfig(
    makeLiveEnv({ TRUSTED_PROXY_PLATFORM: '', VERCEL: '1' }),
  );
  assert.equal(vercelAuto.mode, 'live');
  assert.equal(vercelAuto.trustedProxyPlatform, 'vercel');

  const prodMockRejected = resolveContactConfig({
    NODE_ENV: 'production',
    CONTACT_FORM_ENABLED: 'true',
    CONTACT_TEST_MODE: 'mock',
  });
  assert.notEqual(prodMockRejected.mode, 'mock');
  assert.equal(prodMockRejected.mode, 'disabled');

  const devMockAllowed = resolveContactConfig({
    NODE_ENV: 'development',
    CONTACT_FORM_ENABLED: 'true',
    CONTACT_TEST_MODE: 'mock',
  });
  assert.equal(devMockAllowed.mode, 'mock');

  const live = resolveContactConfig(makeLiveEnv());
  assert.equal(live.mode, 'live');
  assert.equal(live.missingConfig.length, 0);
});

test('Email formatting escapes HTML, prevents header injection, classifies outcomes, and uses deterministic idempotency payload', async () => {
  assert.equal(stripCrlf('Alice\r\nBcc: hack@example.com'), 'AliceBcc: hack@example.com');
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;',
  );

  const formatted = formatContactEmail({
    message: {
      name: '<img src=x onerror=alert(1)>',
      email: 'visitor@example.com',
      topic: 'Career Opportunities',
      message: 'Line 1 <script>bad</script>\nLine 2',
    },
    requestId: 'req-123',
    submittedAtIso: '2026-12-01T12:00:00.000Z',
  });

  assert.equal(formatted.subject, 'New Portfolio Message — Career Opportunities');
  assert.ok(!formatted.html.includes('<script>'));
  assert.ok(!formatted.html.includes('<img '));
  assert.ok(!/budget/i.test(formatted.html));
  assert.ok(!/budget/i.test(formatted.text));
  assert.ok(formatted.html.includes('&lt;script&gt;bad&lt;/script&gt;<br />Line 2'));

  let sentPayload: Record<string, unknown> | undefined;
  let sentOptions: Record<string, unknown> | undefined;

  const result = await sendContactNotification({
    config: resolveContactConfig(makeLiveEnv()),
    message: {
      name: 'Rohan',
      email: 'rohan@example.com',
      topic: 'Feedback on My Work',
      message: 'Really admired the geometry playground and scroll choreography.',
    },
    requestId: 'req-abc',
    submissionId: 'sub_abc',
    submittedAtIso: '2026-12-02T10:00:00.000Z',
    client: {
      emails: {
        async send(payload, options) {
          sentPayload = payload as unknown as Record<string, unknown>;
          sentOptions = options as unknown as Record<string, unknown>;
          return { data: { id: 'email_123' }, error: null };
        },
      },
    },
  });

  assert.equal(result.ok, true);
  assert.equal(result.outcome, 'delivered');
  assert.equal(result.messageId, 'email_123');
  assert.deepEqual(sentPayload?.to, ['ronit.khorjuvekar04@gmail.com']);
  assert.equal(sentPayload?.replyTo, 'rohan@example.com');
  assert.equal(sentOptions?.idempotencyKey, 'contact-message/sub_abc');

  const definitiveErr = await sendContactNotification({
    config: resolveContactConfig(makeLiveEnv()),
    message: {
      name: 'Rohan',
      email: 'rohan@example.com',
      topic: 'Feedback on My Work',
      message: 'Really admired the geometry playground and scroll choreography.',
    },
    requestId: 'req-def',
    client: {
      emails: {
        async send() {
          return {
            data: null,
            error: { name: 'validation_error', message: 'invalid sender', statusCode: 422 },
          };
        },
      },
    },
  });
  assert.equal(definitiveErr.ok, false);
  assert.equal(definitiveErr.outcome, 'definitive_rejected');

  const timeoutResult = await sendContactNotification({
    config: resolveContactConfig(makeLiveEnv()),
    message: {
      name: 'Rohan',
      email: 'rohan@example.com',
      topic: 'Feedback on My Work',
      message: 'Really admired the geometry playground and scroll choreography.',
    },
    requestId: 'req-timeout',
    timeoutMs: 15,
    client: {
      emails: {
        send: () => new Promise(() => undefined),
      },
    },
  });

  assert.equal(timeoutResult.ok, false);
  assert.equal(timeoutResult.outcome, 'ambiguous');
  assert.equal(timeoutResult.errorCode, 'EMAIL_PROVIDER_TIMEOUT');
});

test('Turnstile verification validates response, action, hostname, and timeout failures', async () => {
  const missing = await verifyTurnstileToken({
    token: '   ',
    secretKey: 'secret',
  });
  assert.equal(missing.ok, false);
  assert.equal(missing.reason, 'MISSING_TOKEN');

  const valid = await verifyTurnstileToken({
    token: 'tok-ok',
    secretKey: 'sec-ok',
    remoteIp: '203.0.113.10',
    allowedHostnames: ['ronit.dev'],
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          success: true,
          hostname: 'ronit.dev',
          action: 'contact_message',
        }),
        { status: 200 },
      ),
  });
  assert.equal(valid.ok, true);

  const wrongHost = await verifyTurnstileToken({
    token: 'tok-bad-host',
    secretKey: 'sec-ok',
    allowedHostnames: ['ronit.dev'],
    fetchImpl: async () =>
      new Response(
        JSON.stringify({
          success: true,
          hostname: 'evil.example',
          action: 'contact_message',
        }),
        { status: 200 },
      ),
  });
  assert.equal(wrongHost.ok, false);
  assert.equal(wrongHost.reason, 'HOSTNAME_MISMATCH');

  const outage = await verifyTurnstileToken({
    token: 'tok-outage',
    secretKey: 'sec-ok',
    fetchImpl: async () => new Response('Bad Gateway', { status: 502 }),
  });
  assert.equal(outage.ok, false);
  assert.equal(outage.reason, 'PROVIDER_UNAVAILABLE');
});

test('Trusted proxy IP extraction prevents header spoofing across platforms and fails closed in untrusted production', async () => {
  // Vercel ignores spoofed Cloudflare and X-Forwarded-For headers
  const vercelHeaders = new Headers({
    'cf-ray': 'fake-ray',
    'cf-connecting-ip': '198.51.100.77',
    'x-forwarded-for': '198.51.100.2, 203.0.113.9',
    'x-vercel-forwarded-for': '203.0.113.9',
  });
  assert.equal(
    extractTrustedClientIp(vercelHeaders, { platform: 'vercel', isProduction: true }),
    '203.0.113.9',
  );

  // Missing Vercel edge header in production fails closed (null) even if x-forwarded-for is supplied
  const missingVercelEdge = new Headers({
    'cf-ray': 'forged-ray',
    'cf-connecting-ip': '198.51.100.50',
    'x-forwarded-for': '198.51.100.50',
  });
  assert.equal(
    extractTrustedClientIp(missingVercelEdge, { platform: 'vercel', isProduction: true }),
    null,
  );

  // Generic production without verified platform refuses all forwarded headers
  assert.equal(
    extractTrustedClientIp(vercelHeaders, { platform: 'none', isProduction: true }),
    null,
  );

  // Local dev safely resolves loopback when unconfigured
  assert.equal(
    extractTrustedClientIp(new Headers(), { platform: 'none', isProduction: false }),
    '127.0.0.1',
  );

  // Explicit Cloudflare mode accepts clean CF-Connecting-IP and rejects multi-value / malformed headers
  const cfValid = new Headers({ 'cf-connecting-ip': '::ffff:203.0.113.9' });
  assert.equal(
    extractTrustedClientIp(cfValid, { platform: 'cloudflare', isProduction: true }),
    '203.0.113.9',
  );
  const cfMulti = new Headers({ 'cf-connecting-ip': '203.0.113.9, 198.51.100.1' });
  assert.equal(
    extractTrustedClientIp(cfMulti, { platform: 'cloudflare', isProduction: true }),
    null,
  );
  const bogus = new Headers({ 'x-vercel-forwarded-for': 'not an ip; DROP TABLE' });
  assert.equal(
    extractTrustedClientIp(bogus, { platform: 'vercel', isProduction: true }),
    null,
  );

  const hashA = hashClientIdentifier('203.0.113.9');
  const hashB = hashClientIdentifier('203.0.113.9');
  assert.equal(hashA, hashB);
  assert.ok(!hashA.includes('203.0.113.9'));

  // Owner-locked dedup prevents foreign owner release
  const store = makeMemoryRateLimitStore();
  const cfg = resolveContactConfig(makeLiveEnv());
  const firstClaim = await claimSubmissionLock({
    submissionId: 'sub_once',
    config: cfg,
    store,
  });
  assert.equal(firstClaim.duplicate, false);

  const foreignReleaseOk = await releaseSubmissionLockIfOwned({
    submissionId: 'sub_once',
    ownerToken: 'wrong-owner-token',
    config: cfg,
    store,
  });
  assert.equal(foreignReleaseOk, false);

  const secondClaim = await claimSubmissionLock({
    submissionId: 'sub_once',
    config: cfg,
    store,
  });
  assert.equal(secondClaim.duplicate, true);
});

test('Route handler enforces proxy identity, global rate limit, Content-Type, origin, disabled state, size limits, honeypot, Turnstile, dedup, and safe logging', async () => {
  const liveEnv = makeLiveEnv();

  // 415 Unsupported Media Type
  const badContentType = await handleContactSubmission(
    makeJsonRequest(makeValidPayload(), { contentType: 'text/plain' }),
    { env: liveEnv },
  );
  assert.equal(badContentType.status, 415);
  assert.equal(badContentType.headers.get('cache-control'), 'no-store, max-age=0');

  // 403 cross-site Sec-Fetch-Site
  const crossSite = await handleContactSubmission(
    makeJsonRequest(makeValidPayload(), {
      headers: { 'sec-fetch-site': 'cross-site' },
    }),
    { env: liveEnv },
  );
  assert.equal(crossSite.status, 403);

  // 503 disabled mode (fail closed)
  const disabledRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload()),
    { env: { NODE_ENV: 'production', CONTACT_FORM_ENABLED: 'false' } },
  );
  assert.equal(disabledRes.status, 503);

  // 503 unverified production proxy identity fails closed when trusted header missing
  const missingTrustedIp = await handleContactSubmission(
    makeJsonRequest(makeValidPayload(), {
      includeDefaultVercelIp: false,
      headers: {
        'cf-ray': 'spoofed-ray',
        'cf-connecting-ip': '198.51.100.88',
        'x-forwarded-for': '198.51.100.88',
      },
    }),
    { env: liveEnv, rateLimitStore: makeMemoryRateLimitStore() },
  );
  assert.equal(missingTrustedIp.status, 503);

  // 403 disallowed or missing Origin in live mode
  const badOrigin = await handleContactSubmission(
    makeJsonRequest(makeValidPayload(), { origin: 'https://attacker.example' }),
    { env: liveEnv },
  );
  assert.equal(badOrigin.status, 403);

  const missingOrigin = await handleContactSubmission(
    makeJsonRequest(makeValidPayload(), { origin: null }),
    { env: liveEnv },
  );
  assert.equal(missingOrigin.status, 403);

  // 413 Payload Too Large
  const hugePayload = JSON.stringify(
    makeValidPayload({ message: 'a'.repeat(CONTACT_LIMITS.maxBodyBytes + 200) }),
  );
  const tooLarge = await handleContactSubmission(
    makeJsonRequest(null, { rawBodyText: hugePayload }),
    { env: liveEnv },
  );
  assert.equal(tooLarge.status, 413);

  // Spoofed x-forwarded-for cannot bypass per-IP quota on Vercel
  const spoofRotateStore = makeMemoryRateLimitStore(2, 100);
  await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 's1' }), {
      headers: { 'x-vercel-forwarded-for': '203.0.113.5', 'x-forwarded-for': '1.1.1.1' },
    }),
    {
      env: liveEnv,
      rateLimitStore: spoofRotateStore,
      verifyTurnstile: async () => ({ ok: true }),
      resendClient: { emails: { async send() { return { data: { id: 'm1' }, error: null }; } } },
    },
  );
  await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 's2' }), {
      headers: { 'x-vercel-forwarded-for': '203.0.113.5', 'x-forwarded-for': '2.2.2.2' },
    }),
    {
      env: liveEnv,
      rateLimitStore: spoofRotateStore,
      verifyTurnstile: async () => ({ ok: true }),
      resendClient: { emails: { async send() { return { data: { id: 'm2' }, error: null }; } } },
    },
  );
  const spoofThrottled = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 's3' }), {
      headers: { 'x-vercel-forwarded-for': '203.0.113.5', 'x-forwarded-for': '3.3.3.3' },
    }),
    { env: liveEnv, rateLimitStore: spoofRotateStore, verifyTurnstile: async () => ({ ok: true }) },
  );
  assert.equal(spoofThrottled.status, 429);

  // Bounded global quota stops distributed bot flooding across distinct client IPs
  const globalStore = makeMemoryRateLimitStore(5, 2);
  for (const [idx, ip] of ['203.0.113.11', '203.0.113.12'].entries()) {
    const ok = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: `g_${idx}` }), {
        headers: { 'x-vercel-forwarded-for': ip },
      }),
      {
        env: liveEnv,
        rateLimitStore: globalStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: { emails: { async send() { return { data: { id: `gm_${idx}` }, error: null }; } } },
      },
    );
    assert.equal(ok.status, 200);
  }
  const globalBlocked = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'g_3' }), {
      headers: { 'x-vercel-forwarded-for': '203.0.113.13' },
    }),
    { env: liveEnv, rateLimitStore: globalStore, verifyTurnstile: async () => ({ ok: true }) },
  );
  assert.equal(globalBlocked.status, 429);

  // 400 Honeypot silently stops bots without sending email or calling Turnstile
  let turnstileCalled = 0;
  let resendCalled = 0;
  const honeypotRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ website: 'https://spam-bot.invalid' })),
    {
      env: liveEnv,
      rateLimitStore: makeMemoryRateLimitStore(),
      verifyTurnstile: async () => {
        turnstileCalled += 1;
        return { ok: true };
      },
      resendClient: {
        emails: {
          async send() {
            resendCalled += 1;
            return { data: { id: 'should_not_send' }, error: null };
          },
        },
      },
    },
  );
  assert.equal(honeypotRes.status, 400);
  assert.equal(turnstileCalled, 0);
  assert.equal(resendCalled, 0);

  // 403 Turnstile failed stops before Resend
  const turnstileFailRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload()),
    {
      env: liveEnv,
      rateLimitStore: makeMemoryRateLimitStore(),
      verifyTurnstile: async () => ({ ok: false, reason: 'SITEVERIFY_FAILED' }),
      resendClient: {
        emails: {
          async send() {
            resendCalled += 1;
            return { data: { id: 'should_not_send' }, error: null };
          },
        },
      },
    },
  );
  assert.equal(turnstileFailRes.status, 403);
  assert.equal(resendCalled, 0);

  // 503 Rate limit / Redis outage fails closed
  const brokenStore: RateLimitStore = {
    async limit() {
      throw new Error('redis unreachable');
    },
  };
  const outageRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload()),
    {
      env: liveEnv,
      rateLimitStore: brokenStore,
      verifyTurnstile: async () => ({ ok: true }),
    },
  );
  assert.equal(outageRes.status, 503);

  // Non-production mock mode returns 200 without invoking Resend
  const mockModeRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'sub_mock_1' }), {
      origin: 'http://localhost:3000',
    }),
    {
      env: {
        NODE_ENV: 'development',
        CONTACT_FORM_ENABLED: 'true',
        CONTACT_TEST_MODE: 'mock',
      },
    },
  );
  assert.equal(mockModeRes.status, 200);
});

test('Email idempotency handles concurrent duplicates, definitive rejections, ambiguous timeouts, same-key retries, late responses, and logs without PII', async () => {
  const liveEnv = makeLiveEnv();
  const capturedLogs: string[] = [];
  const origInfo = console.info;
  const origError = console.error;
  console.info = (...args: unknown[]) => capturedLogs.push(args.join(' '));
  console.error = (...args: unknown[]) => capturedLogs.push(args.join(' '));

  try {
    // 1. Concurrent duplicate requests with identical submissionId send strictly ONE email
    const concStore = makeMemoryRateLimitStore(10);
    let concSendCalls = 0;
    let releaseResend!: () => void;
    const resendGate = new Promise<void>((resolve) => {
      releaseResend = resolve;
    });

    const p1 = handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_concurrent' })),
      {
        env: liveEnv,
        rateLimitStore: concStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send() {
              concSendCalls += 1;
              await resendGate;
              return { data: { id: 'msg_conc_1' }, error: null };
            },
          },
        },
      },
    );
    await new Promise((r) => setTimeout(r, 15));
    const resConcurrent2 = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_concurrent' })),
      {
        env: liveEnv,
        rateLimitStore: concStore,
        verifyTurnstile: async () => ({ ok: true }),
      },
    );
    assert.equal(resConcurrent2.status, 409);
    releaseResend();
    const resConcurrent1 = await p1;
    assert.equal(resConcurrent1.status, 200);
    assert.equal(concSendCalls, 1);

    // 2. Definitive rejection releases lock cleanly so subsequent retry succeeds
    const defStore = makeMemoryRateLimitStore(10);
    const defFail = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_definitive' })),
      {
        env: liveEnv,
        rateLimitStore: defStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send() {
              return {
                data: null,
                error: { name: 'validation_error', message: 'domain unverified', statusCode: 422 },
              };
            },
          },
        },
      },
    );
    assert.equal(defFail.status, 503);
    assert.equal(defStore.locks.size, 0, 'Definitive rejection must release lock for retry');

    const defRetryOk = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_definitive' })),
      {
        env: liveEnv,
        rateLimitStore: defStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send() {
              return { data: { id: 'msg_def_retry' }, error: null };
            },
          },
        },
      },
    );
    assert.equal(defRetryOk.status, 200);

    // 3. Ambiguous 5xx/network failure retains lock as 'ambiguous' + deterministic body + same Idempotency-Key on retry
    const retryStore = makeMemoryRateLimitStore(10);
    const seenKeys: string[] = [];
    const seenHtmls: string[] = [];

    const ambigFail = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_ambig_1' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send(payload, options) {
              seenKeys.push(String(options?.idempotencyKey));
              seenHtmls.push(payload.html);
              // Simulate upstream 502 / ambiguous gateway drop even after provider queued email
              return {
                data: null,
                error: { name: 'application_error', message: 'upstream gateway timeout', statusCode: 502 },
              };
            },
          },
        },
      },
    );
    assert.equal(ambigFail.status, 503);
    const lockEntry = Array.from(retryStore.locks.values())[0];
    assert.equal(lockEntry?.state, 'ambiguous');

    // Wait 5ms so new Date() would differ if not preserved deterministically
    await new Promise((r) => setTimeout(r, 10));

    // Same-key retry hits Resend with identical Idempotency-Key AND identical HTML payload
    const sameKeyRetry = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_ambig_1' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send(payload, options) {
              seenKeys.push(String(options?.idempotencyKey));
              seenHtmls.push(payload.html);
              return { data: { id: 'msg_idempotent_cached' }, error: null };
            },
          },
        },
      },
    );
    assert.equal(sameKeyRetry.status, 200);
    assert.equal(seenKeys[0], 'contact-message/sub_ambig_1');
    assert.equal(seenKeys[1], 'contact-message/sub_ambig_1');
    assert.equal(seenHtmls[0], seenHtmls[1], 'Resend payload must match deterministically across ambiguous same-key retry');

    // Post-success replay with same submissionId is permanently blocked with 409
    const postSuccessReplay = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_ambig_1' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
      },
    );
    assert.equal(postSuccessReplay.status, 409);

    // 4. Actual provider timeout after slow provider acceptance + late response never corrupts a newer request lock
    const timeoutStore = makeMemoryRateLimitStore(10);
    let lateResolve!: (val: { data: { id: string } | null; error: null }) => void;
    const lateEmailPromise = new Promise<{ data: { id: string } | null; error: null }>((resolve) => {
      lateResolve = resolve;
    });
    const slowRes = await sendContactNotification({
      config: resolveContactConfig(makeLiveEnv()),
      message: {
        name: 'Aarav Mehta',
        email: 'aarav@example.com',
        topic: 'Technical Discussion',
        message: 'Testing timeout after provider acceptance and late provider response.',
      },
      requestId: 'req_slow_1',
      submissionId: 'sub_late_1',
      submittedAtIso: '2026-12-02T10:30:00.000Z',
      timeoutMs: 15,
      client: { emails: { send: () => lateEmailPromise } },
    });
    assert.equal(slowRes.ok, false);
    assert.equal(slowRes.outcome, 'ambiguous');
    assert.equal(slowRes.errorCode, 'EMAIL_PROVIDER_TIMEOUT');

    // Simulate lock transitioning to another active owner while slow request was still pending in upstream network
    const claimActive = await claimSubmissionLock({
      submissionId: 'sub_other_active',
      config: resolveContactConfig(liveEnv),
      store: timeoutStore,
    });
    assert.equal(claimActive.duplicate, false);
    const staleReleaseAttempt = await releaseSubmissionLockIfOwned({
      submissionId: 'sub_other_active',
      ownerToken: 'stale-timed-out-request-owner',
      config: resolveContactConfig(liveEnv),
      store: timeoutStore,
    });
    assert.equal(staleReleaseAttempt, false, 'Timed-out request must never delete another active request lock');

    // Late provider resolution settles cleanly in background without crashing Node or falsely succeeding
    lateResolve({ data: { id: 'msg_late_arrived' }, error: null });
    await new Promise((r) => setTimeout(r, 15));

    // 5. Redis failure during claimLock fails closed cleanly (503)
    const claimFailsStore = makeMemoryRateLimitStore(10);
    claimFailsStore.claimLock = async () => {
      throw new Error('Redis dedup failure');
    };
    const dedupOutageRes = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_redis_down' })),
      {
        env: liveEnv,
        rateLimitStore: claimFailsStore,
        verifyTurnstile: async () => ({ ok: true }),
      },
    );
    assert.equal(dedupOutageRes.status, 503);
  } finally {
    console.info = origInfo;
    console.error = origError;
  }

  const combinedLogs = capturedLogs.join('\n');
  assert.ok(!combinedLogs.includes('aarav@example.com'), 'Logs must never expose visitor email');
  assert.ok(!combinedLogs.includes('Aarav Mehta'), 'Logs must never expose visitor name');
  assert.ok(!combinedLogs.includes('re_test_mock_key_value'), 'Logs must never expose Resend key');
});

test('ContactForm honeypot prevents browser autofill false positives while preserving bot rejection', async () => {
  const formSource = fs.readFileSync(
    path.join(process.cwd(), 'src', 'components', 'contact', 'ContactForm.tsx'),
    'utf8',
  );

  assert.equal(
    /id="f-website"|name="website"/.test(formSource),
    false,
    'Honeypot DOM input must avoid autofill-magnet id/name="website" attributes',
  );
  assert.match(formSource, /name="hp_guard"/);
  assert.match(formSource, /autoComplete="one-time-code"/);
  assert.match(formSource, /inert=\{true\}/);

  // Native browser :autofill on the hidden control clears cleanly so valid human submits succeed
  const autofilledControl = {
    value: 'https://personal-site.example',
    matches: (sel: string) => sel === ':autofill' || sel === ':-webkit-autofill',
  };
  assert.equal(isBrowserAutofilled(autofilledControl), true);
  assert.equal(
    resolveSafeHoneypotValue(autofilledControl, 'https://personal-site.example'),
    '',
  );

  // Programmatic bot DOM fill (without native :autofill) still forwards payload & triggers server 400
  const botFilledControl = {
    value: 'https://spam-bot.invalid',
    matches: () => false,
  };
  const outgoingWebsite = resolveSafeHoneypotValue(botFilledControl, '');
  assert.equal(outgoingWebsite, 'https://spam-bot.invalid');

  let turnstileCalled = 0;
  let resendCalled = 0;
  const botBlocked = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ website: outgoingWebsite })),
    {
      env: makeLiveEnv(),
      rateLimitStore: makeMemoryRateLimitStore(),
      verifyTurnstile: async () => {
        turnstileCalled += 1;
        return { ok: true };
      },
      resendClient: {
        emails: {
          async send() {
            resendCalled += 1;
            return { data: { id: 'should_not_send' }, error: null };
          },
        },
      },
    },
  );
  assert.equal(botBlocked.status, 400);
  const botJson = (await botBlocked.json()) as { code: string; message: string };
  assert.equal(botJson.code, 'VALIDATION_ERROR');
  assert.equal(turnstileCalled, 0);
  assert.equal(resendCalled, 0);
});
