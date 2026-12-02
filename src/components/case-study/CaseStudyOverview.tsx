// RONIT — Concept D · Case Study Overview & Context (Sections B & C, Ivory band).
import type { CaseStudyRecord } from '@/content/case-studies';

export function CaseStudyOverview({ study }: { study: CaseStudyRecord }) {
  const { overview, projectContext } = study;

  return (
    <section className="cs-sec cs-sec--ivory light" aria-labelledby="cs-overview-h">
      <div className="wrap">
        <div className="cs-head">
          <span className="label cs-head__k">(01) Overview &amp; Context</span>
          <h2 id="cs-overview-h" className="cs-head__title">
            Purpose, audience and digital context.
          </h2>
        </div>

        <div className="cs-overview">
          <div className="cs-overview__cols">
            <div className="cs-block">
              <h3>What it is</h3>
              <p>{overview.whatItIs}</p>
            </div>
            <div className="cs-block">
              <h3>Who it serves</h3>
              <p>{overview.whoItServes}</p>
            </div>
            <div className="cs-block">
              <h3>Verified purpose</h3>
              <p>{overview.purpose}</p>
            </div>
          </div>

          <aside className="cs-context" aria-labelledby="cs-context-h">
            <h3 id="cs-context-h">{projectContext.heading}</h3>
            <p className="cs-context__intro">{projectContext.summary}</p>
            {projectContext.considerations.length > 0 ? (
              <ul className="cs-bullets">
                {projectContext.considerations.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            ) : null}
          </aside>
        </div>
      </div>
    </section>
  );
}
