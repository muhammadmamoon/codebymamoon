import { jsonLd } from '@/lib/seo';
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

// Fully static: every section is rendered to HTML at build time from src/content/site.ts.
export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify output is safe here; "<" is escaped to avoid closing the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd()).replace(/</g, '\\u003c') }}
      />
      <Hero />
      <Services />
      <CaseStudies />
      <Process />
      <Pricing />
      <Testimonials />
      <TechStack />
      <About />
      <Faq />
      <Contact />
    </>
  );
}
