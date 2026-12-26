import type { APIRoute } from 'astro';
import { allArticles, articlePath } from '@/lib/articles';
import { AUTHOR, SECTIONS, SITE, absolute } from '@/lib/site';

const escape = (text: string) =>
  text.replace(/[<>&'"]/g, (char) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' })[char]!);

export const GET: APIRoute = async () => {
  const items = (await allArticles()).map((article) => {
    const url = absolute(articlePath(article));
    return `    <item>
      <title>${escape(article.data.title)}</title>
      <link>${url}</link>
      <guid>${url}</guid>
      <pubDate>${article.data.date.toUTCString()}</pubDate>
      <category>${escape(SECTIONS[article.data.section].title)}</category>
      <description>${escape(article.data.summary)}</description>
    </item>`;
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(`${SITE.name}, personal blog`)}</title>
    <link>${absolute('/blog/')}</link>
    <description>${escape(SITE.description)}</description>
    <language>en</language>
    <managingEditor>${AUTHOR.email} (${AUTHOR.name})</managingEditor>
    <atom:link href="${absolute('/rss.xml')}" rel="self" type="application/rss+xml"/>
${items.join('\n')}
  </channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
