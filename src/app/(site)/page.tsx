import { jsonLd } from '@/lib/seo';
import { getContent } from '@/lib/content';
import { Hero } from '@/components/sections/Hero';
import { Services } from '@/components/sections/Services';
import { CaseStudies } from '@/components/sections/CaseStudies';
import { Process } from '@/components/sections/Process';
import { Pricing } from '@/components/sections/Pricing';
import { Testimonials } from '@/components/sections/Testimonials';
import { TechStack } from '@/components/sections/TechStack';
import { About } from '@/components/sections/About';
import { Faq } from '@/components/sections/Faq';
import { Contact } from '@/components/sections/Contact';

// Static HTML from src/content/site.ts plus the services / skills / pricing edited in /admin/content.
// Saving in the admin regenerates this page (revalidatePath); otherwise it refreshes at most every 10 minutes.
export const dynamic = 'force-static';
export const revalidate = 600;

export default async function HomePage() {
  const content = await getContent();
  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here; "<" is escaped to avoid closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(content)).replace(/</g, '\\u003c') }}
      />
      <Hero />
      <Services services={content.services} />
      <CaseStudies caseStudies={content.caseStudies} demos={content.demos} />
      <Process />
      <Pricing pricing={content.pricing} services={content.services} />
      <Testimonials />
      <TechStack groups={content.techStack} />
      <About />
      <Faq />
      <Contact />
    </>
  );
}
