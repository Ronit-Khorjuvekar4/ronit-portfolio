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
            <span className="label lime-t">(03) Services</span>
            <p>
              Six ways to work together. Select a service to see the tools it usually involves —
              explained in plain words.
            </p>
          </div>
        </div>
        <ServicesExplorer />
      </div>
    </section>
  );
}
