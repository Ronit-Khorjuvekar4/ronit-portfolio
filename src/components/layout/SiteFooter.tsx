// RONIT — Concept D · Dark footer with verified index/contact links and oversized brand mark.
import { BackToTopLink } from '@/components/layout/BackToTopLink';
import { contactContent } from '@/content/contact';

export function SiteFooter() {
  const { directLinks } = contactContent;

  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__grid">
          <div className="foot__intro">
            <span className="label subtle">Ronit Khorjuvekar — Creative Full-Stack Developer</span>
            <p>
              Beautiful on the outside.
              <br />
              Powerful under the hood.
            </p>
            <a href="#contact" className="link" style={{ width: 'fit-content' }}>
              Start a Project →
            </a>
          </div>
          <nav className="foot__col" aria-label="Footer">
            <h3 className="label">Index</h3>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href="#services">Services</a>
            <a href="#contact">Let&apos;s Talk</a>
          </nav>
          <div className="foot__col">
            <h3 className="label">Contact</h3>
            <a href={directLinks.emailHref}>Email</a>
            <a href={directLinks.whatsappHref} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
            <span>{directLinks.location}</span>
          </div>
          <div className="foot__col">
            <h3 className="label">Social — links pending</h3>
            <span>[LinkedIn]</span>
            <span>[GitHub]</span>
            <span>[Instagram]</span>
          </div>
        </div>
        <div className="foot__bar label">
          <span>© 2026 Ronit Khorjuvekar</span>
          <span>RONIT — Built different</span>
          <BackToTopLink />
        </div>
      </div>
      <div className="foot__mark" aria-hidden="true">
        ronit<i>.</i>
      </div>
    </footer>
  );
}
