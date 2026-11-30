'use client';
// next/dynamic with ssr: false must live in a client component (App Router rule).
import dynamic from 'next/dynamic';

export const HeroSculptureLazy = dynamic(
  () => import('./HeroSculpture').then((m) => m.HeroSculpture),
  {
    ssr: false,
    loading: () => <canvas className="hero__sculpt" aria-hidden="true" />,
  },
);
