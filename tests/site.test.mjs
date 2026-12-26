/** Checks on the built site in ./dist: run `npm run build` first. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { load } from 'cheerio';

const DIST = 'dist';
const ORIGIN = 'https://andre-personal-website.martes-ai.workers.dev';

const files = readdirSync(DIST, { recursive: true }).map(String);
const read = (file) => readFileSync(join(DIST, file), 'utf8');
const pages = files
  .filter((file) => file.endsWith('.html') && !file.startsWith('google'))
  .map((file) => ({ file, path: `/${file.replace(/index\.html$/, '')}`, $: load(read(file)) }));
const indexed = pages.filter((page) => page.file !== '404.html');
const articles = indexed.filter((page) => /^\/(research-projects|automation-projects|enterprise-ai)\/.+\/$/.test(page.path));
const italian = indexed.filter((page) => /^\/it\/enterprise-ai\/.+\/$/.test(page.path));
const redirects = read('_redirects').trim().split('\n').map((line) => line.split(' '));

/** This Italian text came out first on the Martes AI blog, which search engines should prefer. */
const FIRST_ON_MARTES = '/it/enterprise-ai/only-6-percent-of-companies-profit-from-ai/';

/** Addresses that were online before the redesign. */
const PUBLISHED = [
  '/', '/cv/', '/search/', '/portfolio/', '/research-projects/', '/automation-projects/',
  '/research-projects/cost-optimized-rag-agent/', '/research-projects/ai-file-operations-agent/',
  '/research-projects/beyblade-detection-tracking/', '/research-projects/lung-ct-scan-segmentation/',
  '/research-projects/ml-nmr-imaging/', '/research-projects/jet-flavor-tagging/',
  '/research-projects/lennard-jones-molecular-dynamics/', '/automation-projects/santa-lucia-eye-clinic/',
  '/automation-projects/whatsapp-agent-travel-agency/', '/automation-projects/scientific-newsletter-agent/',
  '/automation-projects/kerby-email-agent-kerberos-energy/', '/automation-projects/whatsapp-reporting-buildup-fm/',
  '/research-projects/only-6-percent-of-companies-profit-from-ai/',
  '/research-projects/if-ai-does-junior-work-where-will-seniors-come-from/',
  '/research-projects/how-much-can-you-trust-ai-at-work/',
  '/research-projects/how-much-money-is-lost-between-contract-and-invoice/',
  '/research-projects/why-employees-dont-use-the-ai-you-bought/',
  '/research-projects/can-ai-keep-track-of-company-projects/',
  '/research-projects/decisions-a-ceo-cannot-delegate-to-ai/',
  '/research-projects/what-can-ai-find-out-about-a-company/',
  '/research-projects/is-your-ai-project-creating-value/',
  '/content/research-projects', '/content/automation-projects',
  '/assets/CV_Andrea_Belli_Contarini.pdf', '/assets/Resume_ABC.pdf',
  '/robots.txt', '/sitemap.xml', '/sitemap-ai.xml', '/google353b1272ab0bf3dd.html',
];

const served = (path) => {
  const file = path.endsWith('/') ? `${path}index.html` : path;
  return existsSync(join(DIST, file));
};
const resolves = (path) => served(path) || redirects.some(([from, to]) => from === path && served(to));

test('every address published before still answers', () => {
  assert.deepEqual(PUBLISHED.filter((path) => !resolves(path)), []);
});

test('every page has its own title, description, canonical and one h1', () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const { path, $ } of indexed) {
    const title = $('head > title').text();
    const description = $('meta[name=description]').attr('content') ?? '';
    assert.ok(title.length >= 10 && title.length <= 70, `${path}: title of ${title.length} characters`);
    assert.ok(description.length >= 70 && description.length <= 160, `${path}: description of ${description.length} characters`);
    assert.ok(!titles.has(title) && !descriptions.has(description), `${path}: repeated title or description`);
    titles.add(title);
    descriptions.add(description);
    const canonical = $('link[rel=canonical]').attr('href');
    assert.equal(canonical, path === FIRST_ON_MARTES ? 'https://www.martes-ai.com/blog/perche-ai-non-si-vede-nei-conti/' : ORIGIN + path);
    assert.equal($('h1').length, 1, `${path}: h1`);
    assert.equal($('html').attr('lang'), path.startsWith('/it/') ? 'it' : 'en');
  }
});

