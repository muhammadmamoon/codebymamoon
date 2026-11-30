import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { site } from '@/content/site';
import { ButtonLink } from '@/components/ui/Button';
import { Container } from '@/components/ui/Section';

// Shown after a contact-form post when JavaScript is off. With JS on, the form shows its status inline.
const copy = {
  sent: { title: 'Message sent', body: 'Thanks, I’ve got your message and will reply by email.' },
  error: {
    title: 'That didn’t go through',
    body: `Something went wrong sending the form. Please email ${site.brand.email} or book a call instead.`,
  },
} as const;

type Status = keyof typeof copy;

export const dynamicParams = false;
export function generateStaticParams() {
  return (Object.keys(copy) as Status[]).map((status) => ({ status }));
}

export const metadata: Metadata = { title: 'Contact', robots: { index: false, follow: true } };

export default function ContactStatusPage({ params }: { params: { status: string } }) {
  const c = copy[params.status as Status];
  if (!c) notFound();
  return (
    <Container className="py-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight text-ink">{c.title}</h1>
      <p className="mt-4 max-w-prose text-lg text-muted">{c.body}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <ButtonLink href="/">Back to the site</ButtonLink>
        <ButtonLink href={site.brand.bookingUrl} variant="secondary">
          {site.brand.bookingLabel}
        </ButtonLink>
      </div>
    </Container>
  );
}
