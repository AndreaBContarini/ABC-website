import { allArticles, articlePath, isoDay, lastChange } from './articles';
import { SECTIONS, absolute } from './site';

/** Pages with the day of their last change. A list changes when its newest article does. */
export async function sitemapPages(): Promise<{ url: string; lastmod: string }[]> {
  const articles = await allArticles();
  const newest = (list: typeof articles) => isoDay(new Date(Math.max(...list.map((a) => lastChange(a).getTime()))));
  return [
    { url: absolute('/'), lastmod: newest(articles) },
    { url: absolute('/blog/'), lastmod: newest(articles) },
    ...Object.values(SECTIONS).map((section) => ({
      url: absolute(section.path),
      lastmod: newest(articles.filter((article) => article.data.section === section.id)),
    })),
    { url: absolute('/cv/'), lastmod: '2026-12-26' },
    ...articles.map((article) => ({ url: absolute(articlePath(article)), lastmod: isoDay(lastChange(article)) })),
  ];
}

export async function sitemapResponse(): Promise<Response> {
  const pages = await sitemapPages();
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(({ url, lastmod }) => `  <url><loc>${url}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
