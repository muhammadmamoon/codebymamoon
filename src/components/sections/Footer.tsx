import Link from 'next/link';
import { navItems, site } from '@/content/site';
import { Container } from '@/components/ui/Section';
import { GitHubIcon, LinkedInIcon } from '@/components/ui/icons';
import { PktClock } from '@/components/fx/PktClock';
import { Wordmark } from './Header';

const social =
  'inline-flex h-11 w-11 items-center justify-center border border-line text-soft transition-colors hover:border-fg/50 hover:text-fg';

export function Footer() {
  const { brand, system } = site;
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-10 py-14 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-[15px] text-muted">{brand.tagline} for SaaS, e-commerce and local businesses.</p>
          <a href={`mailto:${brand.email}`} data-track="email_footer" className="link mt-4 inline-flex min-h-[44px] items-center font-mono text-[14px]">
            {brand.email}
          </a>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="inline-flex min-h-[44px] items-center font-mono text-[12px] uppercase tracking-[0.14em] text-soft hover:text-fg">
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/privacy" className="inline-flex min-h-[44px] items-center font-mono text-[12px] uppercase tracking-[0.14em] text-soft hover:text-fg">
                  Privacy
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex gap-2 sm:justify-end">
            <a href={brand.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className={social}>
              <GitHubIcon />
            </a>
            <a href={brand.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className={social}>
              <LinkedInIcon />
            </a>
          </div>
        </div>
      </Container>

      <div className="border-t border-line">
        <Container className="flex flex-col gap-2 py-5 font-mono text-[12px] uppercase tracking-[0.12em] text-muted md:flex-row md:items-center md:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.name}
          </p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              {brand.location} · <PktClock />
            </span>
            <span className="flex items-center gap-2 text-fg">
              <span className="relative inline-flex h-2 w-2" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-60 motion-reduce:hidden" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red" />
              </span>
              Status: {system.status}
            </span>
          </p>
        </Container>
      </div>
    </footer>
  );
}
