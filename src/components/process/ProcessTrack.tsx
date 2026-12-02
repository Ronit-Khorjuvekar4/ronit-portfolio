'use client';
// RONIT — Concept D · Process progress track (GSAP ScrollTrigger loaded on viewport proximity).
// Desktop (>=1100px): horizontal scaleX fill. Mobile (<=699px): vertical scaleY fill.
// Respects MotionProvider (reduced motion or global pause falls back to a static full line).
import { useEffect, useRef } from 'react';
import type { ProcessStage } from '@/content/process';
import { useMotion } from '@/lib/motion';

interface ProcessTrackProps {
  stages: readonly ProcessStage[];
}

export function ProcessTrack({ stages }: ProcessTrackProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const { paused, reduced } = useMotion();
  const motionDisabled = paused || reduced;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.setAttribute('data-gsap-track', 'true');
    return () => {
      container.removeAttribute('data-gsap-track');
    };
  }, []);

  useEffect(() => {
    if (motionDisabled) return;
    const container = containerRef.current;
    const fill = fillRef.current;
    if (!container || !fill) return;

    let cancelled = false;
    let started = false;
    let detach: (() => void) | undefined;

    const loadMotion = () => {
      if (started || cancelled) return;
      started = true;
      io?.disconnect();
      window.removeEventListener('hashchange', loadMotion);

      void import('./attachProcessTrackMotion').then(({ attachProcessTrackMotion }) =>
        attachProcessTrackMotion(container, fill).then((cleanup) => {
          if (cancelled) {
            cleanup();
          } else {
            detach = cleanup;
          }
        }),
      );
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) loadMotion();
            },
            { rootMargin: '900px 0px' },
          )
        : null;

    const hash = window.location.hash.toLowerCase();
    if (hash === '#process' || hash === '#contact' || window.scrollY > 2200) {
      loadMotion();
    } else {
      io?.observe(container);
      window.addEventListener('hashchange', loadMotion, { once: true });
    }

    return () => {
      cancelled = true;
      io?.disconnect();
      window.removeEventListener('hashchange', loadMotion);
      detach?.();
    };
  }, [motionDisabled]);

  return (
    <div ref={containerRef} className="steps" role="list">
      <div className="steps__track" aria-hidden="true">
        <span ref={fillRef} className="steps__fill" />
      </div>
      {stages.map((stage) => (
        <div key={stage.number} className="step" role="listitem">
          <span className="step__node" aria-hidden="true" />
          <span className="label step__n">{stage.number}</span>
          <h3>{stage.title}</h3>
          <p>{stage.description}</p>
        </div>
      ))}
    </div>
  );
}
