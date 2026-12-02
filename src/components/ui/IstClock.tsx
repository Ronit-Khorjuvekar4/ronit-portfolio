'use client';
// Mumbai time, e.g. "14:05". Renders "--:--" on the server and initial paint (no hydration mismatch), updates every 20s.
// Uses direct UTC+05:30 arithmetic (IST observes no DST) instead of Intl timezone lookups to avoid ~40–50ms startup ICU init.
import { useSyncExternalStore } from 'react';

const IST_OFFSET_MINUTES = 330;
const MINUTES_PER_DAY = 1440;

const formatIstTime = () => {
  const now = new Date();
  const utcMinutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  const istMinutes = (utcMinutes + IST_OFFSET_MINUTES) % MINUTES_PER_DAY;
  const hh = String(Math.floor(istMinutes / 60)).padStart(2, '0');
  const mm = String(istMinutes % 60).padStart(2, '0');
  return `${hh}:${mm}`;
};

let cachedTime = '--:--';
const listeners = new Set<() => void>();
let initTimer: ReturnType<typeof setTimeout> | null = null;
let intervalTimer: ReturnType<typeof setInterval> | null = null;

function emit() {
  const next = formatIstTime();
  if (next !== cachedTime) {
    cachedTime = next;
    listeners.forEach((listener) => listener());
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    initTimer = setTimeout(emit, 0);
    intervalTimer = setInterval(emit, 20000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      if (initTimer) {
        clearTimeout(initTimer);
        initTimer = null;
      }
      if (intervalTimer) {
        clearInterval(intervalTimer);
        intervalTimer = null;
      }
    }
  };
}

const getSnapshot = () => cachedTime;
const getServerSnapshot = () => '--:--';

export function IstClock() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return <span suppressHydrationWarning>{time}</span>;
}
