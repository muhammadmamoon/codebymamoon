import Link from 'next/link';
import { navItems, site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';
import { MobileMenu } from './MobileMenu';

export function Wordmark() {
  return (
    <span className="font-display text-lg font-semibold tracking-tight text-ink">
      CodeBy<span className="text-accent">Mamoon</span>
    </span>
  );
}

export function Header() {
  return (
    // No backdrop-filter here: it would turn the header into the containing block of the fixed mobile menu.
    <header className="sticky top-0 z-50 border-b border-line/80 bg-paper/95">
      <Container className="flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label={`${site.brand.name}, home`} className="flex min-h-[44px] items-center rounded-md">
          <Wordmark />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="inline-flex min-h-[44px] items-center rounded-full px-3 text-[15px] font-medium text-ink/75 transition-colors hover:text-ink"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href={site.brand.bookingUrl} className="hidden sm:inline-flex" ariaLabel="Book a call (opens Calendly in a new tab)">
            Book a call
          </ButtonLink>
          <MobileMenu items={navItems} bookingUrl={site.brand.bookingUrl} bookingLabel={site.brand.bookingLabel} />
        </div>
      </Container>
    </header>
  );
}
