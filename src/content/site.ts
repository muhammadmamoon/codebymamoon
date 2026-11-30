/**
 * CodeByMamoon: single source of site content.
 *
 * Every section, the JSON-LD, /llms.txt and the OG image read from this file.
 *
 * Placeholders: any string starting with "TODO:" is treated as missing.
 *  - In `npm run dev` it shows up on the page as an amber dashed note, so you can see what to fill.
 *  - In production it is hidden (or replaced by a neutral fallback), so the live site never shows "TODO".
 * Search this file for "TODO:" to find everything left to fill in.
 */
import type { StaticImageData } from 'next/image';

import imgTaxceed from './images/taxceed.png';
import imgGym from './images/mateen-khan-gym.png';
import imgSkating from './images/karachi-revolution.png';
import imgFounder from './images/mamoon.jpg';

export type Niche = 'saas' | 'ecom' | 'local';

export const nicheLabel: Record<Niche, string> = {
  saas: 'B2B SaaS',
  ecom: 'E-commerce',
  local: 'Local business',
};

export type Service = {
  id: Niche;
  title: string;
  forWho: string;
  outcomes: string[];
  deliverables: string[];
  /** e.g. "$1,500". Shown as "Projects from $1,500". */
  priceFrom: string;
  /** e.g. "2–4 weeks" */
  timeline: string;
};

export type CaseStudy = {
  slug: string;
  client: string;
  title: string;
  clientType: string;
  niche: Niche;
  problem: string;
  solution: string;
  /** Must contain a number, e.g. "Mobile load time 4.1s → 1.3s". */
  result: string;
  stack: string[];
  link: string | null;
  image: { src: StaticImageData; alt: string } | null;
  isDemo: false;
};

export type Demo = {
  title: string;
  description: string;
  stack: string[];
  link: string;
  isDemo: true;
};

export type Testimonial = { quote: string; name: string; role: string; company: string };

