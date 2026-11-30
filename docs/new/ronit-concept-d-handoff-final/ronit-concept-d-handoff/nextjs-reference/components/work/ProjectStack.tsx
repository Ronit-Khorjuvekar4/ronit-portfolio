'use client';
// RONIT — Concept D · Selected Work: scroll-driven sticky stacking cards (GSAP ScrollTrigger).
//
// Sticky positioning is CSS (concept-d-work.css → .stack__slot { position: sticky } with per-index tops).
// GSAP only scrubs the depth on the card underneath + the counter. Never use ScrollTrigger `pin` here:
// native scroll stays untouched and the stack works (without depth) when JS is off.
//
// Behaviour (identical to prototype/js/project-stack.js):
//   card n+1 travels from viewport bottom → its sticky top  ⇒  card n: scale 1 → 0.95 (phones 0.97),
//   shade 0 → 0.42 (phones 0.32), transform-origin top centre, scrubbed 1:1 with scroll (reverses naturally).
//   Deeper cards (optional, matches prototype): −1.6% scale and +8% shade per additional card on top.
//   Counter (≥1100px): number = last card more than half way in; lime fill scaleY = (1 + Σprogress) / 5.
//   Phones: sticky only when every card fits under 72px + 8px × i → .is-mstick. Short desktop windows → .is-flat.
//   Reduced motion: CSS removes sticky; no tweens are created.
import { Children, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function ProjectStack({ children }: { children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const now = useRef<HTMLSpanElement>(null);
  const items = Children.toArray(children);
  const total = String(items.length).padStart(2, '0');

  useGSAP(() => {
    const root = list.current!, stack = box.current!;
    const mm = gsap.matchMedia();

    mm.add({
      desk: '(min-width: 700px) and (min-height: 621px) and (prefers-reduced-motion: no-preference)',
      phone: '(max-width: 699px) and (prefers-reduced-motion: no-preference)',
    }, (ctx) => {
      const { phone } = ctx.conditions as { desk: boolean; phone: boolean };
      const slots = gsap.utils.toArray<HTMLElement>('.stack__slot', root);
      const cards = slots.map((s) => s.querySelector<HTMLElement>('[data-card]')!);
      const shades = slots.map((s) => s.querySelector<HTMLElement>('[data-shade]')!);

      // Does every card fit under its sticky top?
      const tops = () => slots.map((s, i) => (phone ? 72 + 8 * i : parseFloat(getComputedStyle(s).top) || 100));
      const fits = cards.every((c, i) => c.offsetHeight <= window.innerHeight - tops()[i] - 12);
      if (phone && !fits) return;                       // plain list on small phones
      if (!phone && !fits) { stack.classList.add('is-flat'); return () => stack.classList.remove('is-flat'); }
      if (phone) stack.classList.add('is-mstick');

      const k1 = phone ? 0.03 : 0.05, d1 = phone ? 0.32 : 0.42;
      const progress = new Array(slots.length).fill(0);

      const apply = () => {
        for (let i = 0; i < slots.length; i++) {
          let scale = 1, shade = 0;
          for (let j = i + 1; j < slots.length; j++) {
            scale -= (j === i + 1 ? k1 : 0.016) * progress[j];
            shade += (j === i + 1 ? d1 : 0.08) * progress[j];
          }
          gsap.set(cards[i], { scale, transformOrigin: '50% 0%' });
          gsap.set(shades[i], { opacity: Math.min(shade, 0.6) });
        }
        const sum = progress.reduce((a, b) => a + b, 0);
        let current = 1;
        progress.forEach((p, i) => { if (i > 0 && p > 0.5) current = i + 1; });
        if (fill.current) gsap.set(fill.current, { scaleY: (1 + sum) / slots.length });
        if (now.current) now.current.textContent = String(current).padStart(2, '0');
      };

      slots.forEach((slot, i) => {
        if (i === 0) return;
        ScrollTrigger.create({
          trigger: slot,
          start: 'top bottom',                                            // card enters at the viewport bottom
          end: () => `top ${parseFloat(getComputedStyle(slot).top) || 100}px`, // …and is done at its sticky top
          scrub: true,
          invalidateOnRefresh: true,
          onUpdate: (st) => { progress[i] = st.progress; apply(); },
        });
      });
      apply();

      // Keyboard: focusing into a covered card scrolls it back to the top of the stack.
      const onFocus = (e: FocusEvent) => {
        const i = slots.findIndex((s) => s.contains(e.target as Node));
        const next = slots[i + 1];
        if (i < 0 || !next || next.getBoundingClientRect().top >= slots[i].getBoundingClientRect().bottom - 2) return;
        let natural = root.getBoundingClientRect().top + window.scrollY;
        for (let j = 0; j < i; j++) natural += slots[j].offsetHeight + (parseFloat(getComputedStyle(slots[j]).marginBottom) || 0);
        window.scrollTo({ top: natural - tops()[i], behavior: 'smooth' });
      };
      root.addEventListener('focusin', onFocus);

      return () => {
        root.removeEventListener('focusin', onFocus);
        stack.classList.remove('is-mstick');
        gsap.set([...cards, ...shades], { clearProps: 'transform,opacity' });
      };
    });

    // Fonts and images change heights: refresh measurements once everything has loaded.
    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => { window.removeEventListener('load', refresh); mm.revert(); };
  }, { scope: box });

  return (
    <div ref={box} className="stack">
      <div className="stack__rail" aria-hidden="true">
        <div className="stack__rail-in">
          <span ref={now} className="stack__now">01</span>
          <span className="stack__track"><span ref={fill} className="stack__fill" /></span>
          <span>{total}</span>
        </div>
      </div>
      <ol ref={list} className="stack__list" aria-label="Selected projects">
        {items.map((child, i) => <li key={i} className="stack__slot">{child}</li>)}
      </ol>
    </div>
  );
}
