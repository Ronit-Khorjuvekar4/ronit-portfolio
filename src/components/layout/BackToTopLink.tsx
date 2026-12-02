'use client';
// RONIT — Concept D · Back-to-top anchor respecting MotionProvider (prefers-reduced-motion & pause state).
import type { MouseEvent } from 'react';
import { useMotion } from '@/lib/motion';

export function BackToTopLink() {
  const { paused, reduced } = useMotion();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: paused || reduced ? 'auto' : 'smooth',
    });
  };

  return (
    <a href="#top" className="link" onClick={handleClick}>
      Back to top ↑
    </a>
  );
}
