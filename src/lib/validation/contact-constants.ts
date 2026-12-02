// RONIT — Concept D · Zero-dependency contact form constants, bounds, and TypeScript contract types.
// Kept separate from `./contact.ts` (Zod schema) so SSR & initial client hydration avoid bundling Zod upfront.

export const PROJECT_TYPES = [
  'Custom Website Development',
  'E-commerce Development',
  'Landing Page',
  'Premium Portfolio Website',
  'Full-Stack Web Application',
  'AI Integration & Automation',
  'Not sure yet',
] as const;

export type ProjectTypeOption = (typeof PROJECT_TYPES)[number];

export interface ContactFormValues {
  name: string;
  email: string;
  type: string;
  budget: string;
  desc: string;
}

export type ContactFormField = keyof ContactFormValues;
export type ContactFormErrors = Partial<Record<ContactFormField, string>>;

export interface ContactEnquiryData {
  name: string;
  email: string;
  type: ProjectTypeOption | '';
  budget: string;
  desc: string;
}

export const CONTACT_LIMITS = {
  nameMin: 1,
  nameMax: 100,
  emailMax: 254,
  budgetMax: 80,
  descMin: 10,
  descMax: 2000,
  turnstileTokenMax: 2048,
  honeypotMax: 120,
  submissionIdMax: 64,
  maxBodyBytes: 16 * 1024,
} as const;

export type ContactErrorCode =
  | 'VALIDATION_ERROR'
  | 'TURNSTILE_REQUIRED'
  | 'TURNSTILE_FAILED'
  | 'RATE_LIMITED'
  | 'ORIGIN_FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'DUPLICATE_SUBMISSION'
  | 'UNAVAILABLE'
  | 'DELIVERY_FAILED';

export interface ContactApiSuccess {
  ok: true;
  requestId: string;
  message: string;
  mode?: 'live' | 'mock';
}

export interface ContactApiError {
  ok: false;
  code: ContactErrorCode;
  message: string;
  requestId?: string;
  fieldErrors?: ContactFormErrors;
  retryAfterSeconds?: number;
}

export type ContactApiResponse = ContactApiSuccess | ContactApiError;
