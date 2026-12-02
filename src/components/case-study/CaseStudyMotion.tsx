'use client';
// RONIT — Concept D · Zero-GSAP scroll entrance controller for Case Study figures and lists.
// Uses native IntersectionObserver (no synchronous layout reads or GSAP bundle) while keeping opacity: 1 at all times.
import { useEffect } from 'react';
import { useMotion } from '@/lib/motion';

export function CaseStudyMotion() {
  const { paused, reduced } = useMotion();
  const motionDisabled = paused || reduced;

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-cs-reveal]'));
    if (targets.length === 0) return;

    if (motionDisabled || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.removeAttribute('data-cs-state'));
      return;
    }

    const seen = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        const thresholdY = window.innerHeight * 0.92;
        for (const entry of entries) {
          const el = entry.target as HTMLElement;
          if (!seen.has(el)) {
            seen.add(el);
            if (!entry.isIntersecting && entry.boundingClientRect.top > thresholdY) {
              el.setAttribute('data-cs-state', 'waiting');
            } else {
              el.setAttribute('data-cs-state', 'shown');
              io.unobserve(el);
            }
            continue;
          }

          if (entry.isIntersecting || entry.boundingClientRect.top <= thresholdY) {
            el.setAttribute('data-cs-state', 'shown');
            io.unobserve(el);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.01 },
    );

    targets.forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      targets.forEach((el) => el.removeAttribute('data-cs-state'));
    };
  }, [motionDisabled]);

  return null;
}
