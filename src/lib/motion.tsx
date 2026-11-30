'use client';
// RONIT — Concept D · motion preferences + shared pause state + animation loop hook.
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from 'react';

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener('change', onStoreChange);
  return () => mq.removeEventListener('change', onStoreChange);
}

const getReducedSnapshot = (): boolean => window.matchMedia(REDUCED_QUERY).matches;
const getReducedServerSnapshot = (): boolean => false;

/** Live `prefers-reduced-motion: reduce`. */
export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    getReducedSnapshot,
    getReducedServerSnapshot,
  );
}

interface MotionState {
  reduced: boolean;
  paused: boolean;
  setPaused: (p: boolean) => void;
}

const MotionContext = createContext<MotionState>({
  reduced: false,
  paused: false,
  setPaused: () => {},
});

/**
 * Wrap the page. `paused` starts true for reduced-motion visitors (still frames);
 * the hero's "Pause motion / Resume motion" button toggles it for everyone.
 * Paused = sculptures stop spinning and the scan line freezes. Pointer reactions keep working.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  const [manualPaused, setManualPaused] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED_QUERY);
    const resetOnChange = () => setManualPaused(null);
    mq.addEventListener('change', resetOnChange);
    return () => mq.removeEventListener('change', resetOnChange);
  }, []);

  const paused = manualPaused ?? reduced;

  useEffect(() => {
    document.getElementById('d-root')?.classList.toggle('is-paused', paused);
  }, [paused]);

  const value = useMemo<MotionState>(
    () => ({ reduced, paused, setPaused: setManualPaused }),
    [reduced, paused],
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}

export const useMotion = () => useContext(MotionContext);

/**
 * requestAnimationFrame loop that runs only while `target` is on screen and the tab is visible.
 * `frame(dt, t, running)` gets the frame delta (s, capped at 50ms) and the animation time `t`,
 * which only advances while `running` is true (so pausing freezes time without stopping pointer reactions).
 */
export function useAnimationLoop(
  target: RefObject<Element | null>,
  frame: (dt: number, t: number, running: boolean) => void,
  running: boolean,
) {
  const frameRef = useRef(frame);
  const runningRef = useRef(running);

  useEffect(() => {
    frameRef.current = frame;
    runningRef.current = running;
  });

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let inView = false;

    const loop = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (runningRef.current) t += dt;
      frameRef.current(dt, t, runningRef.current);
      raf = requestAnimationFrame(loop);
    };

    const start = () => {
      if (!raf && inView && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { rootMargin: '100px' },
    );
    io.observe(el);

    const vis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', vis);

    return () => {
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [target]);
}
