// RONIT — Concept D · Services section (server component; interactive row/canvas explorer is code-split with SSR intact).
import dynamic from 'next/dynamic';

const ServicesExplorer = dynamic(() =>
  import('@/components/services/ServicesExplorer').then((m) => m.ServicesExplorer),
);

export function Services() {
  return (
    <section id="services" className="svc" aria-labelledby="svc-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="svc-h" className="sec-head__title">
            <span className="mline">
              <span>Good ideas deserve</span>
            </span>
            <span className="mline">
              <span className="dim">great websites.</span>
            </span>
          </h2>
          <div className="sec-head__aside">
            <span className="label lime-t">(03) Expertise</span>
            <p>
              Six areas of technical focus. Select a discipline to inspect the stack behind it —
              explained in plain words.
            </p>
          </div>
        </div>
        <ServicesExplorer />
      </div>
    </section>
  );
}
