import Link from 'next/link';
import { navItems, site } from '@/content/site';
import { Container } from '@/components/ui/Section';
import { GitHubIcon, LinkedInIcon } from '@/components/ui/icons';
import { Wordmark } from './Header';

export function Footer() {
  const { brand } = site;
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.2fr_2fr]">
        <div>
          <Wordmark />
          <p className="mt-3 max-w-xs text-[15px] text-muted">{brand.tagline} for SaaS, e-commerce and local businesses.</p>
          <a href={`mailto:${brand.email}`} className="link mt-4 inline-flex min-h-[44px] items-center text-[15px]">
            {brand.email}
          </a>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          <nav aria-label="Footer">
            <ul className="grid grid-cols-2 gap-x-6 text-[15px]">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="inline-flex min-h-[44px] items-center text-ink/75 hover:text-ink">
                    {item.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/privacy" className="inline-flex min-h-[44px] items-center text-ink/75 hover:text-ink">
                  Privacy
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex gap-2 sm:justify-end">
            <a href={brand.socials.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink/70 hover:text-ink">
              <GitHubIcon />
            </a>
            <a href={brand.socials.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line text-ink/70 hover:text-ink">
              <LinkedInIcon />
            </a>
          </div>
        </div>
      </Container>
      <div className="border-t border-line">
        <Container className="flex flex-col gap-1 py-5 text-sm text-muted sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} {brand.name}. All rights reserved.
          </p>
          <p>
            {brand.location} · {brand.timezone}
          </p>
        </Container>
      </div>
    </footer>
  );
}
