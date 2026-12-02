// RONIT — Concept D · Server-only Resend email sender with idempotency, outcome classification, and zero auto-replies.
import 'server-only';
import { Resend } from 'resend';
import { formatEnquiryEmail, stripCrlf } from '@/lib/server/email-utils';
import type { ContactServerConfig } from '@/lib/server/env';
import type { ContactEnquiryData } from '@/lib/validation/contact';

export interface ResendSendPayload {
  from: string;
  to: string[];
  replyTo: string;
  subject: string;
  html: string;
  text: string;
}

export interface ResendSendOptions {
  idempotencyKey?: string;
}

export interface ResendLikeClient {
  emails: {
    send(
      payload: ResendSendPayload,
      options?: ResendSendOptions,
    ): Promise<{
      data: { id: string } | null;
      error: { name?: string; message?: string; statusCode?: number | null } | null;
    }>;
  };
}

export type EmailDeliveryOutcome = 'delivered' | 'definitive_rejected' | 'ambiguous';

export interface EmailDeliveryResult {
  ok: boolean;
  outcome: EmailDeliveryOutcome;
  messageId?: string;
  errorCode?: string;
}

const DEFAULT_EMAIL_TIMEOUT_MS = 8000;

const DEFINITIVE_REJECTION_NAMES = new Set([
  'validation_error',
  'missing_required_field',
  'invalid_from_address',
  'invalid_to_address',
  'invalid_access',
  'invalid_api_key',
  'restricted_api_key',
  'security_error',
  'not_found',
  'method_not_allowed',
]);

const AMBIGUOUS_ERROR_NAMES = new Set([
  'rate_limit_exceeded',
  'daily_quota_exceeded',
  'monthly_quota_exceeded',
  'concurrent_idempotent_requests',
  'invalid_idempotent_request',
  'application_error',
  'internal_server_error',
]);

function classifyResendError(error: {
  name?: string;
  message?: string;
  statusCode?: number | null;
}): 'definitive_rejected' | 'ambiguous' {
  const name = (error.name ?? '').trim();
  const statusCode = error.statusCode ?? null;

  if (AMBIGUOUS_ERROR_NAMES.has(name)) {
    return 'ambiguous';
  }
  if (statusCode === 409 || statusCode === 429 || (statusCode !== null && statusCode >= 500)) {
    return 'ambiguous';
  }
  if (DEFINITIVE_REJECTION_NAMES.has(name)) {
    return 'definitive_rejected';
  }
  if (statusCode === 400 || statusCode === 401 || statusCode === 403 || statusCode === 422) {
    return 'definitive_rejected';
  }
  return 'ambiguous';
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  promise.catch(() => undefined);
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          reject(new Error('EMAIL_PROVIDER_TIMEOUT'));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/**
 * Sends a single project enquiry notification strictly to the owner's configured inbox.
 * Distinguishes definitive rejections (lock can be safely released) from ambiguous failures/timeouts
 * (must retain submission identity + Idempotency-Key and keep submittedAtIso identical across retries).
 */
export async function sendEnquiryNotification(params: {
  config: ContactServerConfig;
  enquiry: ContactEnquiryData;
  requestId: string;
  submissionId?: string;
  submittedAtIso?: string;
  timeoutMs?: number;
  client?: ResendLikeClient;
}): Promise<EmailDeliveryResult> {
  const { config, enquiry, requestId, submissionId, timeoutMs = DEFAULT_EMAIL_TIMEOUT_MS } =
    params;

  const client: ResendLikeClient =
    params.client ?? new Resend(config.resendApiKey);

  const formatted = formatEnquiryEmail({
    enquiry,
    requestId: submissionId ? stripCrlf(submissionId) : requestId,
    submittedAtIso: params.submittedAtIso ?? new Date().toISOString(),
  });

  const cleanFrom = stripCrlf(config.fromEmail);
  const cleanTo = stripCrlf(config.toEmail);
  const cleanReplyTo = stripCrlf(enquiry.email);
  const idempotencyKey = submissionId
    ? `contact-enquiry/${stripCrlf(submissionId)}`
    : `contact-enquiry/${stripCrlf(requestId)}`;

  try {
    const response = await withTimeout(
      client.emails.send(
        {
          from: cleanFrom,
          to: [cleanTo],
          replyTo: cleanReplyTo,
          subject: formatted.subject,
          html: formatted.html,
          text: formatted.text,
        },
        { idempotencyKey },
      ),
      timeoutMs,
    );

    if (response.error) {
      return {
        ok: false,
        outcome: classifyResendError(response.error),
        errorCode: response.error.name || 'RESEND_API_ERROR',
      };
    }

    if (!response.data?.id) {
      return {
        ok: false,
        outcome: 'ambiguous',
        errorCode: 'RESEND_EMPTY_RESPONSE',
      };
    }

    return {
      ok: true,
      outcome: 'delivered',
      messageId: response.data.id,
    };
  } catch (error) {
    const code =
      error instanceof Error && error.message === 'EMAIL_PROVIDER_TIMEOUT'
        ? 'EMAIL_PROVIDER_TIMEOUT'
        : 'EMAIL_NETWORK_ERROR';
    return {
      ok: false,
      outcome: 'ambiguous',
      errorCode: code,
    };
  }
}
