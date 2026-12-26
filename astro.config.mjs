import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import { rehypeArticle } from './src/lib/rehype-article.mjs';

export default defineConfig({
  site: 'https://andre-personal-website.martes-ai.workers.dev',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  integrations: [mdx()],
  markdown: {
    rehypePlugins: [rehypeArticle],
    shikiConfig: { theme: 'vesper' },
  },
});
