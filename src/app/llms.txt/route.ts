import { isFilled, site } from '@/content/site';
import { getContent } from '@/lib/content';

// Static plain-text summary for AI agents and LLM crawlers, generated from src/content/site.ts.
export const dynamic = 'force-static';
export const revalidate = 600;

function line(label: string, value: string) {
  return isFilled(value) ? `${label}: ${value}` : null;
}

export async function GET() {
  const content = await getContent();
  const { brand, url } = site;
  const out: (string | null)[] = [
    `# ${brand.name}`,
    '',
    `> ${site.seo.description}`,
    '',
    `- [Website](${url})`,
    `- Founder: ${brand.founder} (${brand.role})`,
    `- Location: ${brand.location}, ${brand.timezone}`,
    line('- Working hours', brand.workingHours),
    `- [Book a 30-min call](${brand.bookingUrl})`,
    `- [Email ${brand.email}](mailto:${brand.email})`,
    `- [WhatsApp ${brand.whatsapp.display}](${brand.whatsapp.url})`,
    `- [GitHub](${brand.socials.github})`,
    `- [LinkedIn](${brand.socials.linkedin})`,
    '',
    '## Services',
  ];

  for (const s of content.services) {
    out.push('', `### ${s.title}${s.label ? ` (${s.label})` : ''}`, line('For', s.forWho));
    if (s.outcomes.length) out.push(`Outcomes: ${s.outcomes.join('; ')}.`);
    if (s.deliverables.length) out.push(`Deliverables: ${s.deliverables.join('; ')}.`);
    out.push(isFilled(s.priceFrom) ? `Projects from: ${s.priceFrom}` : `Price: ${content.pricing.fallback}`);
    out.push(line('Typical timeline', s.timeline));
    out.push(`[Details](${url}/#service-${s.id})`);
  }

  if (content.caseStudies.length) out.push('', '## Case studies (client work)');
  for (const c of content.caseStudies) {
    out.push('', `### ${c.client}: ${c.title}`, line('Client type', c.clientType));
    out.push(line('Problem', c.problem), line('Solution', c.solution));
    out.push(line('Result', c.result));
    const stack = c.stack.filter(isFilled);
    if (stack.length) out.push(`Stack: ${stack.join(', ')}`);
    if (c.link) out.push(`[Live site](${c.link})`);
  }

  const demos = content.demos.filter((d) => isFilled(d.link));
  if (demos.length) {
    out.push('', '## Demos (not client work)');
    for (const d of demos) out.push(`- [${d.title}](${d.link})${d.description ? `: ${d.description}` : ''}`);
  }

  out.push('', '## How we work');
  site.process.forEach((p, i) => out.push(`${i + 1}. ${p.step}: ${p.detail}`));

  out.push('', '## FAQ');
  for (const f of site.faq) if (isFilled(f.a)) out.push('', `Q: ${f.q}`, `A: ${f.a}`);

  out.push('', `[Privacy notice](${url}/privacy)`, '');

  const body = out.filter((l): l is string => l !== null).join('\n');
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
