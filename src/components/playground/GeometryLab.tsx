'use client';
// RONIT — Concept D · Playground · Experiment 01 — Geometry Lab.
// Reuses lib/ribbon.ts with interactive Form, Twist (0–8 half-turns), Width (10–90), Reset controls.
import { useEffect, useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import {
  FORMS,
  PRESETS,
  createRotation,
  drawRibbon,
  type RibbonBuffers,
  type RibbonForm,
} from '@/lib/ribbon';
import { RangeControl, SegmentedControl } from './ExperimentControls';

const FORM_OPTIONS = Object.keys(FORMS) as readonly RibbonForm[];
const DEFAULTS = { form: 'Cinquefoil' as RibbonForm, twist: 4, width: 45 };

export function GeometryLab() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const rot = useRef(createRotation(0.4, 0.2));
  const buf = useRef<RibbonBuffers>({});

  const [form, setForm] = useState<RibbonForm>(DEFAULTS.form);
  const [twist, setTwist] = useState(DEFAULTS.twist);
  const [width, setWidth] = useState(DEFAULTS.width);
  const [resizeTick, setResizeTick] = useState(0);

  const { paused } = useMotion();
  const wakeKey = `${form}:${twist}:${width}:${resizeTick}`;

  const wake = useAnimationLoop(
    canvas,
    (_dt, t, running) => {
      const [p, q] = FORMS[form];
      const small = window.innerWidth < 700;
      const params = {
        ...PRESETS.lab,
        ...(small ? PRESETS.labSmall : {}),
        p,
        q,
        twist,
        width: width / 100,
      };
      drawRibbon(canvas.current, params, rot.current, pointer.current, running, t, buf.current);
    },
    !paused,
    { stopWhenPaused: true, wakeKey },
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      setResizeTick((k) => k + 1);
    });
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const [p, q] = FORMS[form];

  const handleReset = () => {
    setForm(DEFAULTS.form);
    setTwist(DEFAULTS.twist);
    setWidth(DEFAULTS.width);
  };

  return (
    <div className="xp xp--geo">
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
