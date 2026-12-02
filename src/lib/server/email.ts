// RONIT — Concept D · Server-only Resend email sender with idempotency, timeout, and zero auto-replies.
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

export interface EmailDeliveryResult {
  ok: boolean;
  messageId?: string;
  errorCode?: string;
}

const DEFAULT_EMAIL_TIMEOUT_MS = 8000;

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  // Attach no-op handler so late rejections after timeout cannot crash Node.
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
 * Never sends automatic confirmation emails to visitor addresses (prevents backscatter spam).
 */
export async function sendEnquiryNotification(params: {
  config: ContactServerConfig;
  enquiry: ContactEnquiryData;
  requestId: string;
  submissionId?: string;
  timeoutMs?: number;
  client?: ResendLikeClient;
}): Promise<EmailDeliveryResult> {
  const { config, enquiry, requestId, submissionId, timeoutMs = DEFAULT_EMAIL_TIMEOUT_MS } =
    params;

  const client: ResendLikeClient =
    params.client ?? new Resend(config.resendApiKey);

  const formatted = formatEnquiryEmail({
    enquiry,
    requestId,
    submittedAtIso: new Date().toISOString(),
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
        errorCode: response.error.name || 'RESEND_API_ERROR',
      };
    }

    if (!response.data?.id) {
      return {
        ok: false,
        errorCode: 'RESEND_EMPTY_RESPONSE',
      };
    }

    return {
      ok: true,
      messageId: response.data.id,
    };
  } catch (error) {
    const code =
      error instanceof Error && error.message === 'EMAIL_PROVIDER_TIMEOUT'
        ? 'EMAIL_PROVIDER_TIMEOUT'
        : 'EMAIL_NETWORK_ERROR';
    return {
      ok: false,
      errorCode: code,
    };
  }
}
