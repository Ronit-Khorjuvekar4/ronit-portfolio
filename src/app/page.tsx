// RONIT — Concept D · homepage (Task 07: complete Concept D visual homepage).
import type { Metadata } from 'next';
import { Hero } from '@/components/hero/Hero';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteNav } from '@/components/layout/SiteNav';
import { About } from '@/components/sections/About';
import { Contact } from '@/components/sections/Contact';
import { Playground } from '@/components/sections/Playground';
import { Process } from '@/components/sections/Process';
import { Services } from '@/components/sections/Services';
import { JsonLd } from '@/components/seo/JsonLd';
import { SelectedWork } from '@/components/work/SelectedWork';
import { buildHomeMetadata } from '@/lib/seo/metadata';
import { buildHomeStructuredData } from '@/lib/seo/structured-data';

export function generateMetadata(): Metadata {
  return buildHomeMetadata();
}

export default function Home() {
  return (
    <>
      <JsonLd data={buildHomeStructuredData()} />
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
