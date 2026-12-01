// RONIT — Concept D · Case Study Outcomes (Section G — rendered ONLY when verified evidence exists).
import type { CaseStudyRecord } from '@/content/case-studies';

export function CaseStudyOutcomes({ study }: { study: CaseStudyRecord }) {
  if (!study.verifiedOutcomes || study.verifiedOutcomes.length === 0) {
    return null;
  }

  return (
    <section className="cs-sec cs-sec--ivory light" aria-labelledby="cs-outcomes-h">
      <div className="wrap">
        <div className="cs-head">
          <span className="label cs-head__k">(04) Verified Outcomes</span>
          <h2 id="cs-outcomes-h" className="cs-head__title">
            Measured results.
          </h2>
        </div>
        <ul className="cs-bullets" style={{ marginTop: '36px' }}>
          {study.verifiedOutcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
