// RONIT — Concept D · Selected Work section (server component).
import '@/app/styles/work-layer.css';
import { MagneticLink } from '@/components/ui/MagneticLink';
import { projects } from '@/content/projects';
import { ProjectCard } from './ProjectCard';
import { ProjectStack } from './ProjectStack';

export function SelectedWork() {
  return (
    <section id="work" className="work" aria-labelledby="work-h">
      <div className="wrap sec-head">
        <h2 id="work-h" className="sec-head__title">
          <span className="mline">
            <span>Less talking.</span>
          </span>
          <span className="mline">
            <span className="dim">More building.</span>
          </span>
        </h2>
        <div className="sec-head__aside">
          <span className="label lime-t">(01) Selected work</span>
          <p>
            Five projects, one at a time. Keep scrolling to move through them —
            hover a screenshot to scroll the real site.
          </p>
        </div>
      </div>
      <div className="wrap">
        <ProjectStack>
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </ProjectStack>
      </div>
      <div className="wrap">
        <div className="work__cta">
          <p>Curious how something was built or want to connect?</p>
          <MagneticLink href="#contact" className="btn btn--lime">
            Let&apos;s Connect{' '}
            <span className="arr" aria-hidden="true">
              →
            </span>
          </MagneticLink>
        </div>
      </div>
    </section>
  );
}
