// RONIT — Concept D · Accessible form field wrapper for ContactForm (.fld, label pair, error span).
import type { ReactNode } from 'react';

interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  errorId: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  hint,
  error,
  errorId,
  children,
}: FormFieldProps) {
  return (
    <div className="fld">
      <label htmlFor={id} className="label">
        <span>{label}</span>
        {hint ? <span>{hint}</span> : null}
      </label>
      {children}
      <span id={errorId} className="err" hidden={!error}>
        {error ?? ''}
      </span>
    </div>
  );
}
