// RONIT — Concept D · Next Published Project bridge (Section I, Ink raised band).
import Image from 'next/image';
import Link from 'next/link';
import type { CaseStudyRecord } from '@/content/case-studies';

export function CaseStudyNext({ nextStudy }: { nextStudy: CaseStudyRecord | null }) {
  if (!nextStudy || !nextStudy.caseStudyUrl) {
    return null;
  }

  return (
    <section className="cs-next" aria-labelledby="cs-next-h">
      <div className="wrap cs-next__grid">
        <div className="cs-next__meta">
          <div className="cs-next__eyebrow">
            <span
              className="cs-next__swatch"
              style={{ background: nextStudy.brandColors.bg }}
              aria-hidden="true"
            />
            <span className="label lime-t">
              Next Case Study · {nextStudy.projectNumber} — {nextStudy.category}
            </span>
          </div>
          <h2 id="cs-next-h" className="cs-next__title">
            {nextStudy.title}
          </h2>
          <p className="cs-next__desc">{nextStudy.summary}</p>
          <div className="cs-next__btns">
            <Link href={nextStudy.caseStudyUrl} className="btn btn--lime">
              View Next Case Study{' '}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </Link>
            <Link href="/#work" prefetch={false} className="btn btn--ghost">
              All Projects
            </Link>
          </div>
        </div>

        {nextStudy.screenshots.desktop ? (
          <Link
            href={nextStudy.caseStudyUrl}
            className="cs-next__preview"
            aria-label={`Open ${nextStudy.title} case study`}
          >
            <div className="cs-next__preview-img">
              <Image
                src={nextStudy.screenshots.desktop.src}
                alt={nextStudy.screenshots.desktop.alt}
                width={nextStudy.screenshots.desktop.width}
                height={nextStudy.screenshots.desktop.height}
                sizes="(min-width: 1100px) 640px, 94vw"
              />
            </div>
          </Link>
        ) : null}
      </div>
    </section>
  );
}
