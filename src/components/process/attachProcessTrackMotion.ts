// RONIT — Concept D · Lazily loaded GSAP ScrollTrigger controller for Development Process track.

export async function attachProcessTrackMotion(
  container: HTMLDivElement,
  fill: HTMLSpanElement,
): Promise<() => void> {
  const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ]);
  gsap.registerPlugin(ScrollTrigger);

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
    gsap.set(fill, { clearProps: 'transform' });
  };
}
