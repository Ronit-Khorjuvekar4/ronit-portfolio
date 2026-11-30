// RONIT — Concept D · homepage (Task 03: Navigation, Design Foundation, and Hero).
// Existing V1 sections below the Hero remain temporarily isolated under .legacy-v1 until Tasks 04+ replace them.
import { Hero } from '@/components/hero/Hero';
import { Footer } from '@/components/layout/Footer';
import { SiteNav } from '@/components/layout/SiteNav';
import { About } from '@/components/sections/About';
import { CapabilityMarquee } from '@/components/sections/CapabilityMarquee';
import { Contact } from '@/components/sections/Contact';
import { FAQ } from '@/components/sections/FAQ';
import { Process } from '@/components/sections/Process';
import { Projects } from '@/components/sections/Projects';
import { Services } from '@/components/sections/Services';
import { WhyWorkWithMe } from '@/components/sections/WhyWorkWithMe';

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <SiteNav />
      <main>
        <Hero />
        <div className="legacy-v1">
          <CapabilityMarquee />
          <Services />
          <About />
          <Projects />
          <Process />
          <WhyWorkWithMe />
          <FAQ />
          <Contact />
        </div>
      </main>
      <div className="legacy-v1">
        <Footer />
      </div>
    </>
  );
}
