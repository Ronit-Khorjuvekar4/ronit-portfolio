// RONIT — Concept D · Dynamic Project Case Study Route (/work/[slug]).
// Statically generates ONLY published case studies (`published: true`).
// Unknown or unpublished slugs (`yes-its-pawsible`) return a clean HTTP 404 via `dynamicParams = false` + `notFound()`.
import '@/app/styles/case-study-layer.css';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudyCTA } from '@/components/case-study/CaseStudyCTA';
import { CaseStudyCapabilities } from '@/components/case-study/CaseStudyCapabilities';
import { CaseStudyExperience } from '@/components/case-study/CaseStudyExperience';
import { CaseStudyHero } from '@/components/case-study/CaseStudyHero';
import { CaseStudyMotion } from '@/components/case-study/CaseStudyMotion';
import { CaseStudyNext } from '@/components/case-study/CaseStudyNext';
import { CaseStudyOutcomes } from '@/components/case-study/CaseStudyOutcomes';
import { CaseStudyOverview } from '@/components/case-study/CaseStudyOverview';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteNav } from '@/components/layout/SiteNav';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  getAllCaseStudySlugs,
  getCaseStudyBySlug,
  getNextPublishedCaseStudy,
  getPublishedCaseStudyCount,
} from '@/content/case-studies';
import { buildCaseStudyMetadata } from '@/lib/seo/metadata';
import { buildCaseStudyStructuredData } from '@/lib/seo/structured-data';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCaseStudySlugs();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  return buildCaseStudyMetadata(study);
}

export default async function CaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    notFound();
  }

  const publishedTotal = getPublishedCaseStudyCount();
  const nextStudy = getNextPublishedCaseStudy(study.slug);

  return (
    <>
      <JsonLd data={buildCaseStudyStructuredData(study)} />
      <a className="skip" href="#top">
        Skip to case study
      </a>
      <SiteNav />
      <main id="top">
        <CaseStudyMotion />
        <CaseStudyHero study={study} publishedTotal={publishedTotal} />
        <CaseStudyOverview study={study} />
        <CaseStudyCapabilities study={study} />
        <CaseStudyExperience study={study} />
        <CaseStudyOutcomes study={study} />
        <CaseStudyCTA />
        <CaseStudyNext nextStudy={nextStudy} />
      </main>
      <SiteFooter homePrefix="/" />
    </>
  );
}
