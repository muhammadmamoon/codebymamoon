import { isFilled } from '@/content/site';
import type { ReactNode } from 'react';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Renders `children(value)` when the content value is real.
 * When it is a "TODO:" placeholder: shows an amber note in development, and the `fallback` (or nothing) in production.
 */
export function Filled({
  value,
  children,
  fallback = null,
}: {
  value: string | null | undefined;
  children: (value: string) => ReactNode;
  fallback?: ReactNode;
}) {
  if (isFilled(value)) return <>{children(value)}</>;
  if (isDev && value) return <TodoNote text={value} />;
  return <>{fallback}</>;
}

export function TodoNote({ text }: { text: string }) {
  if (!isDev) return null;
  return (
    <span className="my-1 inline-block rounded border border-dashed border-amber-500 bg-amber-50 px-2 py-1 text-xs font-medium text-amber-900">
      {text}
    </span>
  );
}
