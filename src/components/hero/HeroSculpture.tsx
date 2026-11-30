'use client';
// RONIT — Concept D · Hero ribbon sculpture.
// Render inside <section className="hero"> as the first child; reads pointer events from that section and
// dims itself behind every [data-knock] element in it (identity block, figure note, headline lines).
// Loaded through HeroSculptureLazy (next/dynamic, ssr: false) so the headline (LCP) never waits for it.
import { useEffect, useRef } from 'react';
import type { Pointer } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import {
  FORMS,
  HERO_FORM,
  PRESETS,
  createRotation,
  drawRibbon,
  knockRectsFor,
  type RibbonBuffers,
  type RibbonForm,
} from '@/lib/ribbon';

export function HeroSculpture({ form = HERO_FORM }: { form?: RibbonForm }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const rot = useRef(createRotation(0.42, 0.5));
  const buf = useRef<RibbonBuffers>({});
  const { paused } = useMotion();

  useEffect(() => {
    const section = canvas.current?.closest('section');
    if (!section) return;
    const move = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY };
    };
    const leave = () => {
      pointer.current = null;
    };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    return () => {
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  }, []);

  useAnimationLoop(
    canvas,
    (_dt, t, running) => {
      const small = window.innerWidth < 700;
      const [p, q] = FORMS[form];
      const P = { ...PRESETS.hero, ...(small ? PRESETS.heroSmall : {}), p, q };
      const section = canvas.current?.closest('section');
      drawRibbon(
        canvas.current,
        P,
        rot.current,
        pointer.current,
        running,
        t,
        buf.current,
        section ? (rect) => knockRectsFor(section, rect) : undefined,
      );
    },
    !paused,
  );

  return <canvas ref={canvas} className="hero__sculpt" aria-hidden="true" />;
}

/** The hero's figure note pause/resume control (WCAG 2.2.2). */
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
