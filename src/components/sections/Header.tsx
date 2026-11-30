import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { navItems, site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { MobileMenu } from './MobileMenu';

export function Wordmark() {
  return (
    <span className="whitespace-nowrap font-display text-[17px] font-bold tracking-[-0.02em] text-fg">
      CodeBy<span className="text-red">Mamoon</span>
      <span className="ml-1 hidden h-3 w-1.5 translate-y-[1px] bg-red align-baseline sm:inline-block" aria-hidden />
    </span>
  );
}

export function Header() {
  return (
    // data-header: JS adds .is-scrolled after 40px. backdrop-blur only ≥lg, where the fixed mobile menu isn't used
    // (a backdrop-filter would make the header the containing block of that fixed panel).
    <header
      data-header
      className="group/header sticky top-0 z-50 border-b border-transparent transition-[background-color,border-color] duration-300 [&.is-scrolled]:border-line [&.is-scrolled]:bg-bg/90 lg:[&.is-scrolled]:bg-bg/70 lg:[&.is-scrolled]:backdrop-blur-md"
    >
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.brand.name}, home`} className="flex min-h-[44px] min-w-0 items-center">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  data-scramble
                  aria-label={item.label}
                  className="inline-flex min-h-[44px] items-center px-3 font-mono text-[12px] uppercase tracking-[0.14em] text-soft transition-colors hover:text-fg"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <ButtonLink href={site.brand.bookingUrl} className="shrink-0 !px-3 !text-[11px] !tracking-[0.06em] sm:!px-5 sm:!text-[12px] sm:!tracking-[0.12em]" ariaLabel="Book a call (opens Calendly in a new tab)" magnetic track="book_call_header">
            Book a call
            <ArrowUpRight className="hidden h-3.5 w-3.5 sm:block" aria-hidden />
          </ButtonLink>
          <MobileMenu items={navItems} bookingUrl={site.brand.bookingUrl} bookingLabel={site.brand.bookingLabel} />
        </div>
      </Container>
    </header>
  );
}
