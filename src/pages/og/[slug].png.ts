import type { APIRoute, GetStaticPaths } from 'astro';
import { allArticles } from '@/lib/articles';
import { socialImage } from '@/lib/og';
import { AUTHOR, SECTIONS } from '@/lib/site';

export const getStaticPaths: GetStaticPaths = async () => [
  { params: { slug: 'home' }, props: { title: 'From particle physics to AI at work', label: AUTHOR.role } },
  ...(await allArticles()).map((article) => ({
    params: { slug: article.id },
    props: { title: article.data.title, label: SECTIONS[article.data.section].title },
  })),
];

export const GET: APIRoute = async ({ params, props }) => {
  const image = await socialImage(props.title, props.label, params.slug === 'home' ? 'jet-flavor-tagging' : params.slug!);
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/png' } });
};
