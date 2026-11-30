'use client';
// RONIT — Concept D · Selected Work: scroll-driven sticky stacking cards (GSAP ScrollTrigger).
//
// Sticky positioning is CSS (concept-d-work.css -> .stack__slot { position: sticky } with per-index tops).
// GSAP only scrubs scale/darken depth on covered cards + the right-margin progress rail.
// Never uses ScrollTrigger `pin` or smooth-scroll libraries; works without JS as CSS sticky.
// Respects both OS prefers-reduced-motion and global MotionProvider pause state.
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Children, useEffect, useRef, useState, type ReactNode } from 'react';
import { useMotion } from '@/lib/motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

function computeStickyTops(slots: HTMLElement[], phone: boolean): number[] {
  return slots.map((s, i) => (phone ? 72 + 8 * i : parseFloat(getComputedStyle(s).top) || 100));
}

function measureStackFits(root: HTMLElement, phone: boolean): boolean {
  const slots = Array.from(root.querySelectorAll<HTMLElement>('.stack__slot'));
  const tops = computeStickyTops(slots, phone);
  return slots.every((slot, i) => {
    const card = slot.querySelector<HTMLElement>('[data-card]');
    return !card || card.offsetHeight <= window.innerHeight - tops[i] - 12;
  });
}

export function ProjectStack({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const { paused, reduced } = useMotion();
  const motionDisabled = paused || reduced;
  const [layoutKey, setLayoutKey] = useState(0);

  const items = Children.toArray(children);
  const total = String(items.length).padStart(2, '0');

  // Re-evaluate whether cards fit beneath their sticky offsets on viewport/font/image changes.
  useEffect(() => {
    if (motionDisabled) return;
    let timer: number | undefined;
    const syncFit = () => {
      const root = list.current;
      const stack = box.current;
      if (!root || !stack) return;
      const phone = window.innerWidth < 700;
      const fits = measureStackFits(root, phone);
      const wasFlat = stack.classList.contains('is-flat');
      const wasMstick = stack.classList.contains('is-mstick');
      if ((!phone && fits === wasFlat) || (phone && fits !== wasMstick)) {
        setLayoutKey((k) => k + 1);
      } else {
        ScrollTrigger.refresh();
      }
    };
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(syncFit, 150);
    };
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('load', syncFit);
    document.fonts?.ready.then(syncFit);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', syncFit);
    };
  }, [motionDisabled]);

  useGSAP(
    () => {
      const root = list.current;
      const stack = box.current;
      if (!root || !stack) return;

      const slots = gsap.utils.toArray<HTMLElement>('.stack__slot', root);
      const cards = slots
        .map((s) => s.querySelector<HTMLElement>('[data-card]'))
        .filter(Boolean) as HTMLElement[];
      const shades = slots
        .map((s) => s.querySelector<HTMLElement>('[data-shade]'))
        .filter(Boolean) as HTMLElement[];

      if (motionDisabled) {
        stack.classList.remove('is-flat', 'is-mstick');
        gsap.set([...cards, ...shades], { clearProps: 'transform,opacity' });
        if (fill.current) gsap.set(fill.current, { clearProps: 'transform' });
        if (now.current) now.current.textContent = '01';
        return;
      }

      const mm = gsap.matchMedia();

      mm.add(
        {
          desk: '(min-width: 700px) and (min-height: 621px) and (prefers-reduced-motion: no-preference)',
          phone: '(max-width: 699px) and (prefers-reduced-motion: no-preference)',
        },
        (ctx) => {
          const { phone } = ctx.conditions as { desk: boolean; phone: boolean };
          const fits = measureStackFits(root, phone);

          if (phone && !fits) return;
          if (!phone && !fits) {
            stack.classList.add('is-flat');
            return () => stack.classList.remove('is-flat');
          }
          if (phone) stack.classList.add('is-mstick');

          const k1 = phone ? 0.03 : 0.05;
          const d1 = phone ? 0.32 : 0.42;
          const progress = new Array<number>(slots.length).fill(0);

          const apply = () => {
            for (let i = 0; i < slots.length; i++) {
              let scale = 1;
              let shade = 0;
              for (let j = i + 1; j < slots.length; j++) {
                scale -= (j === i + 1 ? k1 : 0.016) * progress[j];
                shade += (j === i + 1 ? d1 : 0.08) * progress[j];
              }
              gsap.set(cards[i], { scale, transformOrigin: '50% 0%' });
              gsap.set(shades[i], { opacity: Math.min(shade, 0.6) });
            }
            const sum = progress.reduce((a, b) => a + b, 0);
            let current = 1;
            progress.forEach((p, i) => {
              if (i > 0 && p > 0.5) current = i + 1;
            });
            if (fill.current) {
              gsap.set(fill.current, { scaleY: (1 + sum) / slots.length });
            }
            if (now.current) {
              now.current.textContent = String(current).padStart(2, '0');
            }
          };

          slots.forEach((slot, i) => {
            if (i === 0) return;
            ScrollTrigger.create({
              trigger: slot,
              start: 'top bottom',
              end: () => `top ${parseFloat(getComputedStyle(slot).top) || 100}px`,
              scrub: true,
              invalidateOnRefresh: true,
              onUpdate: (st) => {
                progress[i] = st.progress;
                apply();
              },
            });
          });
          apply();

          // Keyboard accessibility: focusing into a covered card scrolls it back to the top of the stack.
          const onFocus = (e: FocusEvent) => {
            const i = slots.findIndex((s) => s.contains(e.target as Node));
            const next = slots[i + 1];
            if (
              i < 0 ||
              !next ||
              next.getBoundingClientRect().top >= slots[i].getBoundingClientRect().bottom - 2
            ) {
              return;
            }
            const tops = computeStickyTops(slots, phone);
            let natural = root.getBoundingClientRect().top + window.scrollY;
            for (let j = 0; j < i; j++) {
              natural +=
                slots[j].offsetHeight + (parseFloat(getComputedStyle(slots[j]).marginBottom) || 0);
            }
            window.scrollTo({ top: natural - tops[i], behavior: 'smooth' });
          };
          root.addEventListener('focusin', onFocus);

          return () => {
            root.removeEventListener('focusin', onFocus);
            stack.classList.remove('is-mstick');
            gsap.set([...cards, ...shades], { clearProps: 'transform,opacity' });
            if (fill.current) gsap.set(fill.current, { clearProps: 'transform' });
            if (now.current) now.current.textContent = '01';
          };
        },
      );

      return () => {
        mm.revert();
      };
    },
    { scope: box, dependencies: [motionDisabled, layoutKey], revertOnUpdate: true },
  );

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
