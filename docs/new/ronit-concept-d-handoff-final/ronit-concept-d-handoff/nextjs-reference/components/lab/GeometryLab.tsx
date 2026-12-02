'use client';
// RONIT — Concept D · Playground · Experiment 01 — Geometry Lab.
// Same renderer as the hero (lib/ribbon.ts) with live controls: Form, Twist (0–8 half-turns), Width (10–90), Reset.
import { useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { FORMS, PRESETS, createRotation, drawRibbon, type RibbonBuffers, type RibbonForm } from '@/lib/ribbon';
import { useAnimationLoop, useMotion } from '@/lib/motion';

const DEFAULTS = { form: 'Cinquefoil' as RibbonForm, twist: 4, width: 45 };

export function GeometryLab() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const rot = useRef(createRotation(0.4, 0.2));
  const buf = useRef<RibbonBuffers>({});
  const [form, setForm] = useState<RibbonForm>(DEFAULTS.form);
  const [twist, setTwist] = useState(DEFAULTS.twist);
  const [width, setWidth] = useState(DEFAULTS.width);
  const { paused } = useMotion();

  useAnimationLoop(canvas, (_dt, t, running) => {
    const [p, q] = FORMS[form];
    const small = window.innerWidth < 700;
    const P = { ...PRESETS.lab, ...(small ? PRESETS.labSmall : {}), p, q, twist, width: width / 100 };
    drawRibbon(canvas.current, P, rot.current, pointer.current, running, t, buf.current);
  }, !paused);

  const [p, q] = FORMS[form];
  return (
    <div className="xp xp--geo">
      <div
        className="xp__stage"
        onPointerMove={(e) => { pointer.current = { x: e.clientX, y: e.clientY }; }}
        onPointerLeave={() => { pointer.current = null; }}
      >
        <canvas ref={canvas} role="img" aria-label={`Interactive ribbon sculpture in ${form} form, twist ${twist}. Use the controls below to change it.`} />
        <span className="label xp__tag">Experiment 01</span>
        <span className="label xp__hint">{form} ({p},{q}) · twist {twist}</span>
      </div>
      <div className="xp__meta">
        <h3 className="xp__title">Geometry Lab</h3>
        <p className="xp__desc">The hero sculpture, opened up. Change its form, twist and width, then push it around with your cursor or finger.</p>
      </div>
      <div className="controls">
        <div className="ctl">
          <span id="geo-form" className="label">Form</span>
          <div className="seg" role="group" aria-labelledby="geo-form">
            {(Object.keys(FORMS) as RibbonForm[]).map((f) => (
              <button key={f} type="button" aria-pressed={f === form} onClick={() => setForm(f)}>{f}</button>
            ))}
          </div>
        </div>
        <div className="ctl ctl--range">
          <label htmlFor="geo-tw" className="label"><span>Twist</span><span>{twist}</span></label>
          <input id="geo-tw" type="range" min={0} max={8} step={1} value={twist} onChange={(e) => setTwist(+e.target.value)} />
        </div>
        <div className="ctl ctl--range">
          <label htmlFor="geo-wd" className="label"><span>Width</span><span>{width}</span></label>
          <input id="geo-wd" type="range" min={10} max={90} step={5} value={width} onChange={(e) => setWidth(+e.target.value)} />
        </div>
        <button type="button" className="ghost-sm" onClick={() => { setForm(DEFAULTS.form); setTwist(DEFAULTS.twist); setWidth(DEFAULTS.width); }}>Reset</button>
      </div>
    </div>
  );
}
