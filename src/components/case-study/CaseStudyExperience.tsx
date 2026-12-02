// RONIT — Concept D · Case Study Website Experience Gallery (Section E, Surface #222420 band).
import Image from 'next/image';
import type { CaseStudyRecord } from '@/content/case-studies';

export function CaseStudyExperience({ study }: { study: CaseStudyRecord }) {
  const { screenshots, verifiedFeatures } = study;

  return (
    <section className="cs-sec cs-sec--surface" aria-labelledby="cs-exp-h">
      <div className="wrap">
        <div className="cs-head">
          <span className="label lime-t cs-head__k">(03) Website Experience</span>
          <h2 id="cs-exp-h" className="cs-head__title">
            Real views across screens and full scroll.
          </h2>
        </div>

        <div className="cs-exp">
          {screenshots.desktop || screenshots.mobile ? (
            <div className="cs-exp__pair">
              {screenshots.desktop ? (
                <figure className="cs-shot cs-shot--desk" data-cs-reveal>
                  <div className="cs-shot__frame">
                    <Image
                      src={screenshots.desktop.src}
                      alt={screenshots.desktop.alt}
                      width={screenshots.desktop.width}
                      height={screenshots.desktop.height}
                      sizes="(min-width: 1100px) 840px, 94vw"
                    />
                  </div>
                  <figcaption className="cs-shot__cap">{screenshots.desktop.caption}</figcaption>
                </figure>
              ) : null}

              {screenshots.mobile ? (
                <figure className="cs-shot cs-shot--mob" data-cs-reveal>
                  <div className="cs-shot__frame">
                    <Image
                      src={screenshots.mobile.src}
                      alt={screenshots.mobile.alt}
                      width={screenshots.mobile.width}
                      height={screenshots.mobile.height}
                      sizes="(min-width: 1100px) 310px, (min-width: 700px) 240px, 190px"
                    />
                  </div>
                  <figcaption className="cs-shot__cap">{screenshots.mobile.caption}</figcaption>
                </figure>
              ) : null}
            </div>
          ) : null}

          {screenshots.scroll ? (
            <div className="cs-scroll">
              <div className="cs-scroll__media" data-cs-reveal>
                <Image
                  src={screenshots.scroll.src}
                  alt={screenshots.scroll.alt}
                  width={screenshots.scroll.width}
                  height={screenshots.scroll.height}
                  sizes="(min-width: 1100px) 840px, 94vw"
                />
              </div>

              <div className="cs-scroll__notes">
                <span className="label lime-t">Full-Page Architecture</span>
                <h3>Section-by-section page flow</h3>
                <p>{screenshots.scroll.caption}</p>
                {verifiedFeatures.scrollHighlights.length > 0 ? (
                  <ol className="cs-steps">
                    {verifiedFeatures.scrollHighlights.map((item) => (
                      <li key={item.step}>
                        <span className="label lime-t">{item.step}</span>
                        <div>
                          <strong>{item.label}</strong>
                          <span className="note">{item.note}</span>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : null}
              </div>
            </div>
          ) : null}

          {screenshots.sections && screenshots.sections.length > 0 ? (
            <div>
              <div className="cs-modules__head">
                <span className="label lime-t">Module Breakdown</span>
                <h3>Key homepage sections in detail</h3>
              </div>
              <div className="cs-modules__grid">
                {screenshots.sections.map((section) => (
                  <figure key={section.src} className="cs-mod" data-cs-reveal>
                    <div className="cs-mod__frame">
                      <Image
                        src={section.src}
                        alt={section.alt}
                        width={section.width}
                        height={section.height}
                        sizes="(min-width: 700px) 46vw, 94vw"
                      />
                    </div>
                    <figcaption>
                      <span className="label cs-mod__label">{section.label}</span>
                      <p className="cs-mod__cap">{section.caption}</p>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
