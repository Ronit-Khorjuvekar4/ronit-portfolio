'use client';
// RONIT — Concept D · contact form (prototype: js/form.js). Client-side validation only — NOT connected.
//  name required · email /^[^\s@]+@[^\s@]+\.[^\s@]+$/ · description ≥ 10 characters · type and budget optional.
//  Errors sit under each field (aria-invalid + aria-describedby); focus moves to the first error.
//  Success: the dark panel at the top thanks the visitor by name. Production: replace onSubmit with a Server Action or
//  Route Handler + email service + server-side validation + spam protection, and keep the "Prototype" note until then.
import { useRef, useState, type FormEvent } from 'react';
import { useMagnetic } from '@/lib/useMagnetic';

type Field = 'name' | 'email' | 'desc';
const MESSAGES: Record<Field, string> = {
  name: 'Please add your name.',
  email: 'Please add an email address Ronit can reply to.',
  desc: 'A sentence or two about the project helps.',
};
const TYPES = ['Custom Website Development', 'E-commerce Development', 'Landing Page', 'Premium Portfolio Website',
  'Full-Stack Web Application', 'AI Integration & Automation', 'Not sure yet'];

export function ContactForm() {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [doneName, setDoneName] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const submit = useMagnetic<HTMLButtonElement>();

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = form.current!;
    const v = (n: string) => ((f.elements.namedItem(n) as HTMLInputElement | null)?.value ?? '').trim();
    const name = v('name'), email = v('email'), desc = v('desc');
    const errs: Partial<Record<Field, string>> = {};
    if (!name) errs.name = MESSAGES.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = MESSAGES.email;
    if (desc.length < 10) errs.desc = MESSAGES.desc;
    setErrors(errs);
    const first = (Object.keys(errs) as Field[])[0];
    if (first) { setDoneName(null); (f.elements.namedItem(first) as HTMLElement).focus(); return; }
    setDoneName(name);
  };

  const err = (n: Field) => (
    <span id={`f-${n}-e`} className="err" hidden={!errors[n]}>{errors[n] ?? ''}</span>
  );

  return (
    <form ref={form} className="form" noValidate aria-labelledby="form-h" onSubmit={onSubmit}>
      <h3 id="form-h" className="sr">Project enquiry</h3>
      <div className="form__done" role="status" hidden={doneName === null}>
        <strong>Thanks, {doneName} — that looks great.</strong>
        In the live site this goes straight to Ronit. This prototype isn&apos;t connected yet, so please email or WhatsApp for now.
      </div>
      <div className="fld">
        <label htmlFor="f-name" className="label"><span>Name</span><span>Required</span></label>
        <input id="f-name" name="name" type="text" autoComplete="name" aria-invalid={!!errors.name} aria-describedby="f-name-e" />
        {err('name')}
      </div>
      <div className="fld">
        <label htmlFor="f-email" className="label"><span>Email</span><span>Required</span></label>
        <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby="f-email-e" />
        {err('email')}
      </div>
      <div className="fld">
        <label htmlFor="f-type" className="label"><span>Project type</span></label>
        <div className="sel">
          <select id="f-type" name="type" defaultValue="">
            <option value="">Choose one</option>
            {TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <span aria-hidden="true">↓</span>
        </div>
      </div>
      <div className="fld">
        <label htmlFor="f-budget" className="label"><span>Approximate budget</span><span>Optional</span></label>
        <input id="f-budget" name="budget" type="text" placeholder="A rough range is fine" />
      </div>
      <div className="fld">
        <label htmlFor="f-desc" className="label"><span>Project description</span><span>Required</span></label>
        <textarea id="f-desc" name="desc" rows={4} placeholder="What are you building, and by when?" aria-invalid={!!errors.desc} aria-describedby="f-desc-e" />
        {err('desc')}
      </div>
      <button ref={submit} type="submit" className="btn btn--ink form__submit mag">Start a Project <span className="arr" aria-hidden="true">→</span></button>
      <p className="form__note"><b>Prototype</b><span>This form isn&apos;t connected yet — sending will be wired up during development.</span></p>
    </form>
  );
}
