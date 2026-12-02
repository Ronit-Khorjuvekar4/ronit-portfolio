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
  const knockCacheRef = useRef<{ width: number; height: number; rects: ReturnType<typeof knockRectsFor> } | null>(null);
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
    const invalidateKnock = () => {
      knockCacheRef.current = null;
    };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', leave);
    const ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(invalidateKnock) : null;
    ro?.observe(section);
    let cancelled = false;
    document.fonts?.ready.then(() => {
      if (!cancelled) invalidateKnock();
    });
    const settleTimer = window.setTimeout(invalidateKnock, 480);
    return () => {
      cancelled = true;
      window.clearTimeout(settleTimer);
      ro?.disconnect();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', leave);
    };
  }, []);

  useAnimationLoop(
    canvas,
    (dt, t, running) => {
      const small = window.innerWidth < 700;
      const [p, q] = FORMS[form];
      const P = { ...PRESETS.hero, ...(small ? PRESETS.heroSmall : {}), p, q };
      if (small && running) {
        // Match 60fps angular velocity when compact screens draw at ~22fps (drawRibbon adds 0.0024 once per frame).
        rot.current.spin += Math.max(0, dt * 60 - 1) * 0.0024;
      }
      const section = canvas.current?.closest('section');
      drawRibbon(
        canvas.current,
        P,
        rot.current,
        pointer.current,
        running,
        t,
        buf.current,
        section
          ? (rect) => {
              const cached = knockCacheRef.current;
              if (cached && cached.width === rect.width && cached.height === rect.height) {
                return cached.rects;
              }
              const rects = knockRectsFor(section, rect);
              knockCacheRef.current = { width: rect.width, height: rect.height, rects };
              return rects;
            }
          : undefined,
      );
    },
    !paused,
    { minFrameMs: () => (window.innerWidth < 700 ? 45 : 0) },
  );

  return <canvas ref={canvas} className="hero__sculpt" aria-hidden="true" />;
}
