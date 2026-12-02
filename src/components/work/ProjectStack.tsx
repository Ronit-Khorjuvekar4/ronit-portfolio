'use client';
// RONIT — Concept D · Selected Work: sticky stacking project cards (GSAP ScrollTrigger loaded on scroll/approach).
// Sticky positioning is pure CSS (.stack__slot { position: sticky } with per-index tops).
// GSAP + ScrollTrigger are dynamically imported once the user scrolls toward #work or opens a lower-section hash.
import { Children, useEffect, useRef, type ReactNode } from 'react';
import { useMotion } from '@/lib/motion';

const SECTION_HASHES = new Set(['#work', '#about', '#services', '#lab', '#process', '#contact']);

export function ProjectStack({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const { paused, reduced } = useMotion();
  const motionDisabled = paused || reduced;

  const items = Children.toArray(children);
  const total = String(items.length).padStart(2, '0');

  useEffect(() => {
    if (motionDisabled) return;
    const stack = box.current;
    const listEl = list.current;
    if (!stack || !listEl) return;

    let cancelled = false;
    let started = false;
    let detach: (() => void) | undefined;

    const loadMotion = () => {
      if (started || cancelled) return;
      started = true;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', loadMotion);
      io?.disconnect();

      void import('./attachProjectStackMotion').then(({ attachProjectStackMotion }) =>
        attachProjectStackMotion({
          stack,
          list: listEl,
          fill: fill.current,
          now: now.current,
        }).then((cleanup) => {
          if (cancelled) {
            cleanup();
          } else {
            detach = cleanup;
          }
        }),
      );
    };

    const onScroll = () => {
      if (window.scrollY > 16) loadMotion();
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) loadMotion();
            },
            { rootMargin: '0px 0px -1px 0px' },
          )
        : null;

    if (window.scrollY > 16 || SECTION_HASHES.has(window.location.hash.toLowerCase())) {
      loadMotion();
    } else {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('hashchange', loadMotion, { once: true });
      io?.observe(stack);
    }

    return () => {
      cancelled = true;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', loadMotion);
      io?.disconnect();
      detach?.();
    };
  }, [motionDisabled]);

  return (
    <div ref={box} className={`stack${motionDisabled ? ' is-paused' : ''}`}>
      <div className="stack__rail" aria-hidden="true">
        <div className="stack__rail-in">
          <span ref={now} className="stack__now">
            01
          </span>
          <span className="stack__track">
            <span ref={fill} className="stack__fill" />
          </span>
          <span>{total}</span>
        </div>
      </div>
      <ol ref={list} className="stack__list" aria-label="Selected projects">
        {items.map((child, i) => (
          <li key={i} className="stack__slot">
            {child}
          </li>
        ))}
      </ol>
    </div>
  );
}
