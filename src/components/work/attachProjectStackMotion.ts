// RONIT — Concept D · Lazily loaded GSAP ScrollTrigger controller for Selected Work sticky stack.
// Dynamically imported only once the visitor scrolls or navigates toward #work, keeping gsap + ScrollTrigger out of Homepage initial JS.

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

export interface ProjectStackControllerOptions {
  stack: HTMLDivElement;
  list: HTMLOListElement;
  fill: HTMLSpanElement | null;
  now: HTMLSpanElement | null;
}

export async function attachProjectStackMotion({
  stack,
  list,
  fill,
  now,
}: ProjectStackControllerOptions): Promise<() => void> {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

  const slots = gsap.utils.toArray<HTMLElement>('.stack__slot', list);
  const cards = slots
    .map((s) => s.querySelector<HTMLElement>('[data-card]'))
    .filter(Boolean) as HTMLElement[];
  const shades = slots
    .map((s) => s.querySelector<HTMLElement>('[data-shade]'))
    .filter(Boolean) as HTMLElement[];

  let disposed = false;
  let mm = gsap.matchMedia();
  let resizeTimer: number | undefined;

  const setup = () => {
    mm.revert();
    mm = gsap.matchMedia();

    mm.add(
      {
        desk: '(min-width: 700px) and (min-height: 621px) and (prefers-reduced-motion: no-preference)',
        phone: '(max-width: 699px) and (prefers-reduced-motion: no-preference)',
      },
      (ctx) => {
        const { phone } = ctx.conditions as { desk: boolean; phone: boolean };
        const fits = measureStackFits(list, phone);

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
          if (fill) {
            gsap.set(fill, { scaleY: (1 + sum) / slots.length });
          }
          if (now) {
            now.textContent = String(current).padStart(2, '0');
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
          let natural = list.getBoundingClientRect().top + window.scrollY;
          for (let j = 0; j < i; j++) {
            natural +=
              slots[j].offsetHeight + (parseFloat(getComputedStyle(slots[j]).marginBottom) || 0);
          }
          window.scrollTo({ top: natural - tops[i], behavior: 'smooth' });
        };
        list.addEventListener('focusin', onFocus);

        return () => {
          list.removeEventListener('focusin', onFocus);
          stack.classList.remove('is-mstick');
          gsap.set([...cards, ...shades], { clearProps: 'transform,opacity' });
          if (fill) gsap.set(fill, { clearProps: 'transform' });
          if (now) now.textContent = '01';
        };
      },
    );
  };

  const syncFit = () => {
    if (disposed) return;
    const phone = window.innerWidth < 700;
    const fits = measureStackFits(list, phone);
    const wasFlat = stack.classList.contains('is-flat');
    const wasMstick = stack.classList.contains('is-mstick');
    if ((!phone && fits === wasFlat) || (phone && fits !== wasMstick)) {
      setup();
    } else {
      ScrollTrigger.refresh();
    }
  };

  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(syncFit, 150);
  };

  setup();
  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('load', syncFit);
  document.fonts?.ready.then(() => {
    if (!disposed) syncFit();
  });

  return () => {
    disposed = true;
    window.clearTimeout(resizeTimer);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('load', syncFit);
    mm.revert();
    stack.classList.remove('is-flat', 'is-mstick');
    gsap.set([...cards, ...shades], { clearProps: 'transform,opacity' });
    if (fill) gsap.set(fill, { clearProps: 'transform' });
    if (now) now.textContent = '01';
  };
}
