'use client';
// RONIT — Concept D · Services (prototype: js/services.js). Section markup + the interactive rows/tools/connection canvas.
//  - Hover, focus or click/tap on a row selects it (aria-pressed + .is-on). Only colours/transform change; no layout shift.
//  - Tool panel lights the mapped tools; its heading announces the service (aria-live="polite").
//  - Canvas overlay: dashed lime béziers (dash [6, 8], offset −40px/s · t) from the row's right edge to each tool rail,
//    6px squares at both ends. Rects are re-read every frame. Freezes when motion is paused. Hidden ≤699px by CSS.
import { useRef, useState } from 'react';
import { services, tools } from '@/content/services';
import { prepCanvas } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';

export function Services() {
  const [sel, setSel] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const rows = useRef<(HTMLButtonElement | null)[]>([]);
  const toolEls = useRef<(HTMLLIElement | null)[]>([]);
  const { paused } = useMotion();
  const on: readonly number[] = services[sel].tools;

  useAnimationLoop(box, (_dt, t) => {
    const G = prepCanvas(canvas.current);
    if (!G) return;
    const { ctx, rect: r } = G;
    const row = rows.current[sel];
    if (!row) return;
    const ra = row.getBoundingClientRect();
    const x1 = ra.right - r.left + 12, y1 = ra.top + ra.height / 2 - r.top;
    const ends: [number, number][] = [];
    ctx.lineWidth = 1.4; ctx.strokeStyle = '#D2FA75'; ctx.setLineDash([6, 8]); ctx.lineDashOffset = -t * 40;
    for (const k of on) {
      const el = toolEls.current[k];
      if (!el) continue;
      const tb = el.getBoundingClientRect();
      const x2 = tb.left - r.left - 4, y2 = tb.top + 26 - r.top, mx = (x1 + x2) / 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.bezierCurveTo(mx, y1, mx, y2, x2, y2); ctx.stroke();
      ends.push([x2, y2]);
    }
    ctx.setLineDash([]); ctx.fillStyle = '#D2FA75';
    ctx.fillRect(x1 - 3, y1 - 3, 6, 6);
    ends.forEach(([x, y]) => ctx.fillRect(x - 3, y - 3, 6, 6));
  }, !paused);

  return (
    <section id="services" className="svc" aria-labelledby="svc-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="svc-h" className="sec-head__title">
            <span className="mline"><span>Good ideas deserve</span></span>
            <span className="mline"><span className="dim">great websites.</span></span>
          </h2>
          <div className="sec-head__aside">
            <span className="label lime-t">(03) Services</span>
            <p>Six ways to work together. Select a service to see the tools it usually involves — explained in plain words.</p>
          </div>
        </div>
        <div ref={box} className="svc__body">
          <canvas ref={canvas} className="svc__map" aria-hidden="true" />
          <div className="svc__list" role="group" aria-label="Services">
            {services.map((s, i) => (
              <button key={s.n} ref={(el) => { rows.current[i] = el; }} type="button"
                className={`srow${i === sel ? ' is-on' : ''}`} aria-pressed={i === sel}
                onClick={() => setSel(i)} onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)}>
                <span className="label srow__n">{s.n}</span>
                <span className="srow__t">{s.title}</span>
                <span className="srow__d">{s.desc}</span>
                <span className="label srow__tools">Typical tools: {s.tools.map((k) => tools[k].name).join(' · ')}</span>
              </button>
            ))}
          </div>
          <aside className="tools" aria-labelledby="tools-h">
            <div className="tools__head">
              <span id="tools-h" className="label subtle">Typical tools for</span>
              <strong aria-live="polite">{services[sel].title}</strong>
            </div>
            <ul>
              {tools.map((tl, j) => (
                <li key={tl.name} ref={(el) => { toolEls.current[j] = el; }} className={`tool${on.includes(j) ? ' is-on' : ''}`}>
                  <span className="tool__name"><i aria-hidden="true" />{tl.name}</span>
                  <span className="tool__desc">{tl.desc}</span>
                </li>
              ))}
            </ul>
            <p className="tools__note">Illustrative only — every project gets the tools that fit it.</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
