// RONIT — Concept D · Shared Zod validation schema, bounds, and API contract types.
// Used by both the browser ContactForm and server POST /api/contact route handler.
import { z } from 'zod';
import {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactApiError,
  type ContactApiResponse,
  type ContactApiSuccess,
  type ContactErrorCode,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
  type ContactMessageData,
  type ContactTopicOption,
} from '@/lib/validation/contact-constants';

// Avoid dynamic Function('') JIT probes so strict CSP policies without 'unsafe-eval' stay clean.
z.config({ jitless: true });

export {
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactApiError,
  type ContactApiResponse,
  type ContactApiSuccess,
  type ContactErrorCode,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
  type ContactMessageData,
  type ContactTopicOption,
};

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

const topicFieldSchema = z
  .string({ error: 'Please choose a valid topic.' })
  .trim()
  .refine(hasNoSingleLineControlChars, {
    error: 'Please choose a valid topic.',
  })
  .refine(
    (value): value is ContactTopicOption | '' =>
      value === '' || (CONTACT_TOPICS as readonly string[]).includes(value),
    { error: 'Please choose a valid topic.' },
  );

const messageFieldSchema = z
  .string({
    error: `Please share a brief message (at least ${CONTACT_LIMITS.messageMin} characters).`,
  })
  .transform((value) => value.replace(/\r\n?/g, '\n').trim())
  .pipe(
    z
      .string()
      .refine(hasNoMultiLineControlChars, {
        error: 'Please remove unsupported control characters from your message.',
      })
      .min(CONTACT_LIMITS.messageMin, {
        error: `Please share a brief message (at least ${CONTACT_LIMITS.messageMin} characters).`,
      })
      .max(CONTACT_LIMITS.messageMax, {
        error: `Please keep your message under ${CONTACT_LIMITS.messageMax} characters.`,
      }),
  );

const CONTACT_FIELD_SHAPE = {
  name: nameFieldSchema,
  email: emailFieldSchema,
  topic: topicFieldSchema,
  message: messageFieldSchema,
} as const;

/** Schema used by client form validation on the 4 visible contact fields. */
export const contactFieldsSchema = z.strictObject(CONTACT_FIELD_SHAPE);

/** Strict server request payload schema rejecting unexpected properties and malformed metadata. */
export const contactPayloadSchema = z.strictObject({
  name: nameFieldSchema,
  email: emailFieldSchema,
  topic: topicFieldSchema.optional().default(''),
  message: messageFieldSchema,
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

const FORM_FIELD_SET = new Set<string>(['name', 'email', 'topic', 'message']);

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
