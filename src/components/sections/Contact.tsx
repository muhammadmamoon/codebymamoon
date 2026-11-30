import { ArrowUpRight, Mail } from 'lucide-react';
import { site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from '@/components/ui/icons';
import { ContactForm } from './ContactForm';

export function Contact() {
  const { brand, contact } = site;
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-20 sm:py-24">
      <Container>
        <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
          <div className="flex flex-col rounded-3xl bg-ink p-7 text-white sm:p-10" data-reveal>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#7FD1BD]">Contact</p>
            <h2 id="contact-title" className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {contact.heading}
            </h2>
            <p className="mt-4 max-w-prose text-lg text-white/75">{contact.body}</p>

            <div className="mt-8">
              <ButtonLink
                href={brand.bookingUrl}
                variant="inverse"
                size="lg"
                className="w-full sm:w-auto"
                ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}
              >
                {brand.bookingLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>

            <ul className="mt-10 space-y-1 border-t border-white/15 pt-6 text-[15px]">
              <li>
                <a href={`mailto:${brand.email}`} className="inline-flex min-h-[44px] items-center gap-3 text-white hover:text-[#7FD1BD]">
                  <Mail className="h-5 w-5 text-white/60" aria-hidden />
                  {brand.email}
                </a>
              </li>
              <li>
                <a
                  href={brand.whatsapp.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-3 text-white hover:text-[#7FD1BD]"
                >
                  <WhatsAppIcon className="h-5 w-5 text-white/60" />
                  WhatsApp {brand.whatsapp.display}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li className="flex gap-2 pt-2">
                <a
                  href={brand.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub (opens in a new tab)"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <GitHubIcon />
                </a>
                <a
                  href={brand.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn (opens in a new tab)"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 hover:border-white/40 hover:text-white"
                >
                  <LinkedInIcon />
                </a>
              </li>
            </ul>
          </div>

          <div className="relative" data-reveal>
            <ContactForm fallbackEmail={brand.email} />
          </div>
        </div>
      </Container>
    </section>
  );
}
