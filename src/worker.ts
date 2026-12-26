/**
 * The site is static: Cloudflare serves the files in ./dist on its own.
 * This Worker only answers what a file cannot, which today is /api/search,
 * the semantic search backed by Cloudflare AI Search.
 */
interface Env {
  AI: {
    autorag(name: string): {
      search(options: { query: string; max_num_results?: number }): Promise<unknown>;
    };
  };
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const AI_SEARCH_INDEX = 'bitter-truth-ae07';
const MAX_QUERY_LENGTH = 300;

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...CORS },
  });
}

async function search(url: URL, env: Env): Promise<Response> {
  const query = url.searchParams.get('q')?.trim();
  if (!query) return json({ error: 'Missing query parameter: q' }, 400);
  if (query.length > MAX_QUERY_LENGTH) return json({ error: 'Query too long' }, 400);

  try {
    return json(await env.AI.autorag(AI_SEARCH_INDEX).search({ query, max_num_results: 5 }));
  } catch (error) {
    console.error('AI Search failed', error);
    return json({ error: 'Search failed' }, 500);
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/search') {
      return request.method === 'OPTIONS'
        ? new Response(null, { status: 204, headers: CORS })
        : search(url, env);
    }
    return env.ASSETS.fetch(request);
  },
};