export const site = {
  url: 'https://codebymamoon.com',

  brand: {
    name: 'CodeByMamoon',
    tagline: 'Web apps, store speed and SAP Business One',
    founder: 'Muhammad Mamoon',
    role: 'Founder',
    email: 'ceo@codebymamoon.com',
    bookingUrl: 'https://calendly.com/ceo-codebymamoon/30min',
    bookingLabel: 'Book a 30-min call',
    whatsapp: {
      display: '+92 315 2831169',
      url: 'https://wa.me/923152831169?text=Hi%20Mamoon%2C%20I%20found%20CodeByMamoon%20and%20would%20like%20to%20talk%20about%20a%20project.',
    },
    socials: {
      github: 'https://github.com/muhammadmamoon',
      linkedin: 'https://www.linkedin.com/in/muhammad-mamoon-a2460921a',
    },
    location: 'Karachi, Pakistan',
    timezone: 'PKT (UTC+5)',
    workingHours: 'TODO: your hours, e.g. "Mon–Fri, 12:00–21:00 PKT (overlaps UK mornings and US East Coast mornings)"',
  },

  seo: {
    title: 'CodeByMamoon | Web apps, store speed & SAP B1 for SaaS, e-commerce and local businesses',
    description:
      'CodeByMamoon is a small dev studio run by Muhammad Mamoon. React/Next.js and Node capacity for SaaS teams, faster online stores, and mobile-first websites and SAP Business One work for local businesses.',
  },

  /**
   * "System" strings for the cyberpunk UI layer. Decorative overlays are aria-hidden and never carry facts;
   * `status` is real and shown in the footer, so keep it accurate.
   */
  system: {
    status: 'ACCEPTING PROJECTS',
    bootLines: [
      'CBM/OS v2.6 — cold boot',
      'mount /services ........ ok',
      'mount /case-studies .... ok',
      'link calendly/30min .... ok',
      'handshake: hello, visitor',
    ],
    heroOverlays: ['SYS.01 // RENDER WEBGL', 'NODE // KHI-PK · UTC+5', 'MODE // BUILD · SHIP · SUPPORT'],
    sectionCodes: {
      services: 'SYS.02',
      'case-studies': 'SYS.03',
      process: 'SYS.04',
      pricing: 'SYS.05',
      testimonials: 'SYS.06',
      stack: 'SYS.07',
      about: 'SYS.08',
      faq: 'SYS.09',
      contact: 'SYS.10',
    } as Record<string, string>,
    contactCommand: 'book_call --duration 30m',
  },

  hero: {
    eyebrow: 'SaaS · E-commerce · Local & SAP B1',
    headline: 'More features shipped. Faster stores. More calls from your website.',
    subheadline:
      'CodeByMamoon ships React/Next.js and Node features for SaaS teams, speeds up online stores, and builds websites and SAP Business One workflows for local businesses.',
    proofLine: 'Recent client work: TaxCeed, Mateen Khan Gym and Karachi Revolution Skating Club.',
    audiences: [
      { niche: 'saas' as Niche, label: 'SaaS teams', outcome: 'Extra full-stack capacity: features, dashboards, integrations' },
      { niche: 'ecom' as Niche, label: 'Online stores', outcome: 'Faster pages, custom storefronts, payment & inventory links' },
      { niche: 'local' as Niche, label: 'Local businesses', outcome: 'Mobile-first sites that bring calls, plus SAP Business One' },
    ],
  },

  services: [
    {
      id: 'saas',
      title: 'Full-stack capacity for SaaS teams',
      forWho: 'B2B SaaS teams with more roadmap than developers.',
      outcomes: [
        'New features and dashboards shipped without hiring',
        'Third-party integrations that work: payments, auth, data',
        'Slow pages found and fixed',
      ],
      deliverables: [
        'React / Next.js front-end features',
        'Node.js / Express APIs',
        'Admin panels and internal dashboards',
        'API integrations (payments, authentication, data)',
        'Performance fixes with before/after numbers',
      ],
      priceFrom: 'TODO: e.g. $2,000',
      timeline: 'TODO: e.g. 2–6 weeks, or a monthly retainer',
    },
    {
      id: 'ecom',
      title: 'Faster, custom e-commerce',
      forWho: 'Online stores losing sales to slow pages or rigid platforms.',
      outcomes: [
        'Pages that load fast on mobile and pass Core Web Vitals',
        'A storefront and admin panel that fit how you sell',
        'Payments and inventory that stay in sync',
      ],
      deliverables: [
        'Speed audit and fixes: caching, lazy loading, image optimisation',
        'Custom Next.js storefronts',
        'Store admin panels',
        'Payment and inventory integrations',
      ],
      priceFrom: 'TODO: e.g. $800 for a speed fix, $3,000 for a storefront',
      timeline: 'TODO: e.g. 1–2 weeks (speed), 4–8 weeks (storefront)',
    },
    {
      id: 'local',
      title: 'Websites & SAP Business One for local businesses',
      forWho: 'Local businesses and SMB distributors, including companies already running SAP Business One.',
      outcomes: [
        'A fast, mobile-first website that turns visitors into calls',
        'SAP B1 reports your team actually uses',
        'Fewer manual steps in day-to-day workflows',
      ],
      deliverables: [
        'Mobile-first business websites with click-to-call and WhatsApp',
        'SAP Business One consulting and configuration',
        'Crystal Reports development',
        'Workflow automation for SAP B1',
      ],
      priceFrom: 'TODO: e.g. $600 for a website, $X/hour for SAP B1',
      timeline: 'TODO: e.g. 1–3 weeks',
    },
  ] satisfies Service[],

  caseStudies: [
    {
      slug: 'taxceed',
      client: 'TaxCeed',
      title: 'A clear, quote-driven site for a tax & legal advisory firm',
      clientType: 'Accounting & legal advisory',
      niche: 'local',
      // DRAFT: written from your project notes. Check the wording is accurate.
      problem:
        'TaxCeed’s accountants and legal advisors offer a wide range of tax compliance and business protection services. Visitors needed to understand those services quickly and know how to ask for a quote.',
      solution:
        'A professional, responsive site with a clean layout: services grouped clearly, a pricing page, a portfolio, and a “Request quote” call to action on every page.',
      result: 'TODO: a number, e.g. "quote requests up from X to Y per month" or "mobile load time 4.1s → 1.3s"',
      stack: ['TODO: stack used, e.g. WordPress / React'],
      link: 'https://taxceedus.com/',
      image: { src: imgTaxceed, alt: 'TaxCeed website home page: “One place for all bookkeeping & tax requirements”' },
      isDemo: false,
    },
    {
      slug: 'mateen-khan-gym',
      client: 'Mateen Khan Gym',
      title: 'A fast, mobile-first gym site built to win new members',
      clientType: 'Fitness studio',
      niche: 'local',
      // DRAFT: written from your project notes and the live site. Check the wording is accurate.
      problem:
        'The gym needed one place to show its training programmes, class schedules, pricing plans and member results, and to turn visitors into new members.',
      solution:
        'A clean, responsive React site focused on fast load times: programmes, schedules, plans and testimonials, with a one-tap WhatsApp button so visitors can enquire straight away.',
      result: 'TODO: a number, e.g. "N new member enquiries in the first month" or a Lighthouse score',
      stack: ['React', 'Vite', 'Vercel'],
      link: 'https://mateenkhangym.vercel.app/',
      image: { src: imgGym, alt: 'Mateen Khan Fitness website hero: “Let’s get moving”' },
      isDemo: false,
    },
    {
      slug: 'karachi-revolution',
      client: 'Karachi Revolution Skating Club',
      title: 'A home online for a roller skating club and its community',
      clientType: 'Sports club',
      niche: 'local',
      // DRAFT: written from your project notes and the live site. Check the wording is accurate.
      problem:
        'The club needed one place where parents and skaters could find its classes, events, achievements and skate shoe sales, and get in touch.',
      solution:
        'A responsive, mobile-first site with sections for classes, events, shoe sales and contact, deployed on Vercel for fast global hosting.',
      result: 'TODO: a number, e.g. "class sign-up enquiries up X%"',
      stack: ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Vercel'],
      link: 'https://karachi-revolution-skating-club.vercel.app/',
      image: { src: imgSkating, alt: 'Karachi Revolution Club website hero with skaters on the rink' },
      isDemo: false,
    },
  ] satisfies CaseStudy[],

  /** Demos and side builds. Always shown with a "Demo" badge, never as client work. */
  demos: [
    {
      title: 'SwiftShop AI storefront',
      description: 'Demo build: real-time inventory and AI-ranked products.',
      stack: ['Next.js'],
      link: 'TODO: SwiftShop demo URL',
      isDemo: true,
    },
    {
      title: 'ELITRAX travel & visa consultancy',
      description: 'Website for a Karachi travel, Umrah and visa consultancy, with a detailed client intake form for consultation requests.',
      stack: ['TODO: ELITRAX tech stack'],
      link: 'https://lightpink-jay-972566.hostingersite.com/contact',
      isDemo: true,
    },
    {
      title: 'Damdaar Tea store',
      description: 'One-page shop for a Pakistani tea brand: product blends, WhatsApp ordering, and shipping, cash-on-delivery and returns policies.',
      stack: ['TODO: Damdaar Tea tech stack'],
      link: 'https://damdaar-tea.com/',
      isDemo: true,
    },
    {
      title: 'Sports club admin panel',
      description: 'Dashboard for student records, slot bookings, revenue and defaulters, with charts.',
      stack: ['Next.js', 'React'],
      link: 'https://sport-club-admin-panel.vercel.app',
      isDemo: true,
    },
    {
      title: 'Green Five storefront',
      description: 'E-commerce front end with product listing, category filters, search and price sorting.',
      stack: ['React', 'Tailwind CSS', 'Vite'],
      link: 'https://smart-andaaz-com.vercel.app',
      isDemo: true,
    },
    {
      title: 'OCR slip analyzer',
      description: 'Upload two slips or receipts, extract their entries with OCR, compare them and export the result.',
      stack: ['Next.js', 'OCR'],
      link: 'https://ocr-slip-analyzer.vercel.app/',
      isDemo: true,
    },
    {
      title: 'Product landing page',
      description: 'Responsive one-page landing site with clear calls to action for lead generation.',
      stack: ['React', 'Bootstrap'],
      link: 'https://simple-landing-page-sandy-pi.vercel.app/',
      isDemo: true,
    },
    {
      title: 'Illdy one-page theme',
      description: 'One-page business site with smooth-scroll navigation and portfolio thumbnails.',
      stack: ['HTML', 'CSS', 'JavaScript'],
      link: 'https://illdy-mamoon.netlify.app/',
      isDemo: true,
    },
  ] satisfies Demo[],

  /** Empty array = the Testimonials section is not rendered. Only add real quotes, with permission. */
  testimonials: [] as Testimonial[],

  process: [
    {
      step: 'Discovery call',
      detail: '30 minutes on what you need, what’s in the way, and whether I’m the right fit. No prep needed.',
    },
    {
      step: 'Scope & fixed quote',
      detail: 'A short written scope with deliverables, timeline and a fixed price, so you know the cost before work starts.',
    },
    {
      step: 'Build, with weekly demos',
      detail: 'You see working software every week, on a preview link, and can change direction early.',
    },
    {
      step: 'Launch',
      detail: 'I deploy, check speed and tracking, and hand over access and documentation.',
    },
    {
      step: 'Support',
      detail: 'Bug fixes after launch, then optional ongoing help if you want it.',
    },
  ],

  pricing: {
    intro: 'Every project gets a fixed quote after the first call. These are starting points so you can tell if we’re in the same range.',
    fallback: 'Fixed quote after a 30-min call',
    factors: [
      'How many pages, screens or features are in scope',
      'Integrations: payments, auth, inventory, SAP B1, other APIs',
      'Whether design is included or you already have it',
      'Your deadline',
      'The state of an existing codebase or SAP setup',
    ],
  },

  techStack: [
    { group: 'Front end', items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Tailwind CSS', 'Bootstrap', 'HTML5', 'CSS3'] },
    { group: 'Back end', items: ['Node.js', 'Express.js', 'REST APIs'] },
    { group: 'Data', items: ['MySQL', 'PostgreSQL', 'MongoDB'] },
    { group: 'Business systems', items: ['SAP Business One', 'Crystal Reports'] },
    { group: 'Tools', items: ['Git & GitHub', 'Vercel', 'Sanity CMS', 'Canva'] },
  ],

  about: {
    // DRAFT: review and make it yours.
    paragraphs: [
      'I’m Muhammad Mamoon, founder of CodeByMamoon. I build web apps in React, Next.js and Node, and I also work as an SAP Business One consultant, writing Crystal Reports and automating workflows. That means I can help with both the website your customers see and the system your team runs on.',
      'I keep the studio small on purpose. You talk directly to the person writing the code, you get a fixed quote before anything starts, and you see progress every week.',
    ],
    photo: { src: imgFounder, alt: 'Muhammad Mamoon, founder of CodeByMamoon' },
  },

  faq: [
    {
      q: 'How much does a project cost?',
      a: 'It depends on scope. You get a fixed quote after a 30-minute call, before any work starts. The Pricing section shows typical starting points.',
    },
    {
      q: 'How long does a project take?',
      a: 'Most projects run from one to a few weeks; a larger build takes longer. The quote includes a timeline with weekly milestones.',
    },
    {
      q: 'How will we communicate?',
      a: 'Email or WhatsApp for day-to-day questions, a short written update every week, and a call when it’s faster. You always have a preview link to see the current build.',
    },
    {
      q: 'You’re in Pakistan. How do time zones work?',
      a: 'I’m in Karachi (PKT, UTC+5). I keep part of each working day free for calls with UK and US teams, and the rest runs in writing, so you often wake up to finished work.',
    },
    {
      q: 'What are your payment terms?',
      a: 'TODO: e.g. "50% to start, 50% on launch. Monthly invoices for retainers. Bank transfer, Payoneer or Wise."',
    },
    {
      q: 'Will you sign an NDA?',
      a: 'Yes. Send it over before the call if you’d like to share details.',
    },
    {
      q: 'What happens after launch?',
      a: 'TODO: e.g. "Bugs found in the first 30 days are fixed free. After that, ongoing help is billed hourly or on a small monthly plan."',
    },
    {
      q: 'What don’t you do?',
      a: 'TODO: e.g. "Native iOS/Android apps, logo and brand design, and paid-ads management. I can refer you to people I trust."',
    },
  ],

  contact: {
    heading: 'Tell me what you’re trying to fix.',
    body: 'Book a 30-minute call and we’ll work out whether I can help and roughly what it would cost. Prefer writing? Email me, message on WhatsApp, or use the form.',
  },
};

export type Site = typeof site;

/** True when a content value is real (not empty and not a "TODO:" placeholder). */
export function isFilled(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim() !== '' && !value.trim().startsWith('TODO');
}

export const navItems = [
  { href: '/#services', label: 'Services' },
  { href: '/#case-studies', label: 'Work' },
  { href: '/#process', label: 'Process' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#about', label: 'About' },
  { href: '/#faq', label: 'FAQ' },
  { href: '/#contact', label: 'Contact' },
] as const;
