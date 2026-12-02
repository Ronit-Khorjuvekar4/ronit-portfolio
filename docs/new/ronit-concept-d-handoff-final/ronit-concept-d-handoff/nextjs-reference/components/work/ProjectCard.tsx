// RONIT — Concept D · one project card (server component — renders fully without JavaScript).
// Classes come from concept-d-work.css. Images: next/image with `fill` — the parents (.scard__view, .scard__phone) are
// already positioned, and the CSS keeps object-fit/object-position (incl. the 7s hover-scroll transition).
import Image from 'next/image';
import type { Project } from '@/content/projects';

export function ProjectCard({ project: p }: { project: Project }) {
  return (
    <article className={`scard scard--${p.theme}`} aria-labelledby={`w${p.index}-t`} data-card>
      <div className="scard__shade" aria-hidden="true" data-shade />
      <header className="scard__top">
        <div className="scard__meta">
          <span className="scard__count"><b>{p.index}</b> / 05</span>
          <span className="scard__cat">{p.category}</span>
        </div>
        <span className="scard__domain">{p.domain}</span>
      </header>
      <div className="scard__text">
        <div className="scard__intro">
          <h3 id={`w${p.index}-t`} className="scard__title">{p.title}</h3>
          <p className="scard__desc">{p.description}</p>
        </div>
        <div className="scard__foot">
          <div>
            <span className="scard__label">{p.chipsLabel}</span>
            <ul className="chips">{p.chips.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
          </div>
          <div className="scard__ctas">
            <a className="sbtn sbtn--solid" href={p.caseStudyUrl ?? '#'}>View Case Study <span className="arr" aria-hidden="true">→</span></a>
            {p.liveUrl
              ? <a className="sbtn sbtn--line" href={p.liveUrl} target="_blank" rel="noopener">Visit Live Website <span className="arr" aria-hidden="true">↗</span></a>
              : <span className="sbtn sbtn--line" aria-disabled="true">Live website — URL pending</span>}
          </div>
        </div>
      </div>
      <div className="scard__media">
        <div className="scard__browser">
          <div className="scard__bar">
            <span className="browser__dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="scard__url">{p.domain}</span>
          </div>
          <div className="scard__view">
            {p.scroll
              ? <Image className="scrolls" src={p.scroll} alt={p.scrollAlt ?? ''} fill sizes="(min-width: 1100px) 900px, (min-width: 700px) 85vw, 90vw" />
              : <div className="ph"><span className="label">Screenshot pending</span><strong>{p.title}</strong><span className="label">Desktop capture · 1440 × 900</span></div>}
          </div>
        </div>
        <div className="scard__phone">
          {p.mobile
            ? <Image src={p.mobile} alt={p.mobileAlt ?? ''} fill sizes="(min-width: 1100px) 300px, 40vw" />
            : <div className="ph"><span className="label">Pending</span><span className="label">390 × 844</span></div>}
        </div>
        {p.scroll && <span className="scard__hint" aria-hidden="true">Hover to scroll the live capture</span>}
      </div>
    </article>
  );
}
