'use client';
// RONIT — Concept D · Restrained GSAP scroll entrance controller for Case Study figures/lists.
// Keeps every element visible (`opacity: 1`) immediately at all scroll positions while adding a subtle `y` glide on reveal.
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function CaseStudyMotion() {
  const { paused, reduced } = useMotion();
  const motionDisabled = paused || reduced;

  useGSAP(
    () => {
      const targets = gsap.utils.toArray<HTMLElement>('[data-cs-reveal]');
      if (targets.length === 0) return;

      if (motionDisabled) {
        gsap.set(targets, { clearProps: 'transform' });
        return;
      }

      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        targets.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.92) return;

          gsap.fromTo(
            el,
            { y: 18 },
            {
              y: 0,
              duration: 0.6,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                once: true,
              },
            },
          );
        });
      });

      return () => {
        mm.revert();
      };
    },
    { dependencies: [motionDisabled], revertOnUpdate: true },
  );

  return null;
}
