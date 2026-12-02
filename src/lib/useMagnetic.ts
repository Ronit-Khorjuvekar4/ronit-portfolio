'use client';
// Magnetic buttons (prototype: util.js -> initMagnetic).
// The element follows the pointer by 22% (x) / 32% (y) of its offset from its centre and springs back on leave.
// The spring-back is the CSS transition already on .btn: transform 0.55s cubic-bezier(.16,.84,.2,1).
// Off for touch pointers and for reduced motion.
import { useEffect, useRef } from 'react';
import { useMotion } from './motion';

export function useMagnetic<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const { reduced } = useMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${(dx * 0.22).toFixed(1)}px,${(dy * 0.32).toFixed(1)}px)`;
    };

    const leave = () => {
      el.style.transform = '';
    };

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);

    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
      el.style.transform = '';
    };
  }, [reduced]);

  return ref;
}
