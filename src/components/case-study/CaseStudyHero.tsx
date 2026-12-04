// RONIT — Concept D · Case Study Hero (Section A): brand-themed header, metadata facts, and desktop/mobile device previews.
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { MagneticLink } from '@/components/ui/MagneticLink';
import type { CaseStudyRecord } from '@/content/case-studies';

interface CaseStudyHeroProps {
  study: CaseStudyRecord;
  publishedTotal: number;
}

export function CaseStudyHero({ study, publishedTotal }: CaseStudyHeroProps) {
  const { brandColors: c, screenshots } = study;
  const heroVars = {
    '--cs-bg': c.bg,
    '--cs-fg': c.fg,
    '--cs-accent': c.accent,
    '--cs-muted': c.muted,
    '--cs-line': c.line,
    '--cs-btn-bg': c.btnSolidBg,
    '--cs-btn-fg': c.btnSolidFg,
  } as CSSProperties;

  return (
    <section className="cs-hero" style={heroVars} aria-labelledby="cs-hero-h">
      <div className="wrap">
        <div className="cs-crumb">
          <Link href="/#work" prefetch={false} className="cs-back">
            <span aria-hidden="true">←</span> Back to Selected Work
          </Link>
          <div className="cs-crumb__meta">
            <nav className="cs-crumb__trail" aria-label="Breadcrumb">
              <Link href="/" prefetch={false}>Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{study.title}</span>
            </nav>
            <span>
              <b>{study.projectNumber}</b> / {String(publishedTotal).padStart(2, '0')} · Case Study
            </span>
            <span>{study.category}</span>
            <span>{study.domain}</span>
          </div>
        </div>

        <div className="cs-hero__grid">
          <div className="cs-hero__main">
            <h1 id="cs-hero-h" className="cs-title">
              {study.title}
            </h1>
            <p className="cs-lead">{study.summary}</p>
            <div className="cs-actions">
              {study.liveUrl ? (
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-btn cs-btn--solid"
                >
                  Visit Live Website
                  <span className="sr"> ({study.title}, opens in a new tab)</span>
                  <span className="arr" aria-hidden="true">
                    ↗
                  </span>
                </a>
              ) : null}
              <MagneticLink href="/#contact" prefetch={false} className="cs-btn cs-btn--outline">
                Let&apos;s Connect{' '}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </MagneticLink>
            </div>
          </div>

          <dl className="cs-hero__facts">
            <div className="cs-fact">
              <dt>Industry</dt>
              <dd>{study.industry}</dd>
            </div>
            <div className="cs-fact">
              <dt>Project Type</dt>
              <dd>{study.projectType}</dd>
            </div>
            <div className="cs-fact">
              <dt>Domain</dt>
              <dd>{study.domain}</dd>
            </div>
          </dl>
        </div>

        {screenshots.desktop ? (
          <div className={screenshots.mobile ? 'cs-stage' : 'cs-stage cs-stage--single'}>
            <div className="cs-browser">
              <div className="cs-browser__bar">
                <span className="browser__dots" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="cs-browser__url">{study.domain}</span>
              </div>
              <div className="cs-browser__img">
                <Image
                  src={screenshots.desktop.src}
                  alt={screenshots.desktop.alt}
                  fill
                  priority
                  sizes="(min-width: 1100px) 980px, (min-width: 700px) 68vw, 360px"
                />
              </div>
            </div>
            {screenshots.mobile ? (
              <div className="cs-phone">
                <Image
                  src={screenshots.mobile.src}
                  alt={screenshots.mobile.alt}
                  width={screenshots.mobile.width}
                  height={screenshots.mobile.height}
                  sizes="(min-width: 1100px) 272px, (min-width: 700px) 22vw, 190px"
                />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}
