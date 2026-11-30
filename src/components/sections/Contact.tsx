import { ArrowUpRight, Mail } from 'lucide-react';
import { site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container, GlitchHeading } from '@/components/ui/Section';
import { GitHubIcon, LinkedInIcon, WhatsAppIcon } from '@/components/ui/icons';
import { ContactForm } from './ContactForm';

const row = 'inline-flex min-h-[44px] items-center gap-3 font-mono text-[14px] text-fg transition-colors hover:text-red-hover';
const social = 'inline-flex h-11 w-11 items-center justify-center border border-line text-soft transition-colors hover:border-fg/50 hover:text-fg';

export function Contact() {
  const { brand, contact, system } = site;
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden border-t border-line py-24 sm:py-32">
      <div aria-hidden className="grid-lines absolute inset-0 -z-10 opacity-25" />
      <div aria-hidden className="absolute left-1/2 top-24 -z-10 h-[420px] w-[720px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(255,45,45,0.14),transparent)]" />
      <Container>
        <p className="mono-label flex items-center gap-3 text-soft">
          <span className="inline-block h-px w-8 bg-red" aria-hidden />
          <span aria-hidden className="text-muted">
            {system.sectionCodes.contact} {'//'}
          </span>
          Contact
        </p>
        <GlitchHeading id="contact-title" text={contact.heading} className="mt-5 max-w-[16ch] text-[2.5rem] leading-[1] sm:text-6xl lg:text-[5rem]" />
        <p className="mt-6 max-w-prose text-lg text-soft">{contact.body}</p>

        <div className="mt-14 grid gap-5 lg:grid-cols-[1.1fr_1fr]">
          <div data-reveal className="panel brackets brackets-red flex flex-col bg-raised p-6 sm:p-8">
            {/* Terminal: the command text is in the HTML; full mode re-types it once in view. */}
            <p className="font-mono text-[15px] text-soft">
              <span aria-hidden className="text-red">&gt; </span>
              <span data-type>{system.contactCommand}</span>
            </p>
            <p aria-hidden className="mt-2 font-mono text-[13px] text-muted">
              → opening calendly.com/ceo-codebymamoon/30min
            </p>

            <div className="mt-8">
              <ButtonLink
                href={brand.bookingUrl}
                size="lg"
                magnetic
                track="book_call_contact"
                className="w-full sm:w-auto"
                ariaLabel={`${brand.bookingLabel} (opens Calendly in a new tab)`}
              >
                {brand.bookingLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>

            <ul className="mt-10 space-y-1 border-t border-line pt-6">
              <li>
                <a href={`mailto:${brand.email}`} data-track="email_contact" className={row}>
                  <Mail className="h-5 w-5 text-muted" aria-hidden />
                  {brand.email}
                </a>
              </li>
              <li>
                <a href={brand.whatsapp.url} target="_blank" rel="noopener noreferrer" data-track="whatsapp" className={row}>
                  <WhatsAppIcon className="h-5 w-5 text-muted" />
                  WhatsApp {brand.whatsapp.display}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              </li>
              <li className="flex gap-2 pt-3">
                <a href={brand.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className={social}>
                  <GitHubIcon />
                </a>
                <a href={brand.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className={social}>
                  <LinkedInIcon />
                </a>
              </li>
            </ul>
          </div>

          <div data-reveal className="relative">
            <ContactForm fallbackEmail={brand.email} />
          </div>
        </div>
      </Container>
    </section>
  );
}
