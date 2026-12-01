'use client';
// RONIT — Concept D · Process progress track driven by GSAP ScrollTrigger.
// Desktop (>=1100px): horizontal scaleX fill. Mobile (<=699px): vertical scaleY fill.
// Tablet (700px–1099px): track hidden via CSS 2x2 grid layout.
// Respects MotionProvider (reduced motion or global pause falls back to a static full line).
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useEffect, useRef } from 'react';
import type { ProcessStage } from '@/content/process';
import { useMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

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
    const fontsReady = document.fonts?.ready.then(() => {
      ScrollTrigger.refresh();
    });
    void fontsReady;
    return () => {
      container.removeAttribute('data-gsap-track');
    };
  }, []);

  useGSAP(
    () => {
      const container = containerRef.current;
      const fill = fillRef.current;
      if (!container || !fill) return;

      if (motionDisabled) {
        gsap.set(fill, { clearProps: 'transform' });
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 1100px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          fill,
          { scaleX: 0, scaleY: 1, transformOrigin: '0% 50%' },
          {
            scaleX: 1,
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 78%',
              end: 'bottom 42%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      mm.add('(max-width: 699px) and (prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          fill,
          { scaleX: 1, scaleY: 0, transformOrigin: '50% 0%' },
          {
            scaleX: 1,
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 78%',
              end: 'bottom 42%',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        );
      });

      return () => {
        mm.revert();
      };
    },
    { scope: containerRef, dependencies: [motionDisabled], revertOnUpdate: true },
  );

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
