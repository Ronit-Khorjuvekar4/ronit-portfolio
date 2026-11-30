// RONIT — Concept D · homepage (server component). Section order is fixed by the approved design.
import { SiteNav } from '@/components/SiteNav';
import { Hero } from '@/components/hero/Hero';
import { SelectedWork } from '@/components/work/SelectedWork';
import { Services } from '@/components/services/ServicesExplorer';
import { About, Contact, Playground, Process, SiteFooter } from '@/components/sections/StaticSections';

export default function HomePage() {
  return (
    <>
      <a className="skip" href="#work">Skip to selected work</a>
      <SiteNav />
      <main>
        <Hero />
        <SelectedWork />
        <About />
        <Services />
        <Playground />
        <Process />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
