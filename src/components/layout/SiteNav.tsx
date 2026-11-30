'use client';
// RONIT — Concept D · navigation + mobile menu (prototype: js/nav.js).
//  - Hide on scroll: past 520px, a downward scroll of more than 6px adds .is-hidden (.nav__in -> translateY(-150%), .55s ease-out).
//    Any upward scroll of more than 6px, or y < 520, shows it again. Never hidden while the menu is open.
//  - Active link: IntersectionObserver, rootMargin "-40% 0px -55% 0px", over #top #work #about #services #lab #contact,
//    only after the visitor's first scroll. Active link gets .is-active (6px lime square scales in).
//  - Mobile menu (Menu button shows <=699px): dialog with clip-path wipe; focus -> Close after 80ms; Esc/Close -> focus back
//    to Menu; a link click closes it; page scroll is locked while open.
import { useCallback, useEffect, useRef, useState } from 'react';
import { IstClock } from '@/components/ui/IstClock';
import { MagneticLink } from '@/components/ui/MagneticLink';

const LINKS = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
] as const;

const MENU = [...LINKS, { id: 'contact', label: "Let's Talk" }] as const;
const OBSERVED = ['top', 'work', 'about', 'services', 'lab', 'contact'];

function Roll({ text }: { text: string }) {
  return (
    <span className="roll">
      <span>{text}</span>
      <span aria-hidden="true">{text}</span>
    </span>
  );
}

export function SiteNav() {
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const openBtn = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const openRef = useRef(open);
  const focusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Hide on downward scroll past 520px; reveal on upward scroll or above 520px.
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      const prevY = lastY;
      lastY = y;
      setHidden((prev) => {
        if (y > 520 && y > prevY + 6 && !prev && !openRef.current) return true;
        if ((y < prevY - 6 || y < 520) && prev) return false;
        return prev;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Active section indicator (only starts after the visitor's first scroll).
  useEffect(() => {
    let scrolled = false;
    const mark = () => {
      scrolled = true;
    };
    window.addEventListener('scroll', mark, { passive: true, once: true });
    const io = new IntersectionObserver(
      (entries) => {
        if (!scrolled) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-40% 0px -55% 0px' },
    );
    OBSERVED.forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', mark);
    };
  }, []);

  const setMenu = useCallback((next: boolean, restoreFocus = false) => {
    openRef.current = next;
    setOpen(next);
    document.documentElement.style.overflow = next ? 'hidden' : '';
    if (next) setHidden(false);
    if (focusTimerRef.current !== null) {
      window.clearTimeout(focusTimerRef.current);
    }
    focusTimerRef.current = window.setTimeout(() => {
      focusTimerRef.current = null;
      if (next) closeBtn.current?.focus();
      else if (restoreFocus) openBtn.current?.focus();
    }, 80);
  }, []);

  // Escape-to-close and Tab focus trapping while the modal menu is open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenu(false, true);
        return;
      }
      if (e.key === 'Tab' && menuRef.current) {
        const focusables = Array.from(
          menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setMenu]);

  useEffect(() => {
    return () => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      document.documentElement.style.overflow = '';
    };
  }, []);

  return (
    <>
      <header className={`nav${hidden ? ' is-hidden' : ''}`}>
        <div className="wrap nav__in">
          <a href="#top" className="brand" aria-label="ronit — back to top">
            ronit<i>.</i>
          </a>
          <nav aria-label="Primary" className="nav__bar">
            {LINKS.map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                className={`nav__link${active === l.id ? ' is-active' : ''}`}
              >
                <span className="dot" aria-hidden="true" />
                <Roll text={l.label} />
              </a>
            ))}
            <MagneticLink href="#contact" className="btn btn--lime nav__cta">
              Let&apos;s Talk{' '}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </MagneticLink>
            <button
              ref={openBtn}
              type="button"
              className="nav__menu"
              aria-expanded={open}
              aria-controls="d-menu"
              onClick={() => setMenu(true)}
            >
              <span className="burger" aria-hidden="true">
                <i />
                <i />
              </span>
              Menu
            </button>
          </nav>
        </div>
      </header>

      <div
        ref={menuRef}
        id="d-menu"
        className={`menu${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-hidden={!open}
        aria-label="Site menu"
      >
        <div className="menu__top">
          <span className="brand">
            ronit<i>.</i>
          </span>
          <button
            ref={closeBtn}
            type="button"
            className="menu__close"
            onClick={() => setMenu(false, true)}
          >
            Close <span aria-hidden="true">✕</span>
          </button>
        </div>
        <ul className="menu__list">
          {MENU.map((l, i) => (
            <li key={l.id}>
              <a
                href={`#${l.id}`}
                className="menu__item"
                onClick={() => setMenu(false)}
              >
                <span className="label">{String(i + 1).padStart(2, '0')}</span>
                <Roll text={l.label} />
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <span className="label subtle">Start a project</span>
          <a href="mailto:ronit.khorjuvekar04@gmail.com">
            ronit.khorjuvekar04@gmail.com
          </a>
          <span className="label subtle">
            Mumbai, India · <IstClock /> IST
          </span>
        </div>
      </div>
    </>
  );
}
