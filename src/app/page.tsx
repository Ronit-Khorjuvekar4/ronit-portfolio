// RONIT — Concept D · homepage (Task 06: SiteNav, Hero, SelectedWork, About, Services, Playground, and isolated V1 sections).
import { Hero } from '@/components/hero/Hero';
import { Footer } from '@/components/layout/Footer';
import { SiteNav } from '@/components/layout/SiteNav';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { FAQ } from '@/components/sections/FAQ';
import { Playground } from '@/components/sections/Playground';
import { Process } from '@/components/sections/Process';
import { Services } from '@/components/sections/Services';
import { SelectedWork } from '@/components/work/SelectedWork';

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">
        Skip to selected work
      </a>
      <SiteNav />
      <main>
        <Hero />
        <SelectedWork />
        <About />
        <Services />
        <Playground />
        <div className="legacy-v1">
          <Process />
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
