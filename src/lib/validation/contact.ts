// RONIT — Concept D · Shared Zod validation schema, bounds, and API contract types.
// Used by both the browser ContactForm and server POST /api/contact route handler.
import { z } from 'zod';

// Avoid dynamic Function('') JIT probes so strict CSP policies without 'unsafe-eval' stay clean.
z.config({ jitless: true });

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

const SINGLE_LINE_CONTROL_RE = /[\u0000-\u001F\u007F]/;
const MULTI_LINE_CONTROL_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;
const SUBMISSION_ID_RE = /^[A-Za-z0-9_-]*$/;

function hasNoSingleLineControlChars(value: string): boolean {
  return !SINGLE_LINE_CONTROL_RE.test(value);
}

function hasNoMultiLineControlChars(value: string): boolean {
  return !MULTI_LINE_CONTROL_RE.test(value);
}

const nameFieldSchema = z
  .string({ error: 'Please add your name.' })
  .trim()
  .min(CONTACT_LIMITS.nameMin, { error: 'Please add your name.' })
  .max(CONTACT_LIMITS.nameMax, {
    error: `Please keep your name under ${CONTACT_LIMITS.nameMax} characters.`,
  })
  .refine(hasNoSingleLineControlChars, {
    error: 'Please remove unsupported line breaks or control characters from your name.',
  });

const emailFieldSchema = z
  .string({ error: 'Please add an email address Ronit can reply to.' })
  .trim()
  .min(1, { error: 'Please add an email address Ronit can reply to.' })
  .max(CONTACT_LIMITS.emailMax, {
    error: `Please keep your email under ${CONTACT_LIMITS.emailMax} characters.`,
  })
  .refine(hasNoSingleLineControlChars, {
    error: 'Please check the email format — something looks off.',
  })
  .pipe(
    z.email({
      error: 'Please check the email format — something looks off.',
    }),
  );

const typeFieldSchema = z
  .string({ error: 'Please choose a valid project type.' })
  .trim()
  .refine(hasNoSingleLineControlChars, {
    error: 'Please choose a valid project type.',
  })
  .refine(
    (value): value is ProjectTypeOption | '' =>
      value === '' || (PROJECT_TYPES as readonly string[]).includes(value),
    { error: 'Please choose a valid project type.' },
  );

const budgetFieldSchema = z
  .string({ error: `Please keep the budget note under ${CONTACT_LIMITS.budgetMax} characters.` })
  .trim()
  .max(CONTACT_LIMITS.budgetMax, {
    error: `Please keep the budget note under ${CONTACT_LIMITS.budgetMax} characters.`,
  })
  .refine(hasNoSingleLineControlChars, {
    error: 'Please remove unsupported line breaks or control characters from the budget field.',
  });

const descFieldSchema = z
  .string({
    error: `Please share at least ${CONTACT_LIMITS.descMin} characters about your project.`,
  })
  .transform((value) => value.replace(/\r\n?/g, '\n').trim())
  .pipe(
    z
      .string()
      .refine(hasNoMultiLineControlChars, {
        error: 'Please remove unsupported control characters from your description.',
      })
      .min(CONTACT_LIMITS.descMin, {
        error: `Please share at least ${CONTACT_LIMITS.descMin} characters about your project.`,
      })
      .max(CONTACT_LIMITS.descMax, {
        error: `Please keep your project description under ${CONTACT_LIMITS.descMax} characters.`,
      }),
  );

const CONTACT_FIELD_SHAPE = {
  name: nameFieldSchema,
  email: emailFieldSchema,
  type: typeFieldSchema,
  budget: budgetFieldSchema,
  desc: descFieldSchema,
} as const;

/** Schema used by client form validation on the 5 visible enquiry fields. */
export const contactFieldsSchema = z.strictObject(CONTACT_FIELD_SHAPE);

/** Strict server request payload schema rejecting unexpected properties and malformed metadata. */
export const contactPayloadSchema = z.strictObject({
  name: nameFieldSchema,
  email: emailFieldSchema,
  type: typeFieldSchema.optional().default(''),
  budget: budgetFieldSchema.optional().default(''),
  desc: descFieldSchema,
  turnstileToken: z
    .string({ error: 'Invalid verification token.' })
    .trim()
    .max(CONTACT_LIMITS.turnstileTokenMax, { error: 'Invalid verification token.' })
    .refine(hasNoSingleLineControlChars, { error: 'Invalid verification token.' })
    .optional()
    .default(''),
  website: z
    .string({ error: 'Invalid submission payload.' })
    .max(CONTACT_LIMITS.honeypotMax, { error: 'Invalid submission payload.' })
    .optional()
    .default(''),
  submissionId: z
    .string({ error: 'Invalid submission identifier.' })
    .trim()
    .max(CONTACT_LIMITS.submissionIdMax, { error: 'Invalid submission identifier.' })
    .refine((value) => SUBMISSION_ID_RE.test(value), {
      error: 'Invalid submission identifier.',
    })
    .optional()
    .default(''),
});

export type ValidatedContactPayload = z.infer<typeof contactPayloadSchema>;

export interface ContactEnquiryData {
  name: string;
  email: string;
  type: ProjectTypeOption | '';
  budget: string;
  desc: string;
}

const FORM_FIELD_SET = new Set<string>(['name', 'email', 'type', 'budget', 'desc']);

/** Extracts the first readable Zod message per visible form field. */
export function extractFieldErrors(error: z.ZodError): ContactFormErrors {
  const fieldErrors: ContactFormErrors = {};

  for (const issue of error.issues) {
    const key = issue.path[0];
    if (typeof key === 'string' && FORM_FIELD_SET.has(key)) {
      const fieldKey = key as ContactFormField;
      if (!fieldErrors[fieldKey]) {
        fieldErrors[fieldKey] = issue.message;
      }
    }
  }

  return fieldErrors;
}

/** Validates visible contact form fields synchronously for client feedback. */
export function validateContactForm(values: ContactFormValues): ContactFormErrors {
  const result = contactFieldsSchema.safeParse(values);
  if (result.success) {
    return {};
  }
  return extractFieldErrors(result.error);
}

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
