import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse';
type Size = 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors duration-150 ' +
  'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ' +
  'min-h-[44px] whitespace-nowrap';

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-white hover:bg-accent-hover',
  secondary: 'border border-ink/15 bg-surface text-ink hover:border-ink/40',
  ghost: 'text-ink hover:bg-ink/5',
  inverse: 'bg-white text-ink hover:bg-accent-soft',
};

const sizes: Record<Size, string> = {
  md: 'px-5 text-[15px]',
  lg: 'px-6 text-base sm:px-7 sm:min-h-[52px]',
};

export function buttonClass(variant: Variant = 'primary', size: Size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`.trim();
}

type Props = {
  href: string;
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Extra label for screen readers, e.g. when the link opens a new tab. */
  ariaLabel?: string;
};

/** A link styled as a button. External links open in a new tab; hash and mailto links stay plain anchors. */
export function ButtonLink({ href, children, variant = 'primary', size = 'md', className = '', ariaLabel }: Props) {
  const cls = buttonClass(variant, size, className);
  const isExternal = /^https?:\/\//.test(href);

  if (isExternal) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) {
    return (
      <a href={href} className={cls} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
