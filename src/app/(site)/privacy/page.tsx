import type { Metadata } from 'next';
import { site } from '@/content/site';
import { Container } from '@/components/ui/Section';
import { TodoNote } from '@/components/ui/Todo';

export const metadata: Metadata = {
  title: 'Privacy',
  description: `How ${site.brand.name} handles the information you share through the contact form, booking and email.`,
  alternates: { canonical: '/privacy' },
};

// TODO: review. This is a plain-language draft, not legal advice. Check it fits how you actually work.
const LAST_UPDATED = '30 November 2026';

export default function PrivacyPage() {
  const { brand } = site;
  const email = (
    <a href={`mailto:${brand.email}`} className="link">
      {brand.email}
    </a>
  );

  return (
    <Container className="py-16 sm:py-20">
      <article className="max-w-prose">
        <p className="mono-label text-soft"><span aria-hidden className="text-red">&gt; </span>Privacy</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-[-0.03em] text-fg">Privacy notice</h1>
        <p className="mt-3 font-mono text-[13px] text-muted">Last updated {LAST_UPDATED}</p>
        <TodoNote text="TODO: review this privacy notice before launch" />

        <div className="mt-10 space-y-8 text-[17px] text-soft [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-fg [&_strong]:text-fg [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          <section>
            <h2>Who I am</h2>
            <p>
              {brand.name} is a small development studio run by {brand.founder}, based in {brand.location}. If you have any
              question about your data, email {email}.
            </p>
          </section>

          <section>
            <h2>What I collect</h2>
            <ul>
              <li>
                <strong>Contact form:</strong> your name, email, optional phone or WhatsApp number, and your message. These are
                sent to me by email through Formspree (formspree.io) and a copy is stored in a MySQL database hosted by Hostinger.
              </li>
              <li>
                <strong>Booking a call:</strong> bookings go through Calendly. Calendly collects the details you enter (such as
                name, email and answers to booking questions) and shares them with me so I can run the call. Calendly’s own
                privacy policy applies.
              </li>
              <li>
                <strong>Email and WhatsApp:</strong> if you write to me, I keep the conversation in my inbox or WhatsApp.
              </li>
              <li>
                <strong>Server logs:</strong> the site is hosted on Vercel, which keeps standard technical logs (such as IP
                address and browser type) for security and reliability.
              </li>
              <li>
                <strong>Visit statistics:</strong> I count visits with my own simple, cookieless analytics. For each page view I
                store the page, the referring website, any campaign tags in the link, your country (from the hosting provider),
                device type, browser and operating system. To count unique visitors I store a code made from a one-way hash of
                your IP address, browser and the date, which changes every day. Your IP address itself is not stored, and the
                code can’t be used to follow you from one day to the next. I also count clicks on buttons like “Book a
                call”. If your browser sends Do Not Track or Global Privacy Control, nothing is recorded.
              </li>
            </ul>
            <p>This site does not use cookies for visitors, advertising trackers or third-party analytics.</p>
          </section>

          <section>
            <h2>Why I use it</h2>
            <p>
              Only to reply to you, prepare for and run our call, send a quote, and do the work if we agree to work together.
              I don’t sell or rent your information, and I don’t add you to a newsletter.
            </p>
          </section>

          <section>
            <h2>Cold emails from me</h2>
            <p>
              If I emailed you first, I found your business address from public sources because I thought my services might
              be relevant. To stop hearing from me, reply with “remove” or email {email}. I’ll take you off my list and won’t
              contact you again.
            </p>
          </section>

          <section>
            <h2>How long I keep it</h2>
            <p>
              Messages from people who don’t become clients are deleted within 12 months. Client records are kept as long as
              needed for the project and for tax and accounting rules. Visit statistics are kept for up to 13 months.
            </p>
          </section>

          <section>
            <h2>Your rights</h2>
            <p>
              You can ask to see, correct or delete the information I hold about you at any time. Email {email} and I’ll
              handle it within 30 days.
            </p>
          </section>
        </div>
      </article>
    </Container>
  );
}
