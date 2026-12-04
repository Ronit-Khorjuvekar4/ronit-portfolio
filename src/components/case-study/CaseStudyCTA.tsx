// RONIT — Concept D · Case Study Closing CTA (Section H, Lime #D2FA75 band -> /#contact).
import Link from 'next/link';
import { MagneticLink } from '@/components/ui/MagneticLink';
import { contactContent } from '@/content/contact';

export function CaseStudyCTA() {
  return (
    <section className="cs-cta lime" aria-labelledby="cs-cta-h">
      <div className="wrap cs-cta__inner">
        <div className="cs-cta__copy">
          <span className="label">Continue the Conversation</span>
          <h2 id="cs-cta-h">Want to discuss this build or connect?</h2>
          <p>
            Send a note through the contact form or write directly at{' '}
            <a
              href={contactContent.directLinks.emailHref}
              style={{ textDecoration: 'underline', textUnderlineOffset: '3px' }}
            >
              {contactContent.directLinks.email}
            </a>
            .
          </p>
        </div>

        <div className="cs-cta__actions">
          <MagneticLink href="/#contact" prefetch={false} className="btn btn--ink">
            Let&apos;s Connect{' '}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </MagneticLink>
          <Link href="/#work" prefetch={false} className="btn btn--line">
            Back to All Projects
          </Link>
        </div>
      </div>
    </section>
  );
}
