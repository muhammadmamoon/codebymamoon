import { isFilled, site } from '@/content/site';
import type { EditableContent } from '@/lib/content';

/** Parses "$2,000" / "TODO: …" into a schema.org PriceSpecification, or undefined. */
function priceSpec(priceFrom: string) {
  if (!isFilled(priceFrom)) return undefined;
  const m = priceFrom.replace(/,/g, '').match(/\$\s?(\d+(?:\.\d+)?)/);
  if (!m) return undefined;
  return { '@type': 'PriceSpecification', priceCurrency: 'USD', minPrice: Number(m[1]) };
}

export function jsonLd(content: EditableContent) {
  const { brand, url } = site;
  const orgId = `${url}/#organization`;
  const personId = `${url}/#founder`;

  const sameAs = Object.values(brand.socials);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': orgId,
        name: brand.name,
        url,
        email: brand.email,
        description: site.seo.description,
        image: `${url}/opengraph-image`,
        founder: { '@id': personId },
        areaServed: ['United States', 'United Kingdom', 'Worldwide'],
        address: { '@type': 'PostalAddress', addressLocality: 'Karachi', addressCountry: 'PK' },
        sameAs,
        makesOffer: content.services.map((s) => ({
          '@type': 'Offer',
          name: s.title,
          description: [s.forWho, ...s.outcomes].filter(Boolean).join('. ') + '.',
          url: `${url}/#service-${s.id}`,
          ...(priceSpec(s.priceFrom) ? { priceSpecification: priceSpec(s.priceFrom) } : {}),
          itemOffered: { '@type': 'Service', name: s.title, serviceType: s.deliverables.join(', ') },
        })),
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          email: brand.email,
          url: brand.bookingUrl,
        },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: brand.founder,
        jobTitle: `${brand.role}, ${brand.name}`,
        worksFor: { '@id': orgId },
        url: `${url}/#about`,
        email: brand.email,
        homeLocation: { '@type': 'Place', name: brand.location },
        knowsAbout: content.techStack.flatMap((g) => g.items),
        sameAs,
      },
      {
        '@type': 'WebSite',
        '@id': `${url}/#website`,
        url,
        name: brand.name,
        publisher: { '@id': orgId },
      },
    ],
  };
}
