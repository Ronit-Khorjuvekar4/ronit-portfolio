'use client';
// RONIT — Concept D · motion preferences + shared pause state + animation loop hook.
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react';

/** Live `prefers-reduced-motion: reduce`. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

interface MotionState { reduced: boolean; paused: boolean; setPaused: (p: boolean) => void }
const MotionContext = createContext<MotionState>({ reduced: false, paused: false, setPaused: () => {} });

/**
 * Wrap the page. `paused` starts true for reduced-motion visitors (still frames);
 * the hero's "Pause motion / Resume motion" button toggles it for everyone.
 * Paused = sculptures stop spinning, the scan line and dashed flows freeze. Pointer reactions keep working.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  useEffect(() => { if (reduced) setPaused(true); }, [reduced]);
  return <MotionContext.Provider value={{ reduced, paused, setPaused }}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

/**
 * requestAnimationFrame loop that runs only while `target` is on screen and the tab is visible.
 * `frame(dt, t)` gets the frame delta (s, capped at 50ms) and the animation time `t`, which only advances while
 * `running` is true (so pausing freezes time without stopping pointer reactions).
 */
export function useAnimationLoop(
  target: RefObject<Element | null>,
  frame: (dt: number, t: number, running: boolean) => void,
  running: boolean,
) {
  const frameRef = useRef(frame);
  frameRef.current = frame;
  const runningRef = useRef(running);
  runningRef.current = running;

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    let raf = 0, last = performance.now(), t = 0, inView = false;
    const loop = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (runningRef.current) t += dt;
      frameRef.current(dt, t, runningRef.current);
      raf = requestAnimationFrame(loop);
    };
    const start = () => { if (!raf && inView && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    const stop = () => { cancelAnimationFrame(raf); raf = 0; };
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView) start(); else stop(); }, { rootMargin: '100px' });
    io.observe(el);
    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);
    return () => { stop(); io.disconnect(); document.removeEventListener('visibilitychange', vis); };
  }, [target]);
}
