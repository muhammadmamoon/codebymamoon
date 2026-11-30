'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';

type Props = {
  items: ReadonlyArray<{ href: string; label: string }>;
  bookingUrl: string;
  bookingLabel: string;
};

export function MobileMenu({ items, bookingUrl, bookingLabel }: Props) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>('a')?.focus();
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        close();
        return;
      }
      // Keep Tab focus inside the open menu (menu button + panel links).
      if (e.key === 'Tab' && panel) {
        const focusables = [buttonRef.current, ...Array.from(panel.querySelectorAll<HTMLElement>('a'))].filter(
          Boolean,
        ) as HTMLElement[];
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    const onResize = () => window.innerWidth >= 1024 && close(false);

    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open, close]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
        className="relative z-50 inline-flex h-11 w-11 items-center justify-center border border-line bg-surface text-fg"
      >
        {open ? <X className="h-5 w-5" aria-hidden /> : <Menu className="h-5 w-5" aria-hidden />}
      </button>

      <div
        id="mobile-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-line bg-bg"
      >
        <nav aria-label="Mobile" className="mx-auto max-w-[1200px] px-4 py-6 sm:px-6">
          <ul className="divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => close(false)}
                  className="flex min-h-[56px] items-center gap-3 font-display text-xl font-medium text-fg"
                >
                  <span aria-hidden className="font-mono text-xs text-red">&gt;</span>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <a
            href={bookingUrl}
            data-track="book_call_menu"
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => close(false)}
            className="mt-8 flex min-h-[52px] w-full items-center justify-center bg-red px-6 font-mono text-[13px] uppercase tracking-[0.12em] text-bg hover:bg-red-hover"
          >
            {bookingLabel}
          </a>
        </nav>
      </div>
    </div>
  );
}
