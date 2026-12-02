'use client';
// Wait until initial document resources and hydration settle cleanly before mounting the Canvas 2D hero sculpture.
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';

const HeroSculpture = dynamic(
  () => import('./HeroSculpture').then((m) => m.HeroSculpture),
  {
    ssr: false,
    loading: () => <canvas className="hero__sculpt" aria-hidden="true" />,
  },
);

export function HeroSculptureLazy() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let scheduled = false;
    let rafId = 0;
    let idleId = 0;
    let timerId = 0;

    const scheduleMount = () => {
      if (cancelled || scheduled) return;
      scheduled = true;
      window.clearTimeout(timerId);
      rafId = window.requestAnimationFrame(() => {
        if (cancelled) return;
        if (typeof window.requestIdleCallback === 'function') {
          // Let fast devices mount at first idle frame (~100ms) without force-interrupting slow mobile hydration.
          idleId = window.requestIdleCallback(() => {
            if (!cancelled) setReady(true);
          }, { timeout: 1400 });
        } else {
          timerId = window.setTimeout(() => {
            if (!cancelled) setReady(true);
          }, 80);
        }
      });
    };

    if (document.readyState === 'complete') {
      scheduleMount();
    } else {
      window.addEventListener('load', scheduleMount, { once: true });
      timerId = window.setTimeout(scheduleMount, 900);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', scheduleMount);
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  if (!ready) {
    return <canvas className="hero__sculpt" aria-hidden="true" />;
  }

  return <HeroSculpture />;
}
