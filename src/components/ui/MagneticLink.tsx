'use client';
// An <a> with magnetic pointer-follow for elements carrying the approved .mag behavior.
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useMagnetic } from '@/lib/useMagnetic';

export function MagneticLink({
  className = '',
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & { children: ReactNode }) {
  const ref = useMagnetic<HTMLAnchorElement>();
  return (
    <a ref={ref} className={`${className} mag`.trim()} {...rest}>
      {children}
    </a>
  );
}
