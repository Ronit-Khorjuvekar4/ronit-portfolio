// RONIT — Concept D · Hero (server component; the sculpture, pause button, clock and magnetic CTAs are client islands).
// Markup is a 1:1 port of prototype/index.html <section id="top">. Every [data-knock] element dims the sculpture behind it.
import { IstClock } from '@/components/ui/IstClock';
import { MagneticLink } from '@/components/ui/MagneticLink';
import { HERO_FORM } from '@/lib/ribbon';
import { HeroPauseButton } from './HeroSculpture';
import { HeroSculptureLazy } from './HeroSculptureLazy';

export function Hero() {
  return (
    <section id="top" className="hero" aria-label="Introduction">
      <HeroSculptureLazy />
      <div className="wrap hero__body">
        <div className="hero__id" data-knock="1">
          <p className="hero__name">Ronit Khorjuvekar</p>
          <p className="hero__role">Creative Full-Stack Developer</p>
          <div className="hero__facts label">
            <span>4+ years of software development</span>
            <span>
              Mumbai, India · <IstClock /> IST
            </span>
            <span>
              <span className="on">●</span> Available for freelance projects
            </span>
          </div>
        </div>
        <div className="hero__fig label" data-knock="1">
          <span>Fig. 01 — {HERO_FORM} ribbon</span>
          <span>Generated live in code</span>
          <HeroPauseButton />
        </div>
        <h1 className="hero__title">
          <span className="ln">
            <span data-knock="1" style={{ animationDelay: '.15s' }}>
              I build
            </span>
          </span>
          <span className="ln ln--r">
            <span data-knock="1" style={{ animationDelay: '.28s' }}>
              websites
            </span>
          </span>
          <span className="ln">
            <span data-knock="1" style={{ animationDelay: '.41s' }}>
              with <span className="hl">character</span>.
            </span>
          </span>
        </h1>
        <div className="hero__foot">
          <p className="hero__lead">
            Creative full-stack developer building distinctive websites,
            powerful web applications and intelligent automations for ambitious
            businesses.
          </p>
          <div className="hero__ctas">
            <MagneticLink href="#work" className="btn btn--lime">
              Explore My Work{' '}
              <span className="arr" aria-hidden="true">
                ↓
              </span>
            </MagneticLink>
            <MagneticLink href="#contact" className="btn btn--ghost">
              Start a Project
            </MagneticLink>
          </div>
        </div>
      </div>
    </section>
  );
}
