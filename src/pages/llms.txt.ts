import type { APIRoute } from 'astro';
import { allArticles, articlePath } from '@/lib/articles';
import { AUTHOR, MARTES, SECTIONS, SITE, absolute } from '@/lib/site';

/** Short guide for language models: who the author is and where each article lives. */
export const GET: APIRoute = async () => {
  const articles = await allArticles();
  const sections = Object.values(SECTIONS).map((section) => {
    const list = articles.filter((article) => article.data.section === section.id);
    return `## ${section.title}\n\n${list
      .map((article) => `- [${article.data.title}](${absolute(articlePath(article))}): ${article.data.description}`)
      .join('\n')}`;
  });
  const italian = (await allArticles('enterprise', 'it'))
    .map((article) => `- [${article.data.title}](${absolute(articlePath(article))}): ${article.data.description}`)
    .join('\n');
  const body = `# ${SITE.name}

> ${SITE.description}

Andrea Belli Contarini is a physicist, co-founder of Martes AI (Rome, 2024) and its CTO since December 2025. MSc in Physics at Sapienza University of Rome, 110/110 with honours, with a research thesis at the University of Geneva. Previously AI Software Engineer at GenieAI (Boston) and Data Analyst at SAS Institute.

- Contact: ${AUTHOR.email}
- LinkedIn: ${AUTHOR.linkedin}
- GitHub: ${AUTHOR.github}
- Company: ${MARTES.url}
- CV: ${absolute('/cv/')}
- Full text of every article: ${absolute('/llms-full.txt')}

${sections.join('\n\n')}

## Enterprise AI, in Italian

${italian}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
