import { isFilled } from '@/content/site';
import type { ReactNode } from 'react';

const isDev = process.env.NODE_ENV !== 'production';

/**
 * Renders `children(value)` when the content value is real.
 * For a "TODO:" placeholder: an amber note in development, the `fallback` (or nothing) in production.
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
    <span className="my-1 inline-block border border-dashed border-amber-400 bg-amber-400/10 px-2 py-1 font-mono text-xs text-amber-300">
      {text}
    </span>
  );
}
