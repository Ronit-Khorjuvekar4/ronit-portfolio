'use client';
// RONIT — Concept D · Playground · Experiment 02 — Kinetic Typography (particle text).
import { useEffect, useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import { DEFAULT_FAMILY, ParticleText, type Force } from '@/lib/particles';
import { SegmentedControl } from './ExperimentControls';

const FORCES: readonly Force[] = ['Repel', 'Attract', 'Swirl'];
const DEFAULT_TEXT = 'Built different';

export function KineticType() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const field = useRef(new ParticleText());
  const fontsReady = useRef(false);
  const family = useRef(DEFAULT_FAMILY);
  const lastCountRef = useRef(0);

  const [text, setText] = useState(DEFAULT_TEXT);
  const [mode, setMode] = useState<Force>('Repel');
  const [count, setCount] = useState(0);
  const [fontToken, setFontToken] = useState(0);
  const [resizeTick, setResizeTick] = useState(0);

  const { paused, reduced } = useMotion();
  const settle = paused || reduced;

  useEffect(() => {
    let active = true;
    if (canvas.current) {
      // Read the resolved fontFamily on the canvas (.dsp resolves var(--font-display) / next/font hashed name).
      const resolved = getComputedStyle(canvas.current).fontFamily.trim();
      if (resolved) family.current = resolved;
    }
    const done = () => {
      if (!active) return;
      fontsReady.current = true;
      setFontToken((n) => n + 1);
    };
    if (document.fonts?.load) {
      document.fonts.load(`700 100px ${family.current}`).then(done, done);
    } else {
      done();
    }
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      setResizeTick((k) => k + 1);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  useAnimationLoop(
    canvas,
    (_dt, _t, running) => {
      const nextCount = field.current.draw(
        canvas.current,
        text,
        pointer.current,
        mode,
        fontsReady.current,
        settle || !running,
        family.current,
        running,
      );
      if (nextCount !== lastCountRef.current) {
        lastCountRef.current = nextCount;
        setCount(nextCount);
      }
    },
    !paused,
    { stopWhenPaused: true, wakeKey: `${text}:${mode}:${fontToken}:${resizeTick}` },
  );

  return (
    <div className="xp xp--type">
      <div
        ref={stageRef}
        className="xp__stage"
        data-type-stage
        onPointerDown={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerMove={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerLeave={() => {
          pointer.current = null;
        }}
        onPointerCancel={() => {
          pointer.current = null;
        }}
      >
        <canvas
          ref={canvas}
          className="dsp"
          role="img"
          data-type-canvas
          aria-label={`Particle typography spelling ${text || 'nothing yet'}. Move the pointer through it to disturb the particles.`}
        />
        <span className="label xp__tag">Experiment 02</span>
        <span className="label xp__hint xp__js-only">
          <span data-type-count>{count ? count.toLocaleString('en-US') : '—'}</span> particles
        </span>
      </div>
      <div className="xp__meta">
        <h3 className="xp__title">Kinetic Type</h3>
        <p className="xp__desc">
          Your words, rebuilt from particles. Type something, choose a force, then move through it.
        </p>
      </div>
      <div className="controls">
        <div className="ctl" style={{ flex: '1 1 200px' }}>
          <label htmlFor="kt-text" className="label">
            <span>Your words</span>
            <span>
              <span data-type-len>{text.length}</span>/18
            </span>
          </label>
          <input
            id="kt-text"
            type="text"
            maxLength={18}
            value={text}
            data-type-text
            onChange={(e) => setText(e.target.value.slice(0, 18))}
          />
        </div>
        <SegmentedControl
          labelId="kt-force"
          label="Force"
          options={FORCES}
          value={mode}
          onChange={setMode}
        />
        <button
          type="button"
          className="ghost-sm"
          data-type-scatter
          aria-disabled={paused || undefined}
          onClick={() => {
            if (!paused) field.current.scatter();
          }}
        >
          Scatter
        </button>
      </div>
    </div>
  );
}
