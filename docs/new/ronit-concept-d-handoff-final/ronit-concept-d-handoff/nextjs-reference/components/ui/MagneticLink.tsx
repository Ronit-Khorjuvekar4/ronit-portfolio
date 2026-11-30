'use client';
// An <a> with the magnetic pointer-follow. Use for every element that has class "mag" in prototype/index.html:
// nav "Let's Talk", hero CTAs, the Selected Work CTA (the form submit button uses useMagnetic directly).
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useMagnetic } from '@/lib/useMagnetic';

export function MagneticLink({ className = '', children, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode }) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return <a ref={ref} className={`${className} mag`.trim()} {...rest}>{children}</a>;
}
