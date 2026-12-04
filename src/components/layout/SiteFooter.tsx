// RONIT — Concept D · Dark footer with verified index/contact links and oversized brand mark.
// Supports both homepage (`#work`, `#about`, ...) and nested routes (`/#work`, `/#about`, ...) via `homePrefix`.
import Link from 'next/link';
import { BackToTopLink } from '@/components/layout/BackToTopLink';
import { contactContent } from '@/content/contact';

interface SiteFooterProps {
  homePrefix?: '' | '/';
}

export function SiteFooter({ homePrefix = '' }: SiteFooterProps) {
  const { directLinks } = contactContent;
  const hrefFor = (hash: string) => `${homePrefix}${hash}`;
  const crossRoutePrefetch = homePrefix === '/' ? false : undefined;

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
            <Link
              href={hrefFor('#contact')}
              prefetch={crossRoutePrefetch}
              className="link"
              style={{ width: 'fit-content' }}
            >
              Let&apos;s Connect →
            </Link>
          </div>
          <nav className="foot__col" aria-label="Footer">
            <h3 className="label">Index</h3>
            <Link href={hrefFor('#work')} prefetch={crossRoutePrefetch}>Work</Link>
            <Link href={hrefFor('#about')} prefetch={crossRoutePrefetch}>About</Link>
            <Link href={hrefFor('#services')} prefetch={crossRoutePrefetch}>Expertise</Link>
            <Link href={hrefFor('#contact')} prefetch={crossRoutePrefetch}>Let&apos;s Connect</Link>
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
