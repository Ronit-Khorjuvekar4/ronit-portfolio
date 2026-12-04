// RONIT — Concept D · Server-only POST /api/contact orchestration pipeline.
import 'server-only';
import { randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import {
  resolveContactConfig,
  type ContactEnvSource,
  type ContactServerConfig,
} from '@/lib/server/env';
import { sendContactNotification, type ResendLikeClient } from '@/lib/server/email';
import {
  checkContactRateLimit,
  claimSubmissionLock,
  extractTrustedClientIp,
  hashClientIdentifier,
  markSubmissionLockStateIfOwned,
  releaseSubmissionLockIfOwned,
  type RateLimitStore,
} from '@/lib/server/rate-limit';
import {
  hasJsonContentType,
  isAllowedRequestOrigin,
  logContactEvent,
  readBoundedBodyText,
} from '@/lib/server/request-guard';
import {
  TURNSTILE_EXPECTED_ACTION,
  verifyTurnstileToken,
  type TurnstileVerificationResult,
} from '@/lib/server/turnstile';
import {
  CONTACT_LIMITS,
  contactPayloadSchema,
  extractFieldErrors,
  type ContactApiError,
  type ContactApiSuccess,
  type ContactErrorCode,
} from '@/lib/validation/contact';

export interface ContactHandlerDeps {
  env?: ContactEnvSource;
  resendClient?: ResendLikeClient;
  rateLimitStore?: RateLimitStore;
  verifyTurnstile?: (params: {
    token: string;
    secretKey: string;
    remoteIp?: string;
    idempotencyKey?: string;
    allowedHostnames?: string[];
    expectedAction?: string;
  }) => Promise<TurnstileVerificationResult>;
}

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
} as const;

function errorJson(
  status: number,
  code: ContactErrorCode,
  message: string,
  extra?: {
    requestId?: string;
    fieldErrors?: ContactApiError['fieldErrors'];
    retryAfterSeconds?: number;
    headers?: Record<string, string>;
  },
): NextResponse<ContactApiError> {
  const payload: ContactApiError = {
    ok: false,
    code,
    message,
    ...(extra?.requestId ? { requestId: extra.requestId } : {}),
    ...(extra?.fieldErrors && Object.keys(extra.fieldErrors).length > 0
      ? { fieldErrors: extra.fieldErrors }
      : {}),
    ...(typeof extra?.retryAfterSeconds === 'number'
      ? { retryAfterSeconds: extra.retryAfterSeconds }
      : {}),
  };

  return NextResponse.json(payload, {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...(extra?.headers ?? {}),
    },
  });
}

function createNonProductionMockStore(config: ContactServerConfig): RateLimitStore {
  return {
    async limit() {
      return {
        success: true,
        limit: config.rateLimit.max,
        remaining: Math.max(0, config.rateLimit.max - 1),
        reset: Date.now() + config.rateLimit.windowSeconds * 1000,
      };
    },
    async limitGlobal() {
      return {
        success: true,
        limit: config.globalRateLimit.max,
        remaining: Math.max(0, config.globalRateLimit.max - 1),
        reset: Date.now() + config.globalRateLimit.windowSeconds * 1000,
      };
    },
    async claimLock(_key, _owner, submittedAtIso) {
      return { claimed: true, submittedAtIso };
    },
    async updateLockStateIfOwned() {
      return true;
    },
    async releaseLockIfOwned() {
      return true;
    },
  };
}

