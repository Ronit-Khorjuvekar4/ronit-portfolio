'use client';
// RONIT — Concept D · Production project enquiry form (#contact).
// Keeps SSR HTML + accessibility intact while deferring Zod validation & Cloudflare Turnstile chunks until form interaction.
import dynamic from 'next/dynamic';
import { useCallback, useRef, useState, type FormEvent } from 'react';
import { FormField } from '@/components/contact/FormField';
import {
  isBrowserAutofilled,
  resolveSafeHoneypotValue,
} from '@/components/contact/honeypot';
import type { TurnstileWidgetHandle } from '@/components/contact/TurnstileWidget';
import {
  CONTACT_LIMITS,
  PROJECT_TYPES,
  contactContent,
  type ContactApiResponse,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
} from '@/content/contact';
import { useMagnetic } from '@/lib/useMagnetic';

const TurnstileWidget = dynamic(
  () => import('@/components/contact/TurnstileWidget').then((m) => m.TurnstileWidget),
  {
    ssr: false,
    loading: () => (
      <div className="form__turnstile" role="group" aria-label="Human verification check">
        <div className="form__turnstile-slot" />
      </div>
    ),
  },
);

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  type: '',
  budget: '',
  desc: '',
};

const PUBLIC_TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? '';

type FormStatusKind = 'success' | 'error' | 'unavailable' | 'rate-limited';

interface FormStatusBanner {
  kind: FormStatusKind;
  title: string;
  message: string;
}

type ValidateContactFn = (values: ContactFormValues) => ContactFormErrors;

let validatePromise: Promise<ValidateContactFn> | null = null;
let cachedValidateFn: ValidateContactFn | null = null;

function loadValidator(): Promise<ValidateContactFn> {
  if (cachedValidateFn) return Promise.resolve(cachedValidateFn);
  if (!validatePromise) {
    validatePromise = import('@/lib/validation/contact')
      .then((m) => {
        cachedValidateFn = m.validateContactForm;
        return m.validateContactForm;
      })
      .catch((err) => {
        validatePromise = null;
        throw err;
      });
  }
  return validatePromise;
}

function createSubmissionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `sub_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `sub_${Date.now().toString(36)}`;
}

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [honeypot, setHoneypot] = useState('');
  const [turnstileActivated, setTurnstileActivated] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<FormStatusBanner | null>(null);

  const submittingLockRef = useRef(false);
  const submissionIdRef = useRef<string>('');
  const turnstileRef = useRef<TurnstileWidgetHandle>(null);

  const submitRef = useMagnetic<HTMLButtonElement>();
  const honeypotRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
  const budgetRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  const hasTurnstileSiteKey = PUBLIC_TURNSTILE_SITE_KEY.length > 0;

  const warmEnhancements = useCallback(() => {
    void loadValidator();
    if (!turnstileActivated) setTurnstileActivated(true);
  }, [turnstileActivated]);

  const focusFirstInvalid = (nextErrors: ContactFormErrors) => {
    if (nextErrors.name) nameRef.current?.focus();
    else if (nextErrors.email) emailRef.current?.focus();
    else if (nextErrors.type) typeRef.current?.focus();
    else if (nextErrors.budget) budgetRef.current?.focus();
    else if (nextErrors.desc) descRef.current?.focus();
  };

  const updateField = (field: ContactFormField, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    submissionIdRef.current = '';

    if (statusBanner) {
      setStatusBanner(null);
    }

    if (errors[field]) {
      if (cachedValidateFn) {
        const nextValidation = cachedValidateFn(nextValues);
        setErrors((prev) => ({
          ...prev,
          [field]: nextValidation[field],
        }));
      } else {
        void loadValidator().then((validateFn) => {
          const nextValidation = validateFn(nextValues);
          setErrors((prev) => ({
            ...prev,
            [field]: nextValidation[field],
          }));
        });
      }
    }
  };

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
    if (token) {
      setStatusBanner((prev) => (prev?.kind === 'error' ? null : prev));
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (submittingLockRef.current || isSubmitting) {
      return;
    }

    let validateFn: ValidateContactFn;
    try {
      validateFn = cachedValidateFn ?? (await loadValidator());
    } catch {
      setStatusBanner({
        kind: 'error',
        title: contactContent.form.errorTitle,
        message: contactContent.form.networkErrorMessage,
      });
      return;
    }
    if (submittingLockRef.current || isSubmitting) {
      return;
    }
    const nextErrors = validateFn(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatusBanner(null);
      focusFirstInvalid(nextErrors);
      return;
    }

    if (hasTurnstileSiteKey && !turnstileToken) {
      setTurnstileActivated(true);
      setErrors({});
      setStatusBanner({
        kind: 'error',
        title: contactContent.form.errorTitle,
        message: contactContent.form.turnstileRequiredMessage,
      });
      return;
    }

    submittingLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});
    setStatusBanner(null);

    if (!submissionIdRef.current) {
      submissionIdRef.current = createSubmissionId();
    }

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: values.name,
          email: values.email,
          type: values.type,
          budget: values.budget,
          desc: values.desc,
          turnstileToken,
          website: resolveSafeHoneypotValue(honeypotRef.current, honeypot),
          submissionId: submissionIdRef.current,
        }),
      });

      const body = (await response.json().catch(() => null)) as ContactApiResponse | null;

      if (response.ok && body?.ok) {
        const senderName = values.name.trim();
        setValues(INITIAL_VALUES);
        setErrors({});
        setHoneypot('');
        if (honeypotRef.current) honeypotRef.current.value = '';
        setTurnstileToken('');
        submissionIdRef.current = '';
        turnstileRef.current?.reset();

        setStatusBanner({
          kind: 'success',
          title: `Thanks, ${senderName}.`,
          message: `Ronit ${contactContent.form.successSuffix}`,
        });
        return;
      }

      const errorBody = body && !body.ok ? body : null;

      turnstileRef.current?.reset();
      setTurnstileToken('');

      if (response.status === 429 || errorBody?.code === 'RATE_LIMITED') {
        const waitHint = errorBody?.retryAfterSeconds
          ? ` Please wait about ${errorBody.retryAfterSeconds} seconds before sending another enquiry.`
          : '';
        setStatusBanner({
          kind: 'rate-limited',
          title: contactContent.form.rateLimitedTitle,
          message:
            errorBody?.message ||
            `Too many attempts from this network.${waitHint}`,
        });
        return;
      }

      if (
        response.status === 503 ||
        errorBody?.code === 'UNAVAILABLE' ||
        errorBody?.code === 'DELIVERY_FAILED'
      ) {
        // Preserve original submissionId across ambiguous DELIVERY_FAILED retries so Resend Idempotency-Key deduplicates safely.
        if (errorBody?.code === 'UNAVAILABLE') {
          submissionIdRef.current = '';
        }
        setStatusBanner({
          kind: 'unavailable',
          title: contactContent.form.unavailableTitle,
          message:
            errorBody?.message ||
            'Form delivery is currently offline. Please email or message Ronit directly.',
        });
        return;
      }

      if (errorBody?.fieldErrors && Object.keys(errorBody.fieldErrors).length > 0) {
        setErrors(errorBody.fieldErrors);
        focusFirstInvalid(errorBody.fieldErrors);
      }

      if (errorBody?.code === 'DUPLICATE_SUBMISSION') {
        submissionIdRef.current = '';
      }

      setStatusBanner({
        kind: 'error',
        title: contactContent.form.errorTitle,
        message:
          errorBody?.message ||
          'Something prevented your enquiry from going through. Please review your details or contact Ronit directly.',
      });
    } catch {
      turnstileRef.current?.reset();
      setTurnstileToken('');
      setStatusBanner({
        kind: 'error',
        title: contactContent.form.errorTitle,
        message: contactContent.form.networkErrorMessage,
      });
    } finally {
      submittingLockRef.current = false;
      setIsSubmitting(false);
    }
  };

  const bannerClassName = statusBanner
    ? `form__done form__done--${statusBanner.kind}`
    : 'form__done';

  return (
    <form
      className="form"
      method="post"
      noValidate
      aria-labelledby="form-h"
      aria-busy={isSubmitting}
      onFocusCapture={warmEnhancements}
      onPointerDownCapture={warmEnhancements}
      onSubmit={handleSubmit}
    >
      <h3 id="form-h" className="sr">
        {contactContent.form.heading}
      </h3>

      <noscript>
        <style>
          {
            '.contact .form__submit,.contact .form__note,.contact .form__turnstile{display:none;}'
          }
        </style>
        <div className="form__done" role="note">
          <strong>JavaScript required for form validation</strong>
          Please contact Ronit directly via{' '}
          <a href={contactContent.directLinks.emailHref}>
            {contactContent.directLinks.email}
          </a>{' '}
          or{' '}
          <a
            href={contactContent.directLinks.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp ({contactContent.directLinks.whatsappLabel})
          </a>
          .
        </div>
      </noscript>

      <div
        className={bannerClassName}
        role={statusBanner?.kind === 'error' ? 'alert' : 'status'}
        aria-live="polite"
        hidden={!statusBanner}
      >
        {statusBanner ? (
          <>
            <strong>{statusBanner.title}</strong>
            {statusBanner.message} You can also reach out directly via{' '}
            <a href={contactContent.directLinks.emailHref}>Email</a> or{' '}
            <a
              href={contactContent.directLinks.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp
            </a>
            .
          </>
        ) : null}
      </div>

      <div className="fld--hp" aria-hidden="true" inert={true}>
        <label htmlFor="f-hp-guard">Do not fill this control field</label>
        <input
          ref={honeypotRef}
          id="f-hp-guard"
          name="hp_guard"
          type="text"
          tabIndex={-1}
          autoComplete="one-time-code"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          data-lpignore="true"
          data-1p-ignore="true"
          data-bwignore="true"
          data-form-type="other"
          value={honeypot}
          onChange={(e) => {
            if (isBrowserAutofilled(e.currentTarget)) {
              if (honeypot) setHoneypot('');
              return;
            }
            setHoneypot(e.target.value);
          }}
        />
      </div>

      <FormField id="f-name" label="Name" hint="Required" error={errors.name} errorId="f-name-e">
        <input
          ref={nameRef}
          id="f-name"
          name="name"
          type="text"
          autoComplete="name"
          maxLength={CONTACT_LIMITS.nameMax}
          value={values.name}
          onChange={(e) => updateField('name', e.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? 'f-name-e' : undefined}
        />
      </FormField>

      <FormField
        id="f-email"
        label="Email"
        hint="Required"
        error={errors.email}
        errorId="f-email-e"
      >
        <input
          ref={emailRef}
          id="f-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          maxLength={CONTACT_LIMITS.emailMax}
          value={values.email}
          onChange={(e) => updateField('email', e.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'f-email-e' : undefined}
        />
      </FormField>

      <FormField id="f-type" label="Project type" error={errors.type} errorId="f-type-e">
        <div className="sel">
          <select
            ref={typeRef}
            id="f-type"
            name="type"
            value={values.type}
            onChange={(e) => updateField('type', e.target.value)}
            aria-invalid={Boolean(errors.type)}
            aria-describedby={errors.type ? 'f-type-e' : undefined}
          >
            <option value="">Choose one</option>
            {PROJECT_TYPES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <span aria-hidden="true">↓</span>
        </div>
      </FormField>

      <FormField
        id="f-budget"
        label="Approximate budget"
        hint="Optional"
        error={errors.budget}
        errorId="f-budget-e"
      >
        <input
          ref={budgetRef}
          id="f-budget"
          name="budget"
          type="text"
          placeholder="A rough range is fine"
          maxLength={CONTACT_LIMITS.budgetMax}
          value={values.budget}
          onChange={(e) => updateField('budget', e.target.value)}
          aria-invalid={Boolean(errors.budget)}
          aria-describedby={errors.budget ? 'f-budget-e' : undefined}
        />
      </FormField>

      <FormField
        id="f-desc"
        label="Project description"
        hint="Required"
        error={errors.desc}
        errorId="f-desc-e"
      >
        <textarea
          ref={descRef}
          id="f-desc"
          name="desc"
          rows={4}
          placeholder="What are you building, and by when?"
          maxLength={CONTACT_LIMITS.descMax}
          value={values.desc}
          onChange={(e) => updateField('desc', e.target.value)}
          aria-invalid={Boolean(errors.desc)}
          aria-describedby={errors.desc ? 'f-desc-e' : undefined}
        />
      </FormField>

      {hasTurnstileSiteKey ? (
        turnstileActivated ? (
          <TurnstileWidget
            ref={turnstileRef}
            siteKey={PUBLIC_TURNSTILE_SITE_KEY}
            action="contact_enquiry"
            activated
            onActivate={() => setTurnstileActivated(true)}
            onTokenChange={handleTurnstileToken}
          />
        ) : (
          <div className="form__turnstile" role="group" aria-label="Human verification check">
            <div className="form__turnstile-slot">
              <button
                type="button"
                className="form__turnstile-prompt"
                onClick={warmEnhancements}
              >
                Click or focus any field to load human verification
              </button>
            </div>
          </div>
        )
      ) : null}

      <button
        ref={submitRef}
        type="submit"
        className="btn btn--ink form__submit mag"
        disabled={isSubmitting}
      >
        <span>
          {isSubmitting ? contactContent.form.submittingLabel : contactContent.form.submitLabel}
        </span>
        <span className="arr" aria-hidden="true">
          {isSubmitting ? '...' : '→'}
        </span>
      </button>

      <p className="form__note">
        <b>{contactContent.form.privacyBadge}</b>
        <span>
          {hasTurnstileSiteKey
            ? contactContent.form.turnstileNote
            : contactContent.form.privacyNote}
        </span>
      </p>
    </form>
  );
}
