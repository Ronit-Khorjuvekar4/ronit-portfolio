// RONIT — Concept D · Zero-dependency contact form constants, bounds, and TypeScript contract types.
// Kept separate from `./contact.ts` (Zod schema) so SSR & initial client hydration avoid bundling Zod upfront.

export const CONTACT_TOPICS = [
  'General Conversation',
  'Career Opportunities',
  'Technical Discussion',
  'Feedback on My Work',
  'Open-Source Collaboration',
  'Other',
] as const;

export type ContactTopicOption = (typeof CONTACT_TOPICS)[number];

export interface ContactFormValues {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export type ContactFormField = keyof ContactFormValues;
export type ContactFormErrors = Partial<Record<ContactFormField, string>>;

export interface ContactMessageData {
  name: string;
  email: string;
  topic: ContactTopicOption | '';
  message: string;
}

export const CONTACT_LIMITS = {
  nameMin: 1,
  nameMax: 100,
  emailMax: 254,
  messageMin: 10,
  messageMax: 2000,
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
