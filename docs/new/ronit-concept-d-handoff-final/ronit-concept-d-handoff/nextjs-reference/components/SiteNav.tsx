'use client';
// RONIT — Concept D · navigation + mobile menu (prototype: js/nav.js).
//  - Hide on scroll: past 520px, a downward scroll of more than 6px adds .is-hidden (.nav__in → translateY(−150%), .55s ease-out).
//    Any upward scroll of more than 6px, or y < 520, shows it again. Never hidden while the menu is open.
//  - Active link: IntersectionObserver, rootMargin "−40% 0px −55% 0px", over #top #work #about #services #lab #contact,
//    only after the visitor's first scroll. Active link gets .is-active (6px lime square scales in).
//  - Mobile menu (Menu button shows ≤699px): dialog with clip-path wipe; focus → Close after 80ms; Esc/Close → focus back
//    to Menu; a link click closes it; page scroll is locked while open (production addition — see README §8).
import { useEffect, useRef, useState } from 'react';
import { MagneticLink } from './ui/MagneticLink';
import { IstClock } from './ui/IstClock';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
] as const;
const MENU = [...LINKS, { id: 'contact', label: "Let's Talk" }] as const;
const OBSERVED = ['top', 'work', 'about', 'services', 'lab', 'contact'];

function Roll({ text }: { text: string }) {
  return <span className="roll"><span>{text}</span><span aria-hidden="true">{text}</span></span>;
}

export function SiteNav() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  // hide on scroll
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setHidden((h) => {
        if (y > 520 && y > lastY + 6 && !h && !openRef.current) return true;
        if ((y < lastY - 6 || y < 520) && h) return false;
        return h;
      });
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // active section (only after the first scroll)
  useEffect(() => {
    let scrolled = false;
    const mark = () => { scrolled = true; };
    window.addEventListener('scroll', mark, { passive: true, once: true });
    const io = new IntersectionObserver((entries) => {
      if (!scrolled) return;
      entries.forEach((en) => { if (en.isIntersecting) setActive(en.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    OBSERVED.forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => { io.disconnect(); window.removeEventListener('scroll', mark); };
  }, []);

  const setMenu = (next: boolean, restoreFocus = false) => {
    setOpen(next);
    document.documentElement.style.overflow = next ? 'hidden' : '';
    if (next) setHidden(false);
    window.setTimeout(() => {
      if (next) closeBtn.current?.focus();
      else if (restoreFocus) openBtn.current?.focus();
    }, 80);
  };
  useEffect(() => () => { document.documentElement.style.overflow = ''; }, []);

  return (
    <>
      <header className={`nav${hidden ? ' is-hidden' : ''}`}>
        <div className="wrap nav__in">
          <a href="#top" className="brand" aria-label="ronit — back to top">ronit<i>.</i></a>
          <nav aria-label="Primary" className="nav__bar">
            {LINKS.map((l) => (
              <a key={l.id} href={`#${l.id}`} className={`nav__link${active === l.id ? ' is-active' : ''}`}>
                <span className="dot" aria-hidden="true" /><Roll text={l.label} />
              </a>
            ))}
            <MagneticLink href="#contact" className="btn btn--lime nav__cta">Let&apos;s Talk <span className="arr" aria-hidden="true">→</span></MagneticLink>
            <button ref={openBtn} type="button" className="nav__menu" aria-expanded={open} aria-controls="d-menu" onClick={() => setMenu(true)}>
              <span className="burger" aria-hidden="true"><i /><i /></span>Menu
            </button>
          </nav>
        </div>
      </header>

      <div id="d-menu" className={`menu${open ? ' is-open' : ''}`} role="dialog" aria-modal="true" aria-label="Site menu"
        onKeyDown={(e) => { if (e.key === 'Escape') setMenu(false, true); }}>
        <div className="menu__top">
          <span className="brand">ronit<i>.</i></span>
          <button ref={closeBtn} type="button" className="menu__close" onClick={() => setMenu(false, true)}>Close <span aria-hidden="true">✕</span></button>
        </div>
        <ul className="menu__list">
          {MENU.map((l, i) => (
            <li key={l.id}>
              <a href={`#${l.id}`} className="menu__item" onClick={() => setMenu(false)}>
                <span className="label">{String(i + 1).padStart(2, '0')}</span><Roll text={l.label} />
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <span className="label subtle">Start a project</span>
          <a href="mailto:ronit.khorjuvekar04@gmail.com">ronit.khorjuvekar04@gmail.com</a>
          <span className="label subtle">Mumbai, India · <IstClock /> IST</span>
        </div>
      </div>
    </>
  );
}
