import type { APIRoute, GetStaticPaths } from 'astro';
import { allArticles, ogSlug } from '@/lib/articles';
import { socialImage } from '@/lib/og';
import { AUTHOR, ENTERPRISE_IT, SECTIONS } from '@/lib/site';

export const getStaticPaths: GetStaticPaths = async () => [
  { params: { slug: 'home' }, props: { title: 'From particle physics to AI at work', label: AUTHOR.role, cover: 'jet-flavor-tagging' } },
  ...[...(await allArticles()), ...(await allArticles('enterprise', 'it'))].map((article) => ({
    params: { slug: ogSlug(article) },
    props: {
      title: article.data.title,
      label: article.lang === 'it' ? ENTERPRISE_IT.title : SECTIONS[article.data.section].title,
      cover: article.id,
    },
  })),
];

export const GET: APIRoute = async ({ props }) => {
  const image = await socialImage(props.title, props.label, props.cover);
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
};