/** Handles incoming POST /api/contact enquiries with platform IP verification, rate limits, Turnstile, idempotency locks, and Resend. */
export async function handleContactSubmission(
  request: Request,
  deps?: ContactHandlerDeps,
): Promise<NextResponse<ContactApiSuccess | ContactApiError>> {
  const requestId = randomUUID();
  const config = resolveContactConfig(deps?.env);

  // 1. Strict JSON Content-Type check blocks classic HTML form-encoded CSRF posts.
  if (!hasJsonContentType(request.headers)) {
    logContactEvent('warn', 'contact.unsupported_media_type', {
      requestId,
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
    return errorJson(
      415,
      'UNSUPPORTED_MEDIA_TYPE',
      'Requests must use application/json content type.',
      { requestId },
    );
  }

  // 2. Reject explicit cross-site fetch metadata early even if contact pipeline is disabled.
  const secFetchSite = request.headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (secFetchSite === 'cross-site') {
    logContactEvent('warn', 'contact.cross_site_blocked', {
      requestId,
      status: 403,
      code: 'ORIGIN_FORBIDDEN',
    });
    return errorJson(403, 'ORIGIN_FORBIDDEN', 'Request origin is not permitted.', {
      requestId,
    });
  }

  // 3. Fail closed cleanly whenever delivery is disabled, secrets are missing, or proxy trust is unconfigured.
  if (config.mode === 'disabled') {
    logContactEvent('warn', 'contact.disabled', {
      requestId,
      status: 503,
      code: 'UNAVAILABLE',
      detail: `missing_or_disabled:${config.missingConfig.join(',')}`,
    });
    return errorJson(
      503,
      'UNAVAILABLE',
      'Contact form delivery is currently unavailable. Please email or message Ronit directly.',
      { requestId },
    );
  }

  // 4. Verify request Origin against allowlist in enabled modes.
  if (!isAllowedRequestOrigin(request.headers, config)) {
    logContactEvent('warn', 'contact.origin_forbidden', {
      requestId,
      status: 403,
      code: 'ORIGIN_FORBIDDEN',
    });
    return errorJson(403, 'ORIGIN_FORBIDDEN', 'Request origin is not permitted.', {
      requestId,
    });
  }

  // 5. Read request body strictly bounded to prevent memory exhaustion / DoS payloads.
  const bodyRead = await readBoundedBodyText(request, CONTACT_LIMITS.maxBodyBytes);
  if (!bodyRead.ok) {
    const status = bodyRead.reason === 'TOO_LARGE' ? 413 : 400;
    const code =
      bodyRead.reason === 'TOO_LARGE' ? 'PAYLOAD_TOO_LARGE' : 'VALIDATION_ERROR';
    logContactEvent('warn', 'contact.body_rejected', {
      requestId,
      status,
      code,
    });
    return errorJson(
      status,
      code,
      bodyRead.reason === 'TOO_LARGE'
        ? 'Request payload exceeds maximum allowed size.'
        : 'Unable to read contact request body.',
      { requestId },
    );
  }

  // 6. Platform-verified client IP resolution (fails closed in production when trusted identity is absent).
  const clientIp = extractTrustedClientIp(request.headers, {
    platform: config.trustedProxyPlatform,
    isProduction: config.isProduction,
  });

  if (!clientIp) {
    logContactEvent('warn', 'contact.client_ip_untrusted', {
      requestId,
      status: 503,
      code: 'UNAVAILABLE',
      detail: `platform:${config.trustedProxyPlatform}`,
    });
    return errorJson(
      503,
      'UNAVAILABLE',
      'Contact protection could not verify request source. Please reach Ronit directly via Email or WhatsApp.',
      { requestId },
    );
  }

  // 7. Distributed per-IP & bounded global rate limiting BEFORE JSON/schema/Turnstile work.
  const ipHash = hashClientIdentifier(clientIp);
  const ipHashPrefix = ipHash.slice(0, 8);
  const activeRateLimitStore =
    deps?.rateLimitStore ??
    (config.mode === 'mock' ? createNonProductionMockStore(config) : undefined);

  const rateLimit = await checkContactRateLimit({
    ipHash,
    config,
    store: activeRateLimitStore,
  });

  if (!rateLimit.ok) {
    logContactEvent('error', 'contact.rate_limit_unavailable', {
      requestId,
      status: 503,
      code: 'UNAVAILABLE',
      ipHashPrefix,
    });
    return errorJson(
      503,
      'UNAVAILABLE',
      'Contact protection is temporarily unavailable. Please reach Ronit directly via Email or WhatsApp.',
      { requestId },
    );
  }

  if (!rateLimit.allowed) {
    logContactEvent('warn', 'contact.rate_limited', {
      requestId,
      status: 429,
      code: 'RATE_LIMITED',
      ipHashPrefix,
      detail: rateLimit.scope ? `scope:${rateLimit.scope}` : undefined,
    });
    return errorJson(
      429,
      'RATE_LIMITED',
      rateLimit.scope === 'global'
        ? `High message volume right now. Please wait ${rateLimit.retryAfterSeconds} seconds or reach Ronit via Email or WhatsApp.`
        : `Too many messages received from this network. Please wait ${rateLimit.retryAfterSeconds} seconds or email Ronit directly.`,
      {
        requestId,
        retryAfterSeconds: rateLimit.retryAfterSeconds,
        headers: {
          'Retry-After': String(rateLimit.retryAfterSeconds),
          'X-RateLimit-Limit': String(rateLimit.limit),
          'X-RateLimit-Remaining': String(rateLimit.remaining),
        },
      },
    );
  }

  // 8. Parse JSON safely and ensure a non-array plain JSON object.
  let rawPayload: unknown;
  try {
    rawPayload = JSON.parse(bodyRead.text);
  } catch {
    logContactEvent('warn', 'contact.malformed_json', {
      requestId,
      status: 400,
      code: 'VALIDATION_ERROR',
      ipHashPrefix,
    });
    return errorJson(400, 'VALIDATION_ERROR', 'Malformed JSON request body.', {
      requestId,
    });
  }

  if (typeof rawPayload !== 'object' || rawPayload === null || Array.isArray(rawPayload)) {
    logContactEvent('warn', 'contact.invalid_json_shape', {
      requestId,
      status: 400,
      code: 'VALIDATION_ERROR',
      ipHashPrefix,
    });
    return errorJson(400, 'VALIDATION_ERROR', 'Expected a JSON message object.', {
      requestId,
    });
  }

  // 9. Strict Zod validation (shared rules + unexpected key rejection + control-char blocking).
  const parsed = contactPayloadSchema.safeParse(rawPayload);
  if (!parsed.success) {
    const fieldErrors = extractFieldErrors(parsed.error);
    logContactEvent('warn', 'contact.validation_failed', {
      requestId,
      status: 400,
      code: 'VALIDATION_ERROR',
      ipHashPrefix,
    });
    return errorJson(
      400,
      'VALIDATION_ERROR',
      'Please review the highlighted fields and try again.',
      { requestId, fieldErrors },
    );
  }

  const contactMessage = parsed.data;

  // 10. Honeypot trap: bots filling the off-screen website field are stopped quietly.
  if (contactMessage.website.trim().length > 0) {
    logContactEvent('warn', 'contact.honeypot_triggered', {
      requestId,
      status: 400,
      code: 'VALIDATION_ERROR',
      ipHashPrefix,
    });
    return errorJson(
      400,
      'VALIDATION_ERROR',
      'Unable to accept this submission. Please contact Ronit directly via Email or WhatsApp.',
      { requestId },
    );
  }

  // 11. Server-side Cloudflare Turnstile verification in live mode.
  if (config.mode === 'live') {
    if (!contactMessage.turnstileToken) {
      logContactEvent('warn', 'contact.turnstile_missing', {
        requestId,
        status: 400,
        code: 'TURNSTILE_REQUIRED',
        ipHashPrefix,
      });
      return errorJson(
        400,
        'TURNSTILE_REQUIRED',
        'Please complete the verification check before sending your message.',
        { requestId },
      );
    }

    const turnstileResult = await (deps?.verifyTurnstile ?? verifyTurnstileToken)({
      token: contactMessage.turnstileToken,
      secretKey: config.turnstileSecretKey,
      remoteIp: clientIp,
      idempotencyKey: requestId,
      allowedHostnames: config.turnstileAllowedHostnames,
      expectedAction: TURNSTILE_EXPECTED_ACTION,
    });

    if (!turnstileResult.ok) {
      const isUnavailable = turnstileResult.reason === 'PROVIDER_UNAVAILABLE';
      const status = isUnavailable ? 503 : 403;
      const code = isUnavailable ? 'UNAVAILABLE' : 'TURNSTILE_FAILED';
      logContactEvent('warn', 'contact.turnstile_rejected', {
        requestId,
        status,
        code,
        ipHashPrefix,
        detail: turnstileResult.reason,
      });
      return errorJson(
        status,
        code,
        isUnavailable
          ? 'Human verification service is temporarily unreachable. Please try again or reach Ronit via Email or WhatsApp.'
          : 'Human verification failed or expired. Please complete the check again.',
        { requestId },
      );
    }
  }

  // 12. Owner-locked atomic deduplication claim before outbound email delivery.
  const lockClaim = await claimSubmissionLock({
    submissionId: contactMessage.submissionId,
    config,
    store: activeRateLimitStore,
  });

  if (!lockClaim.ok) {
    logContactEvent('error', 'contact.dedup_unavailable', {
      requestId,
      status: 503,
      code: 'UNAVAILABLE',
      ipHashPrefix,
    });
    return errorJson(
      503,
      'UNAVAILABLE',
      'Unable to confirm submission uniqueness right now. Please try again or reach Ronit directly.',
      { requestId },
    );
  }

  if (lockClaim.duplicate) {
    logContactEvent('warn', 'contact.duplicate_submission', {
      requestId,
      status: 409,
      code: 'DUPLICATE_SUBMISSION',
      ipHashPrefix,
    });
    return errorJson(
      409,
      'DUPLICATE_SUBMISSION',
      'This message was already submitted. Please wait before sending another note.',
      { requestId },
    );
  }

  const topicLabel = contactMessage.topic || 'General Conversation';

  // 13. Explicit non-production mock delivery (blocked cleanly in NODE_ENV=production).
  if (config.mode === 'mock') {
    await markSubmissionLockStateIfOwned({
      submissionId: contactMessage.submissionId,
      ownerToken: lockClaim.ownerToken,
      nextState: 'delivered',
      config,
      store: activeRateLimitStore,
    });
    logContactEvent('info', 'contact.mock_delivered', {
      requestId,
      status: 200,
      mode: 'mock',
      topic: topicLabel,
      ipHashPrefix,
    });
    return NextResponse.json<ContactApiSuccess>(
      {
        ok: true,
        requestId,
        mode: 'mock',
        message: 'Message received in local mock mode (no email sent).',
      },
      { status: 200, headers: NO_STORE_HEADERS },
    );
  }

  // 14. Live Resend delivery strictly to configured owner inbox with deterministic timestamp & Idempotency-Key.
  const delivery = await sendContactNotification({
    config,
    message: {
      name: contactMessage.name,
      email: contactMessage.email,
      topic: contactMessage.topic,
      message: contactMessage.message,
    },
    requestId,
    submissionId: contactMessage.submissionId || undefined,
    submittedAtIso: lockClaim.submittedAtIso,
    client: deps?.resendClient,
  });

  if (!delivery.ok) {
    if (delivery.outcome === 'definitive_rejected') {
      await releaseSubmissionLockIfOwned({
        submissionId: contactMessage.submissionId,
        ownerToken: lockClaim.ownerToken,
        config,
        store: activeRateLimitStore,
      });
    } else {
      await markSubmissionLockStateIfOwned({
        submissionId: contactMessage.submissionId,
        ownerToken: lockClaim.ownerToken,
        nextState: 'ambiguous',
        config,
        store: activeRateLimitStore,
      });
    }

    logContactEvent('error', 'contact.delivery_failed', {
      requestId,
      status: 503,
      code: 'DELIVERY_FAILED',
      mode: 'live',
      topic: topicLabel,
      ipHashPrefix,
      detail: `${delivery.outcome}:${delivery.errorCode ?? 'unknown'}`,
    });
    return errorJson(
      503,
      'DELIVERY_FAILED',
      delivery.outcome === 'ambiguous'
        ? 'Could not confirm email delivery before the connection timed out. Your message is still in the form — retry without retyping or reach Ronit via Email or WhatsApp.'
        : 'Unable to send your message right now. Your details remain in the form — please try again or reach Ronit directly via Email or WhatsApp.',
      { requestId },
    );
  }

  await markSubmissionLockStateIfOwned({
    submissionId: contactMessage.submissionId,
    ownerToken: lockClaim.ownerToken,
    nextState: 'delivered',
    config,
    store: activeRateLimitStore,
  });

  logContactEvent('info', 'contact.delivered', {
    requestId,
    status: 200,
    mode: 'live',
    topic: topicLabel,
    ipHashPrefix,
    detail: delivery.messageId,
  });

  return NextResponse.json<ContactApiSuccess>(
    {
      ok: true,
      requestId,
      mode: 'live',
      message: 'Message delivered successfully.',
    },
    { status: 200, headers: NO_STORE_HEADERS },
  );
}
