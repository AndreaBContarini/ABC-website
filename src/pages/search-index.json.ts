import type { APIRoute } from 'astro';
import { allArticles, articlePath, plainText } from '@/lib/articles';
import type { SearchEntry } from '@/lib/search';
import { SECTIONS } from '@/lib/site';

export const GET: APIRoute = async () => {
  const entries: SearchEntry[] = (await allArticles()).map((article) => ({
    path: articlePath(article),
    title: article.data.title,
    section: SECTIONS[article.data.section].title,
    tags: article.data.tags.join(' '),
    description: article.data.description,
    text: `${article.data.summary} ${plainText(article)} ${article.data.faq.map(({ q, a }) => `${q} ${a}`).join(' ')}`,
  }));
  return new Response(JSON.stringify(entries), { headers: { 'Content-Type': 'application/json' } });
};
