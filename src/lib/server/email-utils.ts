// RONIT — Concept D · Server-only email escaping, header sanitization, and Concept D HTML/text templates.
import 'server-only';
import type { ContactEnquiryData } from '@/lib/validation/contact';

const CRLF_OR_CTRL_RE = /[\r\n\u0000-\u001F\u007F]/g;

/** Strips CR/LF and control characters to block email header injection. */
export function stripCrlf(value: string): string {
  return value.replace(CRLF_OR_CTRL_RE, '').trim();
}

/** Extracts the raw address from `"Display Name <user@example.com>"` or `"user@example.com"`. */
export function extractHeaderAddress(headerValue: string): string {
  const cleaned = stripCrlf(headerValue);
  const bracketMatch = cleaned.match(/<([^<>]+)>$/);
  return (bracketMatch ? bracketMatch[1] : cleaned).trim();
}

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** Escapes HTML special characters in untrusted user text before email template insertion. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ENTITIES[char] ?? char);
}

export interface FormattedEnquiryEmail {
  subject: string;
  html: string;
  text: string;
}

/** Builds restricted Concept D HTML and plain-text enquiry email payloads with escaped fields. */
export function formatEnquiryEmail(params: {
  enquiry: ContactEnquiryData;
  requestId: string;
  submittedAtIso: string;
}): FormattedEnquiryEmail {
  const safeType = stripCrlf(params.enquiry.type) || 'General Enquiry';
  const safeName = stripCrlf(params.enquiry.name);
  const safeEmail = stripCrlf(params.enquiry.email);
  const safeBudget = stripCrlf(params.enquiry.budget) || 'Not specified';
  const normalizedDesc = params.enquiry.desc.replace(/\r\n?/g, '\n').trim();

  // Keep subject fixed and free of untrusted visitor input beyond known enum label.
  const subject = `New Portfolio Enquiry — ${safeType}`;

  const htmlDesc = escapeHtml(normalizedDesc).replace(/\n/g, '<br />');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#F3F3EC;color:#101110;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;border:1px solid #101110;background-color:#F3F3EC;">
    <tr>
      <td style="padding:24px 28px;background-color:#101110;color:#F3F3EC;">
        <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#D2FA75;margin-bottom:8px;">
          RONIT // PORTFOLIO ENQUIRY
        </div>
        <h1 style="margin:0;font-size:24px;line-height:1.25;font-weight:600;color:#F3F3EC;">
          ${escapeHtml(safeType)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:28px;">
        <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);width:160px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;text-transform:uppercase;color:#555750;vertical-align:top;">
              Sender Name
            </td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);font-size:16px;font-weight:600;color:#101110;">
              ${escapeHtml(safeName)}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);width:160px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;text-transform:uppercase;color:#555750;vertical-align:top;">
              Reply-To Email
            </td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);font-size:16px;color:#101110;">
              ${escapeHtml(safeEmail)}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);width:160px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;text-transform:uppercase;color:#555750;vertical-align:top;">
              Project Type
            </td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);font-size:16px;color:#101110;">
              ${escapeHtml(safeType)}
            </td>
          </tr>
          <tr>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);width:160px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;text-transform:uppercase;color:#555750;vertical-align:top;">
              Budget Note
            </td>
            <td style="padding:10px 0;border-bottom:1px solid rgba(16,17,16,0.16);font-size:16px;color:#101110;">
              ${escapeHtml(safeBudget)}
            </td>
          </tr>
        </table>

        <div style="margin-top:22px;">
          <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;text-transform:uppercase;color:#555750;margin-bottom:8px;">
            Project Description
          </div>
          <div style="padding:16px;background-color:#EAEAE1;border-left:3px solid #101110;font-size:15px;line-height:1.6;color:#101110;word-break:break-word;">
            ${htmlDesc}
          </div>
        </div>

        <div style="margin-top:24px;padding-top:14px;border-top:1px solid rgba(16,17,16,0.16);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.5;color:#555750;">
          Submitted (UTC): ${escapeHtml(params.submittedAtIso)}<br />
          Request ID: ${escapeHtml(params.requestId)}<br />
          Source: Portfolio Contact Form (/api/contact)
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    'RONIT // NEW PORTFOLIO ENQUIRY',
    '================================',
    `Subject: ${subject}`,
    `Sender Name: ${safeName}`,
    `Reply-To Email: ${safeEmail}`,
    `Project Type: ${safeType}`,
    `Budget Note: ${safeBudget}`,
    '',
    'Project Description:',
    '--------------------',
    normalizedDesc,
    '',
    'Metadata:',
    `Submitted (UTC): ${params.submittedAtIso}`,
    `Request ID: ${params.requestId}`,
    'Source: Portfolio Contact Form (/api/contact)',
  ].join('\n');

  return { subject, html, text };
}
