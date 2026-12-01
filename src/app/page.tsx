// RONIT — Concept D · homepage (Task 07: complete Concept D visual homepage).
import { Hero } from '@/components/hero/Hero';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteNav } from '@/components/layout/SiteNav';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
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
        <Process />
        <Contact />
      </main>
      <SiteFooter />
    </>
  );
}
