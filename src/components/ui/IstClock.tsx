'use client';
// Mumbai time, e.g. "14:05". Renders "--:--" on the server and initial paint (no hydration mismatch), updates every 20s.
import { useSyncExternalStore } from 'react';

const formatIstTime = () => {
  try {
    return new Date().toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '--:--';
  }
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
