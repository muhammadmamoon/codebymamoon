import Link from 'next/link';
import type { ReactNode } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'md' | 'lg';

const base =
  'relative inline-flex items-center justify-center gap-2 font-mono uppercase tracking-[0.12em] transition-colors duration-200 ' +
  'min-h-[44px] whitespace-nowrap select-none';

const variants: Record<Variant, string> = {
  primary: 'bg-red text-bg font-medium hover:bg-red-hover shadow-[0_0_0_0_rgba(255,45,45,0)] hover:shadow-[0_0_28px_-4px_rgba(255,45,45,0.55)]',
  secondary: 'border border-line bg-bg/40 text-fg hover:border-fg/60',
  ghost: 'text-fg hover:text-red-hover',
};

const sizes: Record<Size, string> = {
  md: 'px-5 text-[12px]',
  lg: 'px-6 text-[13px] sm:px-7 sm:min-h-[54px]',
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
  ariaLabel?: string;
  /** Magnetic hover (full mode only). */
  magnetic?: boolean;
  /** Analytics event name sent on click, e.g. "book_call". */
  track?: string;
};

/** A link styled as a button. External links open in a new tab. */
export function ButtonLink({ href, children, variant = 'primary', size = 'md', className = '', ariaLabel, magnetic, track }: Props) {
  const cls = buttonClass(variant, size, className);
  const data = {
    ...(magnetic ? { 'data-magnetic': '' } : {}),
    ...(track ? { 'data-track': track } : {}),
  };

  if (/^https?:\/\//.test(href)) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel} {...data}>
        {children}
      </a>
    );
  }
  if (href.startsWith('#') || href.startsWith('/#') || href.startsWith('mailto:')) {
    return (
      <a href={href} className={cls} aria-label={ariaLabel} {...data}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} aria-label={ariaLabel} {...data}>
      {children}
    </Link>
  );
}
