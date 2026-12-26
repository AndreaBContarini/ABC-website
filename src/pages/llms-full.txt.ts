import type { APIRoute } from 'astro';
import { allArticles, articlePath, isoDay, lastChange, plainBody } from '@/lib/articles';
import { SECTIONS, SITE, absolute } from '@/lib/site';

export const GET: APIRoute = async () => {
  const articles = (await allArticles()).map(({ data, ...rest }) => {
    const article = { data, ...rest } as Parameters<typeof plainBody>[0];
    const facts = data.facts.map((fact) => `- ${fact.label}: ${fact.value}`).join('\n');
    const faq = data.faq.map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n');
    const sources = data.sources.map((source) => `- [${source.title}](${source.url}), ${source.publisher}`).join('\n');
    return [
      `# ${data.title}`,
      `URL: ${absolute(articlePath(article))}\nSection: ${SECTIONS[data.section].title}\nPublished: ${isoDay(data.date)}\nUpdated: ${isoDay(lastChange(article))}\nAuthor: ${SITE.name}`,
      data.summary,
      facts && `## At a glance\n\n${facts}`,
      plainBody(article),
      faq && `## Questions and answers\n\n${faq}`,
      sources && `## Sources\n\n${sources}`,
    ]
      .filter(Boolean)
      .join('\n\n');
  });
  return new Response(`${articles.join('\n\n---\n\n')}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
