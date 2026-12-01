// RONIT — Concept D · Case Study Role & Capabilities (Sections D & F, Ink band).
import type { CaseStudyRecord } from '@/content/case-studies';

export function CaseStudyCapabilities({ study }: { study: CaseStudyRecord }) {
  const { confirmedRole, verifiedFeatures, confirmedTechnologies } = study;

  return (
    <section className="cs-sec cs-sec--ink" aria-labelledby="cs-cap-h">
      <div className="wrap">
        <div className="cs-head">
          <span className="label lime-t cs-head__k">(02) Role &amp; Capabilities</span>
          <h2 id="cs-cap-h" className="cs-head__title">
            Observable functionality and transparent scope.
          </h2>
        </div>

        <div className="cs-cap">
          <aside className="cs-role" aria-labelledby="cs-role-h">
            <div className="cs-role__box">
              <span id="cs-role-h" className="label lime-t">
                Attribution &amp; Approach
              </span>
              <p>{confirmedRole.summary}</p>
              {confirmedRole.portfolioFocus ? (
                <div className="cs-role__focus">
                  <span className="label">Portfolio record</span>
                  <strong>{confirmedRole.portfolioFocus}</strong>
                </div>
              ) : null}
              <p className="cs-role__note">{confirmedRole.verificationNote}</p>
              {confirmedTechnologies && confirmedTechnologies.length > 0 ? (
                <div className="cs-tech">
                  <span className="label">Confirmed implementation details</span>
                  <ul>
                    {confirmedTechnologies.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </aside>

          <div className="cs-feat-list">
            <span className="label" style={{ display: 'block', marginBottom: '8px', color: 'var(--on-ink-subtle)' }}>
              Publicly observable capabilities on live website
            </span>
            <ol>
              {verifiedFeatures.observable.map((item) => (
                <li key={item.code} className="cs-feat" data-cs-reveal>
                  <span className="label cs-feat__n">{item.code}</span>
                  <div className="cs-feat__body">
                    <h3>{item.title}</h3>
                    <p>{item.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
