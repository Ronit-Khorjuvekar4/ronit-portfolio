// RONIT — Concept D · About section (server component).
// Markup matches prototype/index.html <section id="about"> 1:1; portrait swaps cleanly via profile.portrait.src.
import Image from 'next/image';
import { profile } from '@/content/profile';

export function About() {
  const { portrait, principles, headline, statement } = profile;

  return (
    <section id="about" className="about light" aria-labelledby="about-h">
      <div className="wrap">
        <div className="rail-head">
          <span className="label">{profile.sectionLabel}</span>
          <h2 id="about-h">
            <span className="mline">
              <span>{headline.line1}</span>
            </span>
            <span className="mline">
              <span>
                <b>{headline.line2Bold}</b>
              </span>
            </span>
          </h2>
        </div>

        <div className="about__body">
          <figure className="portrait rv">
            <span className="cm cm--tl" aria-hidden="true" />
            <span className="cm cm--tr" aria-hidden="true" />
            <span className="cm cm--bl" aria-hidden="true" />
            <span className="cm cm--br" aria-hidden="true" />
            {portrait.src ? (
              <div className="portrait__frame portrait__frame--photo">
                <Image
                  src={portrait.src}
                  alt={portrait.alt}
                  fill
                  sizes="(min-width: 1100px) 384px, (min-width: 700px) 40vw, 90vw"
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="portrait__frame">
                <span className="label">{portrait.placeholderLabel}</span>
                <span className="label">{portrait.placeholderSpec}</span>
              </div>
            )}
            <figcaption className="label">{portrait.caption}</figcaption>
          </figure>

          <div className="about__text">
            <p className="about__lead">{profile.lead}</p>
            <p className="about__p">{profile.bio}</p>
            <ol className="principles" aria-label="How I work">
              {principles.map((item) => (
                <li key={item.step}>
                  <span className="label">{item.step}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </li>
              ))}
            </ol>
          </div>

          <div className="statement">
            <p>
              <span className="mline">
                <span>{statement.line1}</span>
              </span>
              <span className="mline">
                <span>
                  <b>{statement.line2Bold}</b>
                </span>
              </span>
            </p>
            <div className="exp">
              <p className="exp__n">{profile.experienceYears}</p>
              <p className="label exp__l">
                {profile.experienceLabelLines[0]}
                <br />
                {profile.experienceLabelLines[1]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
