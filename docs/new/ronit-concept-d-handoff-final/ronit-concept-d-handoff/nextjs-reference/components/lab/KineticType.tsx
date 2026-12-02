'use client';
// RONIT — Concept D · Playground · Experiment 02 — Kinetic Typography (particle text).
import { useEffect, useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { DEFAULT_FAMILY, ParticleText, type Force } from '@/lib/particles';
import { useAnimationLoop, useMotion } from '@/lib/motion';

const FORCES: Force[] = ['Repel', 'Attract', 'Swirl'];

export function KineticType() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const field = useRef(new ParticleText());
  const fontsReady = useRef(false);
  const family = useRef(DEFAULT_FAMILY);
  const [text, setText] = useState('Built different');
  const [mode, setMode] = useState<Force>('Repel');
  const [count, setCount] = useState(0);
  const { reduced } = useMotion();

  useEffect(() => {
    // next/font renames the family (e.g. "__Space_Grotesk_1a2b3c"), so read the real stack from --font-display.
    // Canvas text does not resolve CSS variables by itself.
    if (canvas.current) {
      const fam = getComputedStyle(canvas.current).getPropertyValue('--font-display').trim();
      if (fam) family.current = fam;
    }
    const done = () => { fontsReady.current = true; };
    if (document.fonts?.load) document.fonts.load(`700 100px ${family.current}`).then(done, done);
    else done();
  }, []);

  // The particle simulation itself always runs while visible (it is pointer-driven); reduced motion only removes
  // the fly-in on build (particles start at home).
  useAnimationLoop(canvas, () => {
    const c = field.current.draw(canvas.current, text, pointer.current, mode, fontsReady.current, reduced, family.current);
    if (c !== count) setCount(c);
  }, true);

  return (
    <div className="xp xp--type">
      <div
        className="xp__stage"
        onPointerMove={(e) => { pointer.current = { x: e.clientX, y: e.clientY }; }}
        onPointerLeave={() => { pointer.current = null; }}
      >
        <canvas ref={canvas} role="img" aria-label={`Particle typography spelling ${text || 'nothing yet'}. Move the pointer through it to disturb the particles.`} />
        <span className="label xp__tag">Experiment 02</span>
        <span className="label xp__hint">{count ? count.toLocaleString('en-US') : '—'} particles</span>
      </div>
      <div className="xp__meta">
        <h3 className="xp__title">Kinetic Type</h3>
        <p className="xp__desc">Your words, rebuilt from particles. Type something, choose a force, then move through it.</p>
      </div>
      <div className="controls">
        <div className="ctl" style={{ flex: '1 1 200px' }}>
          <label htmlFor="kt-text" className="label"><span>Your words</span><span>{text.length}/18</span></label>
          <input id="kt-text" type="text" maxLength={18} value={text} onChange={(e) => setText(e.target.value.slice(0, 18))} />
        </div>
        <div className="ctl">
          <span id="kt-force" className="label">Force</span>
          <div className="seg" role="group" aria-labelledby="kt-force">
            {FORCES.map((f) => <button key={f} type="button" aria-pressed={f === mode} onClick={() => setMode(f)}>{f}</button>)}
          </div>
        </div>
        <button type="button" className="ghost-sm" onClick={() => field.current.scatter()}>Scatter</button>
      </div>
    </div>
  );
}
