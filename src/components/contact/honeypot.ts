// RONIT — Concept D · Browser-autofill-safe honeypot helper for ContactForm.

export interface HoneypotElementLike {
  value?: string;
  matches?: (selector: string) => boolean;
}

/**
 * Checks whether a browser's native autofill engine populated an input element.
 * Native `:autofill` / `:-webkit-autofill` pseudo-classes cannot be triggered by form-spam bots.
 */
export function isBrowserAutofilled(input: HoneypotElementLike | null | undefined): boolean {
  if (!input || typeof input.matches !== 'function') {
    return false;
  }
  for (const selector of [':autofill', ':-webkit-autofill']) {
    try {
      if (input.matches(selector)) {
        return true;
      }
    } catch {
      // Unsupported pseudo-class selector in current engine; continue safely.
    }
  }
  return false;
}

/**
 * Resolves the honeypot value for POST /api/contact submission (`website` JSON field).
 * Returns `''` when native browser autofill populated the hidden control, while still
 * surfacing programmatic DOM injections (`input.value`) and controlled React state to Step 10.
 */
export function resolveSafeHoneypotValue(
  input: HoneypotElementLike | null | undefined,
  stateValue: string,
): string {
  if (isBrowserAutofilled(input)) {
    return '';
  }
  const domValue = typeof input?.value === 'string' ? input.value : '';
  return domValue || stateValue;
}
