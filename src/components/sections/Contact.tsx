// RONIT — Concept D · Contact section (#contact, lime band).
import dynamic from 'next/dynamic';
import { contactContent } from '@/content/contact';

const ContactForm = dynamic(() =>
  import('@/components/contact/ContactForm').then((m) => m.ContactForm),
);

export function Contact() {
  const { sectionLabel, headline, lead, directLinks } = contactContent;

  return (
    <section id="contact" className="contact lime" aria-labelledby="contact-h">
      <div className="wrap contact__grid">
        <div className="contact__left">
          <p className="label contact__k">{sectionLabel}</p>
          <h2 id="contact-h" className="contact__title">
            <span className="s1">{headline.s1}</span>
            <span className="s2">{headline.s2}</span>
            <span className="s3">{headline.s3}</span>
          </h2>
          <p className="contact__lead">{lead}</p>
          <div className="direct">
            <a href={directLinks.emailHref}>
              <span className="label">Email</span>
              <span className="v">{directLinks.email}</span>
            </a>
            <a href={directLinks.whatsappHref} target="_blank" rel="noopener noreferrer">
              <span className="label">WhatsApp</span>
              <span className="v">{directLinks.whatsappLabel}</span>
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
