// RONIT — Concept D · About, Playground, Process, Contact and Footer.
// 1:1 ports of prototype/index.html (same classes, same copy). Server components; interactive parts are client islands.
import { GeometryLab } from '@/components/lab/GeometryLab';
import { KineticType } from '@/components/lab/KineticType';
import { ContactForm } from '@/components/contact/ContactForm';

export function About() {
  return (
    <section id="about" className="about light" aria-labelledby="about-h">
      <div className="wrap">
        <div className="rail-head">
          <span className="label">(02) About</span>
          <h2 id="about-h">
            <span className="mline"><span>Curious by nature.</span></span>
            <span className="mline"><span><b>Creative by choice.</b></span></span>
          </h2>
        </div>
        <div className="about__body">
          <figure className="portrait rv">
            <span className="cm cm--tl" aria-hidden="true" /><span className="cm cm--tr" aria-hidden="true" />
            <span className="cm cm--bl" aria-hidden="true" /><span className="cm cm--br" aria-hidden="true" />
            {/* Replace with next/image (4:5) once Ronit supplies the portrait. Keep the crop marks. */}
            <div className="portrait__frame"><span className="label">Portrait placeholder</span><span className="label">4 : 5 · natural light · off-camera gaze</span></div>
            <figcaption className="label">Ronit Khorjuvekar — Mumbai</figcaption>
          </figure>
          <div className="about__text">
            <p className="about__lead">Hey, I&apos;m Ronit Khorjuvekar, a creative full-stack developer with over four years of experience building websites, digital platforms and intelligent solutions.</p>
            <p className="about__p">I bring together thoughtful design, modern development and creative technology to build experiences that look distinctive and work beautifully.</p>
            <ol className="principles" aria-label="How I work">
              <li><span className="label">i — Listen</span><h3>Business first</h3><p>Every build starts with your goals, your customers and your content.</p></li>
              <li><span className="label">ii — Shape</span><h3>A point of view</h3><p>A look that belongs to your brand, not to a template.</p></li>
              <li><span className="label">iii — Build</span><h3>Made to last</h3><p>Clean, fast and accessible, so the site keeps growing with you.</p></li>
            </ol>
          </div>
          <div className="statement">
            <p>
              <span className="mline"><span>Beautiful on the outside.</span></span>
              <span className="mline"><span><b>Powerful under the hood.</b></span></span>
            </p>
            <div className="exp"><p className="exp__n">4+</p><p className="label exp__l">Years of software<br />development</p></div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Playground() {
  return (
    <section id="lab" className="lab" aria-labelledby="lab-h">
      <div className="wrap">
        <div className="sec-head">
          <h2 id="lab-h" className="sec-head__title">
            <span className="mline"><span>Because the web should</span></span>
            <span className="mline"><span className="dim">never be boring.</span></span>
          </h2>
          <div className="sec-head__aside">
            <span className="label lime-t">(04) Playground</span>
            <p>Two small experiments, both written from scratch in code. They&apos;re here to be played with.</p>
          </div>
        </div>
        <div className="lab__grid">
          <GeometryLab />
          <KineticType />
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: '01', t: 'Discover', d: 'Goals, audience and content, mapped before anything is drawn.' },
  { n: '02', t: 'Design', d: 'Structure and visual direction, shared as a clickable prototype.' },
  { n: '03', t: 'Develop', d: 'Built, connected and tested on real devices and real content.' },
  { n: '04', t: 'Launch', d: 'Deployed, checked and refined once real visitors arrive.' },
];

export function Process() {
  return (
    <section className="proc light" aria-labelledby="proc-h">
      <div className="wrap">
        <div className="rail-head">
          <span className="label">(05) Process</span>
          <h2 id="proc-h">
            <span className="mline"><span>From idea</span></span>
            <span className="mline"><span><b>to experience.</b></span></span>
          </h2>
        </div>
        <div className="steps" role="list">
          <div className="steps__track" aria-hidden="true"><span className="steps__fill" /></div>
          {STEPS.map((s) => (
            <div key={s.n} className="step" role="listitem">
              <span className="step__node" aria-hidden="true" />
              <span className="label step__n">{s.n}</span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Contact details below come from Ronit's current site — confirm before launch (README §10, open item 1).
export const CONTACT = {
  email: 'ronit.khorjuvekar04@gmail.com',
  whatsappHref: 'https://wa.me/919820697345',
  whatsappLabel: '+91 98206 97345',
};

export function Contact() {
  return (
    <section id="contact" className="contact lime" aria-labelledby="contact-h">
      <div className="wrap contact__grid">
        <div className="contact__left">
          <p className="label contact__k">(06) Contact — Let&apos;s talk</p>
          <h2 id="contact-h" className="contact__title"><span className="s1">Let&apos;s make</span><span className="s2">something</span><span className="s3">great.</span></h2>
          <p className="contact__lead">Have an idea, a business or a website that needs a fresh perspective? I&apos;d love to hear about it.</p>
          <div className="direct">
            <a href={`mailto:${CONTACT.email}`}><span className="label">Email</span><span className="v">{CONTACT.email}</span></a>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noopener"><span className="label">WhatsApp</span><span className="v">{CONTACT.whatsappLabel}</span></a>
          </div>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot__grid">
          <div className="foot__intro">
            <span className="label subtle">Ronit Khorjuvekar — Creative Full-Stack Developer</span>
            <p>Beautiful on the outside.<br />Powerful under the hood.</p>
            <a href="#contact" className="link" style={{ width: 'fit-content' }}>Start a Project →</a>
          </div>
          <nav className="foot__col" aria-label="Footer">
            <h3 className="label">Index</h3>
            <a href="#work">Work</a><a href="#about">About</a><a href="#services">Services</a><a href="#contact">Let&apos;s Talk</a>
          </nav>
          <div className="foot__col">
            <h3 className="label">Contact</h3>
            <a href={`mailto:${CONTACT.email}`}>Email</a>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noopener">WhatsApp</a>
            <span>Mumbai, India</span>
          </div>
          <div className="foot__col">
            {/* Social links pending — replace the placeholders with <a> elements once Ronit supplies URLs. */}
            <h3 className="label">Social — links pending</h3>
            <span>[LinkedIn]</span><span>[GitHub]</span><span>[Instagram]</span>
          </div>
        </div>
        <div className="foot__bar label">
          <span>© 2026 Ronit Khorjuvekar</span>
          <span>RONIT — Built different</span>
          <a href="#top" className="link">Back to top ↑</a>
        </div>
      </div>
      <div className="foot__mark" aria-hidden="true">ronit<i>.</i></div>
    </footer>
  );
}
