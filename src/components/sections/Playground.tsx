// RONIT — Concept D · Creative Playground section (#lab, server component hosting code-split SSR canvas islands).
import dynamic from 'next/dynamic';

const GeometryLab = dynamic(() =>
  import('@/components/playground/GeometryLab').then((m) => m.GeometryLab),
);
const KineticType = dynamic(() =>
  import('@/components/playground/KineticType').then((m) => m.KineticType),
);

export function Playground() {
  return (
    <section id="lab" className="lab" aria-labelledby="lab-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="lab-h" className="sec-head__title">
            <span className="mline">
              <span>Because the web should</span>
            </span>
            <span className="mline">
              <span className="dim">never be boring.</span>
            </span>
          </h2>
          <div className="sec-head__aside">
            <span className="label lime-t">(04) Playground</span>
            <p>
              Two small experiments, both written from scratch in code. They&apos;re here to be
              played with.
            </p>
          </div>
        </div>
        <noscript>
          <style>
            {'.lab .controls,.lab .xp__js-only{display:none;}.lab .xp__stage::after{content:"Interactive Canvas 2D experiment — JavaScript disabled";position:absolute;inset:16px;display:flex;align-items:center;justify-content:center;text-align:center;font:400 13px/1.5 var(--font-mono);letter-spacing:.06em;text-transform:uppercase;color:var(--on-ink-subtle);}'}
          </style>
        </noscript>
        <div className="lab__grid">
          <GeometryLab />
          <KineticType />
        </div>
      </div>
    </section>
  );
}
