'use client';
// An anchor or Next.js Link with magnetic pointer-follow for elements carrying the approved .mag behavior.
import Link from 'next/link';
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { useMagnetic } from '@/lib/useMagnetic';

export function MagneticLink({
  className = '',
  href,
  prefetch,
  children,
  ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & {
  children: ReactNode;
  prefetch?: boolean;
}) {
  const ref = useMagnetic<HTMLAnchorElement>();
  const cls = `${className} mag`.trim();

  if (href && href.startsWith('/') && !href.startsWith('//')) {
    return (
      <Link ref={ref} href={href} prefetch={prefetch} className={cls} {...rest}>
        {children}
      </Link>
    );
  }

  return (
    <a ref={ref} href={href} className={cls} {...rest}>
      {children}
    </a>
  );
}
