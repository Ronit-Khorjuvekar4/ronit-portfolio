// RONIT — Concept D · Automated unit & integration tests for Contact validation, security guards, email, Turnstile, rate limiting, and POST /api/contact.
import assert from 'node:assert/strict';
import test from 'node:test';
import { handleContactSubmission } from '@/lib/server/contact-handler';
import { sendEnquiryNotification } from '@/lib/server/email';
import {
  escapeHtml,
  formatEnquiryEmail,
  stripCrlf,
} from '@/lib/server/email-utils';
import { resolveContactConfig, type ContactEnvSource } from '@/lib/server/env';
import {
  claimSubmissionId,
  extractTrustedClientIp,
  hashClientIdentifier,
  type RateLimitStore,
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
    type: 'Custom Website Development',
    budget: '$3k - $5k',
    desc: 'We need a fast Next.js portfolio redesign focused on conversions.',
    turnstileToken: 'test-turnstile-token-value',
    website: '',
    submissionId: 'sub_test123456',
    ...overrides,
  };
}

function makeLiveEnv(overrides: ContactEnvSource = {}): ContactEnvSource {
  return {
    CONTACT_FORM_ENABLED: 'true',
    RESEND_API_KEY: 're_test_mock_key_value',
    CONTACT_FROM_EMAIL: 'Portfolio Enquiry <enquiry@ronit.dev>',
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

function makeMemoryRateLimitStore(maxAllowed = 5): RateLimitStore {
  const hits = new Map<string, number>();
  const dedup = new Set<string>();

  return {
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
    async claimSubmission(submissionKey: string) {
      if (dedup.has(submissionKey)) {
        return false;
      }
      dedup.add(submissionKey);
      return true;
    },
    async releaseSubmission(submissionKey: string) {
      dedup.delete(submissionKey);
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
  },
): Request {
  const headers = new Headers(options?.headers);
  if (options?.contentType !== null) {
    headers.set('content-type', options?.contentType ?? 'application/json');
  }
  if (options?.origin !== null) {
    headers.set('origin', options?.origin ?? 'https://ronit.dev');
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
      type: '',
      budget: '  Flexible ',
      desc: 'Line one.\r\nLine two with sufficient project detail.',
    }),
  );

  assert.equal(parsed.success, true);
  assert.equal(parsed.data.name, 'Maya Kapoor');
  assert.equal(parsed.data.email, 'maya@studio.in');
  assert.equal(parsed.data.budget, 'Flexible');
  assert.equal(parsed.data.desc, 'Line one.\nLine two with sufficient project detail.');
});

test('Zod validation rejects invalid fields, control chars, wrong types, and unknown keys', () => {
  const emptyErrors = validateContactForm({
    name: '   ',
    email: 'invalid-email',
    type: 'Invalid Option',
    budget: 'x'.repeat(CONTACT_LIMITS.budgetMax + 1),
    desc: 'short',
  });

  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.type);
  assert.ok(emptyErrors.budget);
  assert.ok(emptyErrors.desc);

  const crlfAttempt = contactPayloadSchema.safeParse(
    makeValidPayload({ name: 'Eve\r\nBcc: victim@example.com' }),
  );
  assert.equal(crlfAttempt.success, false);

  const wrongType = contactPayloadSchema.safeParse(
    makeValidPayload({ budget: 5000 }),
  );
  assert.equal(wrongType.success, false);

  const unexpectedKey = contactPayloadSchema.safeParse(
    makeValidPayload({ role: 'admin' }),
  );
  assert.equal(unexpectedKey.success, false);
});

