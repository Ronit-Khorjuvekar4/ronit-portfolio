'use client';
// RONIT — Concept D · motion preferences + shared pause state + animation loop hook.
import {
  createContext,
  useCallback,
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

export interface AnimationLoopOptions {
  /** Stop the continuous rAF loop when `running` is false, drawing once on mount or when `wakeKey` changes / `wake()` is called. */
  stopWhenPaused?: boolean;
  /** Any primitive/serializable token whose change should render a fresh static frame while paused. */
  wakeKey?: unknown;
  /** Minimum interval in ms between rendered frames (e.g. ~32ms for 30fps mobile throttle without losing smoothness). */
  minFrameMs?: number | (() => number);
}

/**
 * requestAnimationFrame loop that runs only while `target` is on screen and the tab is visible.
 * `frame(dt, t, running)` gets the frame delta (s, capped at 50ms) and the animation time `t`,
 * which only advances while `running` is true (so pausing freezes time without stopping pointer reactions).
 * Returns a stable `wake` trigger for demand-driven single-frame redraws when `stopWhenPaused` is set.
 */
export function useAnimationLoop(
  target: RefObject<Element | null>,
  frame: (dt: number, t: number, running: boolean) => void,
  running: boolean,
  options?: AnimationLoopOptions,
): () => void {
  const stopWhenPaused = options?.stopWhenPaused ?? false;
  const wakeKey = options?.wakeKey;
  const minFrameMs = options?.minFrameMs ?? 0;

  const frameRef = useRef(frame);
  const runningRef = useRef(running);
  const stopWhenPausedRef = useRef(stopWhenPaused);
  const minFrameMsRef = useRef(minFrameMs);
  const wakeImplRef = useRef<() => void>(() => {});

  useEffect(() => {
    frameRef.current = frame;
    runningRef.current = running;
    stopWhenPausedRef.current = stopWhenPaused;
    minFrameMsRef.current = minFrameMs;
  });

  useEffect(() => {
    const el = target.current;
    if (!el) return;
    let raf = 0;
    let last = performance.now();
    let t = 0;
    let inView = false;

    const loop = (now: number) => {
      raf = 0;
      if (!inView || document.hidden) return;
      const isRunning = runningRef.current;
      const elapsedMs = now - last;
      const minOpt = minFrameMsRef.current;
      const minMs = typeof minOpt === 'function' ? minOpt() : minOpt;
      if (minMs > 0 && elapsedMs < minMs && isRunning) {
        raf = requestAnimationFrame(loop);
        return;
      }
      const dt = Math.min(elapsedMs, 50) / 1000;
      last = now;
      if (isRunning) t += dt;
      frameRef.current(dt, t, isRunning);
      if (isRunning || !stopWhenPausedRef.current) {
        raf = requestAnimationFrame(loop);
      }
    };

    const schedule = () => {
      if (!raf && inView && !document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    wakeImplRef.current = schedule;

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) schedule();
        else stop();
      },
      { rootMargin: '100px' },
    );
    io.observe(el);

    const vis = () => (document.hidden ? stop() : schedule());
    document.addEventListener('visibilitychange', vis);

    return () => {
      wakeImplRef.current = () => {};
      stop();
      io.disconnect();
      document.removeEventListener('visibilitychange', vis);
    };
  }, [target]);

  // Wake immediately when `running` flips or `wakeKey` updates so both resumed loops and paused static frames stay current.
  useEffect(() => {
    wakeImplRef.current();
  }, [running, stopWhenPaused, wakeKey]);

  return useCallback(() => {
    wakeImplRef.current();
  }, []);
}