test('internal links, anchors and files exist', () => {
  const broken = [];
  for (const { path, $ } of pages) {
    $('a[href], img[src], script[src], link[href]').each((_, element) => {
      const raw = $(element).attr('href') ?? $(element).attr('src');
      if (/^(https?:|mailto:|data:)/.test(raw) && !raw.startsWith(ORIGIN)) return;
      const url = new URL(raw, ORIGIN + path);
      if (!served(decodeURI(url.pathname))) return broken.push(`${path} -> ${raw}`);
      if (url.hash) {
        const target = pages.find((page) => page.path === url.pathname);
        if (!target?.$(`[id="${decodeURIComponent(url.hash.slice(1))}"]`).length) broken.push(`${path} -> ${raw}`);
      }
    });
    $('[srcset]').each((_, element) => {
      for (const part of $(element).attr('srcset').split(',')) {
        const src = part.trim().split(' ')[0];
        if (!served(src)) broken.push(`${path} -> ${src}`);
      }
    });
  }
  assert.deepEqual(broken, []);
});

test('ids are unique, images have alt text and headings do not skip levels', () => {
  for (const { path, $ } of pages) {
    const ids = $('[id]').map((_, element) => $(element).attr('id')).get();
    assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], `${path}: repeated ids`);
    assert.equal($('img:not([alt])').length, 0, `${path}: image without alt`);
    let previous = 1;
    $('main :is(h1,h2,h3,h4)').each((_, element) => {
      const level = Number(element.tagName[1]);
      assert.ok(level <= previous + 1, `${path}: h${previous} followed by h${level}`);
      previous = level;
    });
  }
});

