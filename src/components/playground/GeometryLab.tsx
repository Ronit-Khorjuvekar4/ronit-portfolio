'use client';
// RONIT — Concept D · Playground · Experiment 01 — Geometry Lab.
// Defers importing ribbon.ts until #lab approaches viewport or user interacts with controls/stage.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import type { RibbonBuffers, RibbonForm } from '@/lib/ribbon';
import { RangeControl, SegmentedControl } from './ExperimentControls';

const FORM_TUPLES: Record<RibbonForm, readonly [number, number]> = {
  Trefoil: [2, 3],
  Cinquefoil: [2, 5],
  Lattice: [3, 5],
};
const FORM_OPTIONS = Object.keys(FORM_TUPLES) as readonly RibbonForm[];
const DEFAULTS = { form: 'Cinquefoil' as RibbonForm, twist: 4, width: 45 };

type RibbonModule = typeof import('@/lib/ribbon');

export function GeometryLab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const rot = useRef({ ax: 0.4, ay: 0.2, spin: 0.2 });
  const buf = useRef<RibbonBuffers>({});
  const ribbonRef = useRef<RibbonModule | null>(null);
  const loadingRef = useRef(false);

  const [form, setForm] = useState<RibbonForm>(DEFAULTS.form);
  const [twist, setTwist] = useState(DEFAULTS.twist);
  const [width, setWidth] = useState(DEFAULTS.width);
  const [engineReady, setEngineReady] = useState(false);
  const [resizeTick, setResizeTick] = useState(0);

  const { paused } = useMotion();
  const wakeKey = `${form}:${twist}:${width}:${resizeTick}:${engineReady ? 1 : 0}`;

  const wake = useAnimationLoop(
    canvas,
    (_dt, t, running) => {
      const mod = ribbonRef.current;
      if (!mod) return;
      const [p, q] = mod.FORMS[form];
      const small = window.innerWidth < 700;
      const params = {
        ...mod.PRESETS.lab,
        ...(small ? mod.PRESETS.labSmall : {}),
        p,
        q,
        twist,
        width: width / 100,
      };
      mod.drawRibbon(canvas.current, params, rot.current, pointer.current, running, t, buf.current);
    },
    !paused && engineReady,
    { stopWhenPaused: true, wakeKey },
  );

  const ensureEngine = useCallback(() => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    void import('@/lib/ribbon').then((mod) => {
      ribbonRef.current = mod;
      setEngineReady(true);
      wake();
    });
  }, [wake]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => setResizeTick((k) => k + 1))
        : null;
    ro?.observe(stage);

    if (window.location.hash.toLowerCase() === '#lab' || typeof IntersectionObserver === 'undefined') {
      ensureEngine();
      return () => ro?.disconnect();
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          io.disconnect();
          ensureEngine();
        }
      },
      { rootMargin: '600px 0px' },
    );
    io.observe(stage);
    window.addEventListener('hashchange', ensureEngine, { once: true });

    return () => {
      io.disconnect();
      window.removeEventListener('hashchange', ensureEngine);
      ro?.disconnect();
    };
  }, [ensureEngine]);

  const [p, q] = FORM_TUPLES[form];

  const handleReset = () => {
    ensureEngine();
    setForm(DEFAULTS.form);
    setTwist(DEFAULTS.twist);
    setWidth(DEFAULTS.width);
  };

  return (
    <div className="xp xp--geo" onFocusCapture={ensureEngine} onPointerDownCapture={ensureEngine}>
      <div
        ref={stageRef}
        className="xp__stage"
        data-geo-stage
        onPointerDown={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
          if (paused) wake();
        }}
        onPointerMove={(e) => {
          pointer.current = { x: e.clientX, y: e.clientY };
          if (paused) wake();
        }}
        onPointerLeave={() => {
          pointer.current = null;
          if (paused) wake();
        }}
        onPointerCancel={() => {
          pointer.current = null;
          if (paused) wake();
        }}
      >
        <canvas
          ref={canvas}
          role="img"
          data-geo-canvas
          aria-label={`Interactive ribbon sculpture in ${form} form, twist ${twist}, width ${width}. Use the controls below to adjust it.`}
        />
        <span className="label xp__tag">Experiment 01</span>
        <span className="label xp__hint xp__js-only" data-geo-readout>
          {form} ({p},{q}) · twist {twist}
        </span>
      </div>
      <div className="xp__meta">
        <h3 className="xp__title">Geometry Lab</h3>
        <p className="xp__desc">
          The hero sculpture, opened up. Change its form, twist and width, then push it around with
          your cursor or finger.
        </p>
      </div>
      <div className="controls">
        <SegmentedControl
          labelId="geo-form"
          label="Form"
          options={FORM_OPTIONS}
          value={form}
          onChange={setForm}
        />
        <RangeControl
          id="geo-tw"
          label="Twist"
          min={0}
          max={8}
          step={1}
          value={twist}
          onChange={setTwist}
        />
        <RangeControl
          id="geo-wd"
          label="Width"
          min={10}
          max={90}
          step={5}
          value={width}
          onChange={setWidth}
        />
        <button type="button" className="ghost-sm" data-geo-reset onClick={handleReset}>
          Reset
        </button>
      </div>
    </div>
  );
}
