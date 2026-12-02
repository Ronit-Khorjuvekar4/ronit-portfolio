'use client';
// Mumbai time, e.g. "14:05". Renders "--:--" on the server and first paint (no hydration mismatch), updates every 20s.
import { useEffect, useState } from 'react';

const fmt = () => {
  try { return new Date().toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' }); }
  catch { return '--:--'; }
};

export function IstClock() {
  const [time, setTime] = useState('--:--');
  useEffect(() => {
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 20000);
    return () => clearInterval(id);
  }, []);
  return <span suppressHydrationWarning>{time}</span>;
}
