// RONIT — Concept D · Server-only Cloudflare Turnstile token verification via siteverify API.
import 'server-only';

export const TURNSTILE_VERIFY_URL =
  'https://challenges.cloudflare.com/turnstile/v0/siteverify';
export const TURNSTILE_EXPECTED_ACTION = 'contact_message';
const TURNSTILE_TIMEOUT_MS = 5000;

export interface TurnstileVerificationResult {
  ok: boolean;
  reason?: 'MISSING_TOKEN' | 'SITEVERIFY_FAILED' | 'HOSTNAME_MISMATCH' | 'ACTION_MISMATCH' | 'PROVIDER_UNAVAILABLE';
  errorCodes?: string[];
}

interface TurnstileSiteverifyResponse {
  success?: boolean;
  hostname?: string;
  action?: string;
  'error-codes'?: string[];
}

export async function verifyTurnstileToken(params: {
  token: string;
  secretKey: string;
  remoteIp?: string;
  idempotencyKey?: string;
  allowedHostnames?: string[];
  expectedAction?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}): Promise<TurnstileVerificationResult> {
  const token = params.token.trim();
  if (!token) {
    return { ok: false, reason: 'MISSING_TOKEN' };
  }

  const secretKey = params.secretKey.trim();
  if (!secretKey) {
    return { ok: false, reason: 'PROVIDER_UNAVAILABLE' };
  }

  const formBody = new URLSearchParams({
    secret: secretKey,
    response: token,
  });

  if (params.remoteIp && params.remoteIp !== 'unknown') {
    formBody.set('remoteip', params.remoteIp);
  }
  if (params.idempotencyKey) {
    formBody.set('idempotency_key', params.idempotencyKey);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(),
    params.timeoutMs ?? TURNSTILE_TIMEOUT_MS,
  );
  const fetchFn = params.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(TURNSTILE_VERIFY_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formBody.toString(),
      signal: controller.signal,
      cache: 'no-store',
    });

    if (!res.ok) {
      return {
        ok: false,
        reason: 'PROVIDER_UNAVAILABLE',
        errorCodes: [`http_${res.status}`],
      };
    }

    const data = (await res.json()) as TurnstileSiteverifyResponse;
    if (!data || data.success !== true) {
      return {
        ok: false,
        reason: 'SITEVERIFY_FAILED',
        errorCodes: Array.isArray(data?.['error-codes']) ? data['error-codes'] : [],
      };
    }

    const expectedAction = params.expectedAction ?? TURNSTILE_EXPECTED_ACTION;
    // Test keys may return empty action; enforce whenever Turnstile echoes an action label.
    if (data.action && data.action !== expectedAction) {
      return {
        ok: false,
        reason: 'ACTION_MISMATCH',
        errorCodes: ['action_mismatch'],
      };
    }

    const allowedHostnames = params.allowedHostnames ?? [];
    if (allowedHostnames.length > 0) {
      const verifiedHostname = (data.hostname ?? '').trim().toLowerCase();
      if (!verifiedHostname || !allowedHostnames.includes(verifiedHostname)) {
        return {
          ok: false,
          reason: 'HOSTNAME_MISMATCH',
          errorCodes: ['hostname_mismatch'],
        };
      }
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      reason: 'PROVIDER_UNAVAILABLE',
      errorCodes: ['network_or_timeout'],
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
