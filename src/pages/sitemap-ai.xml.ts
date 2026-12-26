import type { APIRoute } from 'astro';
import { sitemapResponse } from '@/lib/sitemap';

/** Same pages as sitemap.xml: the Cloudflare AI Search index is configured to read this address. */
export const GET: APIRoute = () => sitemapResponse();
