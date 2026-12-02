'use client';
// RONIT — Concept D · Hero figure note pause/resume control (WCAG 2.2.2).
// Isolated from HeroSculpture so Hero.tsx does not eagerly pull Canvas/ribbon code into the initial bundle.
import { useMotion } from '@/lib/motion';

export function HeroPauseButton() {
  const { paused, setPaused } = useMotion();
  return (
    <button
      type="button"
      className="pause"
      aria-pressed={paused}
      onClick={() => setPaused(!paused)}
    >
      {paused ? 'Resume motion' : 'Pause motion'}
    </button>
  );
}