test('nothing is loaded from other domains', () => {
  for (const { path, $ } of pages) {
    const external = $('script[src], img[src], iframe[src], link[rel=stylesheet], link[rel=preload]')
      .map((_, element) => $(element).attr('src') ?? $(element).attr('href')).get()
      .filter((url) => /^(https?:)?\/\//.test(url));
    assert.deepEqual(external, [], path);
  }
});

test('articles carry structured data that matches the page', () => {
  assert.ok(articles.length >= 14);
  for (const { path, $ } of articles) {
    const graph = JSON.parse($('script[type="application/ld+json"]').text())['@graph'];
    const post = graph.find((node) => node['@type'] === 'BlogPosting');
    assert.equal(post.url, ORIGIN + path);
    assert.equal(post.headline, $('h1').text());
    assert.ok(served(new URL(post.image).pathname), `${path}: social image`);
    assert.ok(graph.some((node) => node['@type'] === 'Person' && node['@id'] === post.author['@id']), `${path}: author`);
    assert.equal(graph.find((node) => node['@type'] === 'BreadcrumbList').itemListElement.length, 4);
    const text = $('main').text();
    for (const { name, acceptedAnswer } of graph.find((node) => node['@type'] === 'FAQPage')?.mainEntity ?? []) {
      assert.ok(text.includes(name) && text.includes(acceptedAnswer.text), `${path}: hidden question "${name}"`);
    }
  }
});

test('sitemaps, feed and files for language models list every article', () => {
  for (const file of ['sitemap.xml', 'sitemap-ai.xml']) {
    const urls = [...read(file).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    const expected = indexed.map((page) => ORIGIN + page.path).filter((url) => !url.endsWith('/search/') && !url.endsWith(FIRST_ON_MARTES));
    assert.deepEqual([...urls].sort(), expected.sort(), file);
  }
  for (const file of ['rss.xml', 'llms.txt', 'llms-full.txt']) {
    const body = read(file);
    for (const { path } of articles) assert.ok(body.includes(ORIGIN + path), `${file}: ${path}`);
  }
  // The plain-text version must keep the whole article, side notes included.
  const fullText = read('llms-full.txt').replace(/[*_`]|\]\([^)]*\)|\[/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ');
  for (const { path, $ } of articles) {
    $('.main > .prose:first-child > :is(p, h2, h3), .main .note > p:not(.note-title)').each((_, element) => {
      const start = $(element).text().trim().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').slice(0, 40);
      assert.ok(fullText.includes(start), `llms-full.txt misses "${start}" of ${path}`);
    });
  }
  assert.doesNotMatch(read('llms-full.txt'), /^import |<svg|class=|\{\[/m);
  const robots = read('robots.txt');
  assert.match(robots, /Sitemap: .*\/sitemap\.xml/);
  assert.match(robots, /Cloudflare-AI-Search[\s\S]*sitemap-ai\.xml/);
});

test('the blog menu leads to both blogs', () => {
  const { $ } = pages.find((page) => page.path === '/');
  const links = $('#blog-menu a').map((_, element) => $(element).attr('href')).get();
  assert.deepEqual(links, ['https://www.martes-ai.com/blog/', '/blog/', '/enterprise-ai/', '/research-projects/', '/automation-projects/']);
});

test('answers stay closed until the question is opened', () => {
  const withQuestions = articles.filter(({ $ }) => $('.faq').length > 0);
  assert.ok(withQuestions.length > 0);
  for (const { path, $ } of withQuestions) {
    assert.ok($('.faq details').length > 0, `${path}: questions are not in boxes`);
    assert.equal($('.faq details[open]').length, 0, `${path}: an answer starts open`);
    $('.faq details').each((_, item) => {
      assert.ok($(item).find('summary h3').text().trim(), `${path}: box without a question`);
      assert.ok($(item).children('p').text().trim(), `${path}: box without an answer`);
    });
  }
});

test('the Enterprise AI series runs from the first article to the last', () => {
  const { $ } = pages.find((page) => page.path === '/enterprise-ai/');
  const paths = $('main .card-grid a').map((_, element) => $(element).attr('href')).get();
  const shown = [...new Set(paths)];
  assert.equal(shown.length, articles.filter((page) => page.path.startsWith('/enterprise-ai/')).length);
  assert.equal(shown[0], '/enterprise-ai/only-6-percent-of-companies-profit-from-ai/');
  assert.equal(shown[1], '/enterprise-ai/if-ai-does-junior-work-where-will-seniors-come-from/');
  assert.equal(shown[8], '/enterprise-ai/is-your-ai-project-creating-value/');
});

test('every Enterprise AI article can be read in Italian, with the same facts', () => {
  const links = ($) => $('.main a[href^=http]').map((_, element) => $(element).attr('href')).get().sort();
  // 16,000.5 and 16.000,5 are the same number: only the digits count.
  const numbers = ($) => {
    const article = $('main > article').clone();
    article.find('style, script, .languages, .byline').remove(); // .byline has the reading time
    // Cells and labels next to each other must not become one number.
    const text = article.html().replace(/<[^>]*>/g, ' ').replace(/&nbsp;|&#xa0;/g, ' ');
    const found = text.replace(/(\d)[.,\u00a0\u202f](?=\d)/g, '$1').match(/\d+/g);
    return [...new Set(found)].sort();
  };
  for (const english of articles.filter((page) => page.path.startsWith('/enterprise-ai/'))) {
    const translated = italian.find((page) => page.path === `/it${english.path}`);
    assert.ok(translated, `${english.path}: write src/content/it/${english.path.split('/')[2]}.mdx`);
    for (const { path, $ } of [english, translated]) {
      const offered = $('.languages a').map((_, element) => $(element).attr('href')).get();
      assert.deepEqual(offered, [english.path, translated.path], `${path}: language switch`);
      const alternates = $('link[hreflang]').map((_, element) => $(element).attr('hreflang')).get();
      assert.deepEqual(alternates, translated.path === FIRST_ON_MARTES ? [] : ['en', 'it', 'x-default'], path);
    }
    assert.equal(translated.$('.main h2').length, english.$('.main h2').length, `${translated.path}: sections`);
    assert.equal(translated.$('.main figure').length, english.$('.main figure').length, `${translated.path}: figures`);
    assert.deepEqual(links(translated.$), links(english.$), `${translated.path}: links`);
    assert.deepEqual(numbers(translated.$), numbers(english.$), `${translated.path}: numbers`);
  }
});
