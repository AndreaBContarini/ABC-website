import type { APIRoute } from 'astro';
import { absolute } from '@/lib/site';

/** Everyone is welcome, AI crawlers included. */
const body = `User-agent: *
Allow: /
Disallow: /api/

User-agent: Cloudflare-AI-Search
Allow: /
Sitemap: ${absolute('/sitemap-ai.xml')}

Sitemap: ${absolute('/sitemap.xml')}
`;

export const GET: APIRoute = () => new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
