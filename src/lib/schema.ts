import type { Lang } from './i18n';
import { AUTHOR, ENTERPRISE_IT, MARTES, SECTIONS, SITE, absolute, type SectionId } from './site';
import { articlePath, langPath, lastChange, ogPath, plainText, type Article } from './articles';

type Node = Record<string, unknown>;

const PERSON_ID = `${SITE.url}/#andrea`;
const WEBSITE_ID = `${SITE.url}/#website`;
const personRef = { '@id': PERSON_ID };

export const graph = (...nodes: Node[]): Node => ({ '@context': 'https://schema.org', '@graph': nodes });

export const person = (): Node => ({
  '@type': 'Person',
  '@id': PERSON_ID,
  name: AUTHOR.name,
  url: `${SITE.url}/`,
  jobTitle: 'Co-founder & CTO',
  description: SITE.description,
  worksFor: { '@type': 'Organization', name: MARTES.name, url: MARTES.url },
  alumniOf: [
    { '@type': 'CollegeOrUniversity', name: 'Sapienza University of Rome', url: 'https://www.uniroma1.it/' },
    { '@type': 'CollegeOrUniversity', name: 'University of Geneva', url: 'https://www.unige.ch/' },
  ],
  address: { '@type': 'PostalAddress', addressLocality: 'Rome', addressCountry: 'IT' },
  knowsLanguage: ['it', 'en', 'es', 'fr'],
  knowsAbout: [
    'AI agents',
    'Agentic engineering',
    'Cloud infrastructure',
    'Retrieval-augmented generation',
    'Machine learning',
    'Computer vision',
    'Workflow automation',
    'Computational physics',
  ],
  sameAs: [AUTHOR.linkedin, AUTHOR.github],
});

export const website = (): Node => ({
  '@type': 'WebSite',
  '@id': WEBSITE_ID,
  url: `${SITE.url}/`,
  name: SITE.name,
  description: SITE.description,
  inLanguage: 'en',
  author: personRef,
  publisher: personRef,
});

export const breadcrumbs = (trail: { name: string; path: string }[]): Node => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((step, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: step.name,
    item: absolute(step.path),
  })),
});

export const collectionPage = (name: string, description: string, path: string, articles: Article[], lang: Lang = 'en'): Node => ({
  '@type': 'CollectionPage',
  '@id': absolute(path),
  url: absolute(path),
  name,
  description,
  inLanguage: lang,
  isPartOf: { '@id': WEBSITE_ID },
  author: personRef,
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: articles.map((article, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absolute(articlePath(article)),
      name: article.data.title,
    })),
  },
});

export function articleNodes(article: Article): Node[] {
  const { data } = article;
  const url = absolute(articlePath(article));
  const lang = article.lang ?? 'en';
  const english = SECTIONS[data.section as SectionId];
  const section = { title: lang === 'it' ? ENTERPRISE_IT.title : english.title, path: langPath(english.path, lang) };
  const nodes: Node[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      mainEntityOfPage: url,
      url,
      headline: data.title,
      description: data.description,
      abstract: data.summary,
      image: absolute(ogPath(article)),
      datePublished: data.date.toISOString(),
      dateModified: lastChange(article).toISOString(),
      inLanguage: lang,
      ...(lang === 'it' && { translationOfWork: { '@id': `${absolute(articlePath(article, 'en'))}#article` } }),
      articleSection: section.title,
      keywords: data.tags.join(', '),
      wordCount: plainText(article).split(' ').length,
      author: personRef,
      publisher: personRef,
      isPartOf: { '@id': WEBSITE_ID },
      ...(data.sources.length > 0 && {
        citation: data.sources.map((source) => ({
          '@type': 'CreativeWork',
          name: source.title,
          url: source.url,
          publisher: { '@type': 'Organization', name: source.publisher },
        })),
      }),
    },
    breadcrumbs([
      { name: 'Home', path: '/' },
      { name: 'Blog', path: '/blog/' },
      { name: section.title, path: section.path },
      { name: data.title, path: articlePath(article) },
    ]),
  ];
  if (data.faq.length > 0) {
    nodes.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: data.faq.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    });
  }
  return nodes;
}
