// RONIT — Concept D · Dedicated 404 view for unknown or unpublished `/work/[slug]` routes.
import '@/app/styles/case-study-layer.css';
import Link from 'next/link';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteNav } from '@/components/layout/SiteNav';

export default function CaseStudyNotFound() {
  return (
    <>
      <a className="skip" href="#top">
        Skip to content
      </a>
      <SiteNav />
      <main id="top" className="cs-404">
        <div className="wrap">
          <span className="label lime-t">(404) Case Study Unavailable</span>
          <h1 className="cs-404__title">This project case study isn&apos;t published.</h1>
          <p className="cs-404__lead">
            The project either hasn&apos;t been confirmed for publication yet or the URL doesn&apos;t
            match a published case study. Browse all available work on the homepage.
          </p>
          <div className="cs-404__actions">
            <Link href="/#work" prefetch={false} className="btn btn--lime">
              Back to Selected Work{' '}
              <span className="arr" aria-hidden="true">
                →
              </span>
            </Link>
            <Link href="/" prefetch={false} className="btn btn--ghost">
              Return Home
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter homePrefix="/" />
    </>
  );
}
