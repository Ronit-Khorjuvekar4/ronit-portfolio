// RONIT — Concept D · Request security guards (Content-Type, body ceiling, Origin check, safe non-PII logging).
import 'server-only';
import { normalizeOrigin, type ContactServerConfig } from '@/lib/server/env';

/** Checks Content-Type strictly for application/json. */
export function hasJsonContentType(headers: Headers): boolean {
  const contentType = headers.get('content-type');
  if (!contentType) return false;
  const mediaType = contentType.split(';')[0]?.trim().toLowerCase();
  return mediaType === 'application/json';
}

/** Verifies browser Fetch metadata and Origin allowlist to block cross-site submissions. */
export function isAllowedRequestOrigin(
  headers: Headers,
  config: ContactServerConfig,
): boolean {
  const fetchSite = headers.get('sec-fetch-site')?.trim().toLowerCase();
  if (fetchSite === 'cross-site') {
    return false;
  }

  const rawOrigin = headers.get('origin');
  if (!rawOrigin) {
    return false;
  }

  const normalizedOrigin = normalizeOrigin(rawOrigin);
  if (!normalizedOrigin) {
    return false;
  }

  return config.allowedOrigins.includes(normalizedOrigin);
}

/** Reads request body text up to maxBytes cleanly even without Content-Length. */
export async function readBoundedBodyText(
  request: Request,
  maxBytes: number,
): Promise<{ ok: true; text: string } | { ok: false; reason: 'TOO_LARGE' | 'READ_FAILED' }> {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number.parseInt(contentLengthHeader, 10);
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      return { ok: false, reason: 'TOO_LARGE' };
    }
  }

  if (!request.body) {
    return { ok: true, text: '' };
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => undefined);
          return { ok: false, reason: 'TOO_LARGE' };
        }
        chunks.push(value);
      }
    }

    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }

    return { ok: true, text: new TextDecoder('utf-8', { fatal: false }).decode(merged) };
  } catch {
    return { ok: false, reason: 'READ_FAILED' };
  }
}

export interface SafeContactLogDetails {
  requestId: string;
  status: number;
  code?: string;
  mode?: string;
  ipHashPrefix?: string;
  projectType?: string;
  detail?: string;
}

/** Emits structured operational metadata only — never logs visitor PII or server secrets. */
export function logContactEvent(
  level: 'info' | 'warn' | 'error',
  event: string,
  details: SafeContactLogDetails,
): void {
  const payload = JSON.stringify({
    scope: 'api.contact',
    level,
    event,
    timestamp: new Date().toISOString(),
    ...details,
  });

  if (level === 'error') {
    console.error(payload);
  } else if (level === 'warn') {
    console.warn(payload);
  } else {
    console.info(payload);
  }
}