test('Environment config fails closed and never allows mock mode in production', () => {
  const disabled = resolveContactConfig({ NODE_ENV: 'production' });
  assert.equal(disabled.mode, 'disabled');
  assert.ok(disabled.missingConfig.includes('CONTACT_FORM_ENABLED'));

  const incomplete = resolveContactConfig(
    makeLiveEnv({ RESEND_API_KEY: '' }),
  );
  assert.equal(incomplete.mode, 'disabled');
  assert.ok(incomplete.missingConfig.includes('RESEND_API_KEY'));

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

test('Email formatting escapes HTML, prevents header injection, and uses idempotencyKey', async () => {
  assert.equal(stripCrlf('Alice\r\nBcc: hack@example.com'), 'AliceBcc: hack@example.com');
  assert.equal(
    escapeHtml('<script>alert("xss")</script> & \'test\''),
    '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;',
  );

  const formatted = formatEnquiryEmail({
    enquiry: {
      name: '<img src=x onerror=alert(1)>',
      email: 'visitor@example.com',
      type: 'Full-Stack Web Application',
      budget: '$5k+',
      desc: 'Line 1 <script>bad</script>\nLine 2',
    },
    requestId: 'req-123',
    submittedAtIso: '2026-12-01T12:00:00.000Z',
  });

  assert.equal(formatted.subject, 'New Portfolio Enquiry — Full-Stack Web Application');
  assert.ok(!formatted.html.includes('<script>'));
  assert.ok(!formatted.html.includes('<img '));
  assert.ok(formatted.html.includes('&lt;script&gt;bad&lt;/script&gt;<br />Line 2'));

  let sentPayload: Record<string, unknown> | undefined;
  let sentOptions: Record<string, unknown> | undefined;

  const result = await sendEnquiryNotification({
    config: resolveContactConfig(makeLiveEnv()),
    enquiry: {
      name: 'Rohan',
      email: 'rohan@example.com',
      type: 'Landing Page',
      budget: '$2k',
      desc: 'High converting launch page needed within 3 weeks.',
    },
    requestId: 'req-abc',
    submissionId: 'sub_abc',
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
  assert.equal(result.messageId, 'email_123');
  assert.deepEqual(sentPayload?.to, ['ronit.khorjuvekar04@gmail.com']);
  assert.equal(sentPayload?.replyTo, 'rohan@example.com');
  assert.equal(sentOptions?.idempotencyKey, 'contact-enquiry/sub_abc');

  const timeoutResult = await sendEnquiryNotification({
    config: resolveContactConfig(makeLiveEnv()),
    enquiry: {
      name: 'Rohan',
      email: 'rohan@example.com',
      type: 'Landing Page',
      budget: '$2k',
      desc: 'High converting launch page needed within 3 weeks.',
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
          action: 'contact_enquiry',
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
          action: 'contact_enquiry',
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

test('Rate-limit helpers extract trusted IPs, prevent spoofing, normalize IPv6-mapped IPv4, and deduplicate submissions', async () => {
  // Spoofed cf-connecting-ip without cf-ray must be ignored in favor of Vercel edge header
  const spoofAttempt = new Headers({
    'cf-connecting-ip': '198.51.100.77',
    'x-vercel-forwarded-for': '203.0.113.9',
    'x-forwarded-for': '198.51.100.2, 203.0.113.9',
  });
  assert.equal(extractTrustedClientIp(spoofAttempt), '203.0.113.9');

  // Authentic Cloudflare proxy headers (paired with cf-ray when Vercel header absent)
  const cfProxy = new Headers({
    'cf-ray': '8a1b2c3d4e5f-BOM',
    'cf-connecting-ip': '::ffff:203.0.113.9',
  });
  assert.equal(extractTrustedClientIp(cfProxy), '203.0.113.9');

  const bogusDots = new Headers({
    'x-forwarded-for': '...',
  });
  assert.equal(extractTrustedClientIp(bogusDots), 'unknown');

  const h2 = new Headers({
    'x-forwarded-for': 'not an ip; DROP TABLE',
  });
  assert.equal(extractTrustedClientIp(h2), 'unknown');

  const hashA = hashClientIdentifier('203.0.113.9');
  const hashB = hashClientIdentifier('203.0.113.9');
  assert.equal(hashA, hashB);
  assert.ok(!hashA.includes('203.0.113.9'));

  const store = makeMemoryRateLimitStore();
  const cfg = resolveContactConfig(makeLiveEnv());
  const firstClaim = await claimSubmissionId({
    submissionId: 'sub_once',
    config: cfg,
    store,
  });
  const secondClaim = await claimSubmissionId({
    submissionId: 'sub_once',
    config: cfg,
    store,
  });
  assert.deepEqual(firstClaim, { ok: true, duplicate: false });
  assert.deepEqual(secondClaim, { ok: true, duplicate: true });
});

test('Route handler enforces Content-Type, origin, disabled state, size limits, honeypot, rate limit, Turnstile, dedup, and safe logging', async () => {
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

  // 413 Payload Too Large (over 16 KB without trusting Content-Length alone)
  const hugePayload = JSON.stringify(
    makeValidPayload({ desc: 'a'.repeat(CONTACT_LIMITS.maxBodyBytes + 200) }),
  );
  const tooLarge = await handleContactSubmission(
    makeJsonRequest(null, { rawBodyText: hugePayload }),
    { env: liveEnv },
  );
  assert.equal(tooLarge.status, 413);

  // 400 Malformed JSON (runs rate limit before parse cleanly)
  const malformedStore = makeMemoryRateLimitStore(2);
  const malformedJson = await handleContactSubmission(
    makeJsonRequest(null, { rawBodyText: '{invalid json' }),
    { env: liveEnv, rateLimitStore: malformedStore },
  );
  assert.equal(malformedJson.status, 400);
  await handleContactSubmission(
    makeJsonRequest(null, { rawBodyText: '{invalid json' }),
    { env: liveEnv, rateLimitStore: malformedStore },
  );
  const fuzzerThrottled = await handleContactSubmission(
    makeJsonRequest(null, { rawBodyText: '{invalid json' }),
    { env: liveEnv, rateLimitStore: malformedStore },
  );
  assert.equal(fuzzerThrottled.status, 429);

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

  // 429 Rate Limited
  const tightStore = makeMemoryRateLimitStore(1);
  const firstOk = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'sub_1' })),
    {
      env: liveEnv,
      rateLimitStore: tightStore,
      verifyTurnstile: async () => ({ ok: true }),
      resendClient: {
        emails: {
          async send() {
            return { data: { id: 'msg_1' }, error: null };
          },
        },
      },
    },
  );
  assert.equal(firstOk.status, 200);

  const rateLimitedRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'sub_2' })),
    {
      env: liveEnv,
      rateLimitStore: tightStore,
      verifyTurnstile: async () => ({ ok: true }),
    },
  );
  assert.equal(rateLimitedRes.status, 429);
  assert.ok(Number(rateLimitedRes.headers.get('retry-after')) >= 1);

  // 409 Duplicate submissionId blocked cleanly
  const dedupStore = makeMemoryRateLimitStore(10);
  await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'sub_same' })),
    {
      env: liveEnv,
      rateLimitStore: dedupStore,
      verifyTurnstile: async () => ({ ok: true }),
      resendClient: {
        emails: {
          async send() {
            return { data: { id: 'msg_dedup_1' }, error: null };
          },
        },
      },
    },
  );
  const duplicateRes = await handleContactSubmission(
    makeJsonRequest(makeValidPayload({ submissionId: 'sub_same' })),
    {
      env: liveEnv,
      rateLimitStore: dedupStore,
      verifyTurnstile: async () => ({ ok: true }),
    },
  );
  assert.equal(duplicateRes.status, 409);

  // 503 Rate limit store outage fails closed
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

  // 503 Resend failure returns safe error without leaking PII or API key
  const capturedLogs: string[] = [];
  const origInfo = console.info;
  const origError = console.error;
  console.info = (...args: unknown[]) => capturedLogs.push(args.join(' '));
  console.error = (...args: unknown[]) => capturedLogs.push(args.join(' '));

  try {
    const retryStore = makeMemoryRateLimitStore(5);
    const providerFailRes = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_resend_err' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send() {
              return {
                data: null,
                error: { name: 'validation_error', message: 'domain unverified' },
              };
            },
          },
        },
      },
    );
    assert.equal(providerFailRes.status, 503);

    // Legitimate retry with the SAME submissionId succeeds once provider recovers
    const retryAfterFailRes = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_resend_err' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
        resendClient: {
          emails: {
            async send() {
              return { data: { id: 'msg_retry_ok' }, error: null };
            },
          },
        },
      },
    );
    assert.equal(retryAfterFailRes.status, 200);

    // Replaying the same submissionId AFTER 200 success is blocked cleanly with 409
    const postSuccessReplay = await handleContactSubmission(
      makeJsonRequest(makeValidPayload({ submissionId: 'sub_resend_err' })),
      {
        env: liveEnv,
        rateLimitStore: retryStore,
        verifyTurnstile: async () => ({ ok: true }),
      },
    );
    assert.equal(postSuccessReplay.status, 409);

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
    const mockBody = (await mockModeRes.json()) as { ok: boolean; mode?: string };
    assert.equal(mockBody.ok, true);
    assert.equal(mockBody.mode, 'mock');
  } finally {
    console.info = origInfo;
    console.error = origError;
  }

  const combinedLogs = capturedLogs.join('\n');
  assert.ok(!combinedLogs.includes('aarav@example.com'), 'Logs must never expose visitor email');
  assert.ok(!combinedLogs.includes('Aarav Mehta'), 'Logs must never expose visitor name');
  assert.ok(!combinedLogs.includes('re_test_mock_key_value'), 'Logs must never expose Resend key');
});
