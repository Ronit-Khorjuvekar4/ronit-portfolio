'use client';
// RONIT — Concept D · Playground · Experiment 02 — Kinetic Typography (particle text).
// Defers ParticleText engine, computed-style reads, and offscreen font sampling until #lab approaches viewport or is interacted with.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Pointer } from '@/lib/canvas';
import { useAnimationLoop, useMotion } from '@/lib/motion';
import type { Force, ParticleText } from '@/lib/particles';
import { SegmentedControl } from './ExperimentControls';

const FORCES: readonly Force[] = ['Repel', 'Attract', 'Swirl'];
const DEFAULT_TEXT = 'Built different';
const DEFAULT_FAMILY = '"Space Grotesk", "Helvetica Neue", Arial, sans-serif';

export function KineticType() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<Pointer | null>(null);
  const fieldRef = useRef<ParticleText | null>(null);
  const engineLoadedRef = useRef(false);
  const fontsReady = useRef(false);
  const family = useRef(DEFAULT_FAMILY);
  const lastCountRef = useRef(0);

  const [text, setText] = useState(DEFAULT_TEXT);
  const [mode, setMode] = useState<Force>('Repel');
  const [count, setCount] = useState(0);
  const [fontToken, setFontToken] = useState(0);
  const [engineReady, setEngineReady] = useState(false);
  const [resizeTick, setResizeTick] = useState(0);

  const { paused, reduced } = useMotion();
  const settle = paused || reduced;

  const wake = useAnimationLoop(
    canvas,
    (_dt, _t, running) => {
      const field = fieldRef.current;
      if (!field) return;
      const nextCount = field.draw(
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
    !paused && engineReady,
    { stopWhenPaused: true, wakeKey: `${text}:${mode}:${fontToken}:${resizeTick}:${engineReady ? 1 : 0}` },
  );

  const ensureEngine = useCallback(() => {
    if (engineLoadedRef.current) return;
    engineLoadedRef.current = true;

    void import('@/lib/particles').then(({ ParticleText: ParticleTextImpl }) => {
      fieldRef.current = new ParticleTextImpl();
      if (canvas.current) {
        const resolved = getComputedStyle(canvas.current).fontFamily.trim();
        if (resolved) family.current = resolved;
      }
      setEngineReady(true);

      const finishFont = () => {
        fontsReady.current = true;
        setFontToken((n) => n + 1);
      };
      if (document.fonts?.load) {
        document.fonts.load(`700 100px ${family.current}`).then(finishFont, finishFont);
      } else {
        finishFont();
      }
      wake();
    });
  }, [wake]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const hash = window.location.hash.toLowerCase();
    if (hash === '#lab' || typeof IntersectionObserver === 'undefined') {
      ensureEngine();
    } else {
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
      const onHash = () => ensureEngine();
      window.addEventListener('hashchange', onHash, { once: true });
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => setResizeTick((k) => k + 1))
          : null;
      ro?.observe(stage);
      return () => {
        io.disconnect();
        window.removeEventListener('hashchange', onHash);
        ro?.disconnect();
      };
    }

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => setResizeTick((k) => k + 1))
        : null;
    ro?.observe(stage);
    return () => ro?.disconnect();
  }, [ensureEngine]);

  return (
    <div className="xp xp--type" onFocusCapture={ensureEngine} onPointerDownCapture={ensureEngine}>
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
            onChange={(e) => {
              ensureEngine();
              setText(e.target.value.slice(0, 18));
            }}
          />
        </div>
        <SegmentedControl
          labelId="kt-force"
          label="Force"
          options={FORCES}
          value={mode}
          onChange={(next) => {
            ensureEngine();
            setMode(next);
          }}
        />
        <button
          type="button"
          className="ghost-sm"
          data-type-scatter
          aria-disabled={paused || undefined}
          onClick={() => {
            ensureEngine();
            if (!paused) fieldRef.current?.scatter();
          }}
        >
          Scatter
        </button>
      </div>
    </div>
  );
}
