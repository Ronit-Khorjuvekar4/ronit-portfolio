'use client';
// RONIT — Concept D · Validated prototype enquiry form (#contact).
// Performs strict client-side validation with accessible field errors and focus management.
// Preserves user-entered values on both errors and validation confirmation; never dispatches network requests or persists data.
import { useRef, useState, type FormEvent } from 'react';
import { FormField } from '@/components/contact/FormField';
import {
  CONTACT_LIMITS,
  PROJECT_TYPES,
  contactContent,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormField,
  type ContactFormValues,
} from '@/content/contact';
import { useMagnetic } from '@/lib/useMagnetic';

const INITIAL_VALUES: ContactFormValues = {
  name: '',
  email: '',
  type: '',
  budget: '',
  desc: '',
};

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [validatedName, setValidatedName] = useState<string | null>(null);

  const submitRef = useMagnetic<HTMLButtonElement>();
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const typeRef = useRef<HTMLSelectElement>(null);
  const budgetRef = useRef<HTMLInputElement>(null);
  const descRef = useRef<HTMLTextAreaElement>(null);

  const updateField = (field: ContactFormField, value: string) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);
    if (validatedName !== null) {
      setValidatedName(null);
    }
    if (errors[field]) {
      const nextValidation = validateContactForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: nextValidation[field],
      }));
    }
  };

  const focusFirstInvalid = (nextErrors: ContactFormErrors) => {
    if (nextErrors.name) nameRef.current?.focus();
    else if (nextErrors.email) emailRef.current?.focus();
    else if (nextErrors.type) typeRef.current?.focus();
    else if (nextErrors.budget) budgetRef.current?.focus();
    else if (nextErrors.desc) descRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateContactForm(values);

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setValidatedName(null);
      focusFirstInvalid(nextErrors);
      return;
    }

    setErrors({});
    setValidatedName(values.name.trim());
  };

  return (
    <form
      className="form"
      method="post"
      noValidate
      aria-labelledby="form-h"
      onSubmit={handleSubmit}
    >
      <h3 id="form-h" className="sr">
        {contactContent.form.heading}
      </h3>

      <noscript>
        <style>{'.contact .form__submit,.contact .form__note{display:none;}'}</style>
        <div className="form__done" role="note">
          <strong>JavaScript required for form validation</strong>
          Please contact Ronit directly via{' '}
          <a href={contactContent.directLinks.emailHref}>{contactContent.directLinks.email}</a> or{' '}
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

      <div className="form__done" role="status" aria-live="polite" hidden={!validatedName}>
        {validatedName ? (
          <>
            <strong>Thanks, {validatedName}.</strong>
            {contactContent.form.validatedMessage} Please reach out directly by{' '}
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

      <button ref={submitRef} type="submit" className="btn btn--ink form__submit mag">
        {contactContent.form.submitLabel}{' '}
        <span className="arr" aria-hidden="true">
          →
        </span>
      </button>

      <p className="form__note">
        <b>{contactContent.form.prototypeBadge}</b>
        <span>{contactContent.form.prototypeNote}</span>
      </p>
    </form>
  );
}
