// RONIT — Concept D · Process section (#process, ivory band).
import dynamic from 'next/dynamic';
import { processContent } from '@/content/process';

const ProcessTrack = dynamic(() =>
  import('@/components/process/ProcessTrack').then((m) => m.ProcessTrack),
);

export function Process() {
  return (
    <section id="process" className="proc light" aria-labelledby="proc-h">
      <div className="wrap">
        <div className="rail-head">
          <span className="label">{processContent.sectionLabel}</span>
          <h2 id="proc-h">
            <span className="mline">
              <span>{processContent.heading.line1}</span>
            </span>
            <span className="mline">
              <span>
                <b>{processContent.heading.line2Bold}</b>
              </span>
            </span>
          </h2>
        </div>
        <ProcessTrack stages={processContent.stages} />
      </div>
    </section>
  );
}
