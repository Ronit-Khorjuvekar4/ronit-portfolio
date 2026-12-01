// RONIT — Concept D · Selected Work project card (server component — renders fully without JavaScript).
// Case Study CTA is rendered only when caseStudyUrl exists (no href="#" placeholders).
import Link from 'next/link';
import type { Project } from '@/content/projects';
import { DeviceFrame } from './DeviceFrame';

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <article
      className={`scard scard--${p.theme}`}
      aria-labelledby={`w${p.index}-t`}
      data-card
    >
      <div className="scard__shade" aria-hidden="true" data-shade />
      <header className="scard__top">
        <div className="scard__meta">
          <span className="scard__count">
            <b>{p.index}</b> / 05
          </span>
          <span className="scard__cat">{p.category}</span>
        </div>
        <span className="scard__domain">{p.domain}</span>
      </header>
      <div className="scard__text">
        <div className="scard__intro">
          <h3 id={`w${p.index}-t`} className="scard__title">
            {p.title}
          </h3>
          <p className="scard__desc">{p.description}</p>
        </div>
        <div className="scard__foot">
          <div>
            <span className="scard__label">{p.chipsLabel}</span>
            <ul className="chips">
              {p.chips.map((c) => (
                <li key={c} className="chip">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div className="scard__ctas">
            {p.caseStudyUrl ? (
              <Link className="sbtn sbtn--solid" href={p.caseStudyUrl}>
                View Case Study{' '}
                <span className="arr" aria-hidden="true">
                  →
                </span>
              </Link>
            ) : null}
            {p.liveUrl ? (
              <a
                className="sbtn sbtn--line"
                href={p.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Visit Live Website
                <span className="sr"> ({p.title}, opens in a new tab)</span>
                <span className="arr" aria-hidden="true">
                  ↗
                </span>
              </a>
            ) : (
              <span className="sbtn sbtn--line" aria-disabled="true">
                Live website — URL pending
              </span>
            )}
          </div>
        </div>
      </div>
      <DeviceFrame
        title={p.title}
        domain={p.domain}
        scroll={p.scroll}
        mobile={p.mobile}
        scrollAlt={p.scrollAlt}
        mobileAlt={p.mobileAlt}
      />
    </article>
  );
}
