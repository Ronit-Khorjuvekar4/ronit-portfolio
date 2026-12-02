'use client';
// RONIT — Concept D · Services Explorer (prototype: js/services.js).
//  - Hover, focus, or click/tap on a service row selects it (aria-pressed + .is-on). Layout never shifts.
//  - Canvas overlay draws dashed lime cubic béziers (dash [6, 8], offset −40px/s · t) from the active
//    row's right edge to each mapped tool rail, with 6px square anchors. Hidden <=699px by CSS.
//  - Respects both prefers-reduced-motion and global MotionProvider pause state (time t freezes).
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { services, tools } from '@/content/services';
import { prepCanvas } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import { TechnologyExplorer } from './TechnologyExplorer';

const PANEL_ID = 'svc-tools-panel';

interface CachedCurves {
  sel: number;
  scrollY: number;
  width: number;
  height: number;
  x1: number;
  y1: number;
  targets: Array<[number, number]>;
}

export function ServicesExplorer() {
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const toolEls = useRef<(HTMLLIElement | null)[]>([]);
  const curveCacheRef = useRef<CachedCurves | null>(null);
  const { paused } = useMotion();
  const [canvasActive, setCanvasActive] = useState(false);

  const activeService = services[sel];
  const activeToolIndices = activeService.tools;

  const handleToolRef = useCallback((index: number, el: HTMLLIElement | null) => {
    toolEls.current[index] = el;
  }, []);

  const handleRowKeyDown = useCallback((index: number, e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const nextIndex =
      e.key === 'ArrowDown'
        ? (index + 1) % services.length
        : (index - 1 + services.length) % services.length;
    setSel(nextIndex);
    rows.current[nextIndex]?.focus();
  }, []);

  const wake = useAnimationLoop(
    box,
    (_dt, t) => {
      if (!canvasActive) return;
      const prepared = prepCanvas(canvas.current);
      if (!prepared) return;
      const { ctx, rect: r } = prepared;
      const scrollY = window.scrollY;
      let cached = curveCacheRef.current;

      if (
        !cached ||
        cached.sel !== sel ||
        cached.scrollY !== scrollY ||
        cached.width !== r.width ||
        cached.height !== r.height
      ) {
        const row = rows.current[sel];
        if (!row) return;
        const ra = row.getBoundingClientRect();
        const x1 = ra.right - r.left + 12;
        const y1 = ra.top + ra.height / 2 - r.top;
        const targets: Array<[number, number]> = [];
        for (const toolIndex of activeToolIndices) {
          const el = toolEls.current[toolIndex];
          if (!el) continue;
          const tb = el.getBoundingClientRect();
          targets.push([tb.left - r.left - 4, tb.top + 26 - r.top]);
        }
        cached = { sel, scrollY, width: r.width, height: r.height, x1, y1, targets };
        curveCacheRef.current = cached;
      }

      const { x1, y1, targets } = cached;
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#D2FA75';
      ctx.setLineDash([6, 8]);
      ctx.lineDashOffset = -t * 40;

      for (const [x2, y2] of targets) {
        const mx = (x1 + x2) / 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2);
        ctx.stroke();
      }

      ctx.setLineDash([]);
      ctx.fillStyle = '#D2FA75';
      ctx.fillRect(x1 - 3, y1 - 3, 6, 6);
      for (const [x2, y2] of targets) {
        ctx.fillRect(x2 - 3, y2 - 3, 6, 6);
      }
    },
    !paused && canvasActive,
    { stopWhenPaused: true, wakeKey: `${sel}:${canvasActive ? 1 : 0}` },
  );

  // Skip canvas overlay & scroll listeners completely on compact (<700px) screens or while far below the fold.
  useEffect(() => {
    const container = box.current;
    if (!container) return;

    const mq = window.matchMedia('(min-width: 700px)');
    let inProximity = typeof IntersectionObserver === 'undefined';

    const syncActive = () => {
      const next = mq.matches && inProximity;
      setCanvasActive((prev) => (prev === next ? prev : next));
    };

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              if (entries.some((e) => e.isIntersecting)) {
                inProximity = true;
                io?.disconnect();
                syncActive();
              }
            },
            { rootMargin: '500px 0px' },
          )
        : null;

    if (io) io.observe(container);
    mq.addEventListener('change', syncActive);
    const onHash = () => {
      if (window.location.hash.toLowerCase() === '#services') {
        inProximity = true;
        syncActive();
      }
    };
    window.addEventListener('hashchange', onHash);
    if (window.location.hash.toLowerCase() === '#services') {
      inProximity = true;
    }
    syncActive();

    return () => {
      io?.disconnect();
      mq.removeEventListener('change', syncActive);
      window.removeEventListener('hashchange', onHash);
    };
  }, []);

  useEffect(() => {
    if (!canvasActive) return;
    const onScrollOrResize = () => {
      curveCacheRef.current = null;
      if (paused) wake();
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    const ro =
      typeof ResizeObserver !== 'undefined' && box.current
        ? new ResizeObserver(onScrollOrResize)
        : null;
    if (ro && box.current) ro.observe(box.current);
    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      ro?.disconnect();
    };
  }, [canvasActive, paused, wake]);

  return (
    <div ref={box} className="svc__body" data-svc-box>
      <canvas ref={canvas} className="svc__map" aria-hidden="true" data-svc-canvas />
      <div className="svc__list" role="group" aria-label="Services">
        {services.map((service, index) => {
          const isSelected = index === sel;
          return (
            <button
              key={service.n}
              ref={(el) => {
                rows.current[index] = el;
              }}
              type="button"
              className={`srow${isSelected ? ' is-on' : ''}`}
              aria-pressed={isSelected}
              aria-controls={PANEL_ID}
              data-svc={index}
              onClick={() => setSel(index)}
              onMouseEnter={() => setSel(index)}
              onFocus={() => setSel(index)}
              onKeyDown={(e) => handleRowKeyDown(index, e)}
            >
              <span className="label srow__n">{service.n}</span>
              <span className="srow__t">{service.title}</span>
              <span className="srow__d">{service.desc}</span>
              <span className="label srow__tools">
                Typical tools: {service.tools.map((k) => tools[k].name).join(' · ')}
              </span>
            </button>
          );
        })}
      </div>
      <TechnologyExplorer
        id={PANEL_ID}
        activeServiceTitle={activeService.title}
        activeToolIndices={activeToolIndices}
        items={tools}
        onToolRef={handleToolRef}
      />
    </div>
  );
}
