import { getCollection, type CollectionEntry } from 'astro:content';
import type { Lang } from './i18n';
import { SECTIONS, type SectionId } from './site';

export type Article = CollectionEntry<'projects'> & { lang?: Lang; canonical?: string };

const byOrder = (a: Article, b: Article) => (a.data.order ?? 0) - (b.data.order ?? 0);

/** The articles that have an Italian version, with its text in place of the English one. */
async function inItalian(english: Article[]): Promise<Article[]> {
  const translations = await getCollection('it');
  return english.flatMap((article) => {
    const translation = translations.find(({ id }) => id === article.id);
    if (!translation) return [];
    const { canonical, ...data } = translation.data;
    return [{ ...article, body: translation.body, data: { ...article.data, ...data }, lang: 'it' as const, canonical }];
  });
}

/** Newest first. The Enterprise AI section is a series: on its own it runs from the first article to the last. */
export async function allArticles(section?: SectionId, lang: Lang = 'en'): Promise<Article[]> {
  const english = await getCollection('projects', ({ data }) => !data.draft || import.meta.env.DEV);
  const entries = lang === 'en' ? english : await inItalian(english);
  return entries
    .filter((entry) => !section || entry.data.section === section)
    .sort((a, b) => (section === 'enterprise' ? 0 : b.data.date.getTime() - a.data.date.getTime()) || byOrder(a, b));
}

export const langPath = (path: string, lang: Lang = 'en') => (lang === 'it' ? `/it${path}` : path);
export const articlePath = (article: Article, lang = article.lang) =>
  langPath(`${SECTIONS[article.data.section].path}${article.id}/`, lang);
export const ogSlug = (article: Article) => (article.lang === 'it' ? `${article.id}-it` : article.id);
export const ogPath = (article: Article) => `/og/${ogSlug(article)}.png`;
export const lastChange = (article: Article) => article.data.updated ?? article.data.date;

/** The articles named in the front matter, then the most recent of the same section. */
export function relatedTo(article: Article, all: Article[], count = 3): Article[] {
  const others = all.filter((other) => other.id !== article.id);
  const named = article.data.related.flatMap((id) => others.filter((other) => other.id === id));
  const rest = others.filter((other) => !named.includes(other) && other.data.section === article.data.section);
  return [...named, ...rest].slice(0, count);
}

const LOCALES: Record<Lang, string> = { en: 'en-GB', it: 'it-IT' };
export const monthYear = (date: Date, lang: Lang = 'en') =>
  date.toLocaleDateString(LOCALES[lang], { month: 'short', year: 'numeric', timeZone: 'UTC' });
export const fullDate = (date: Date, lang: Lang = 'en') =>
  date.toLocaleDateString(LOCALES[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * Drops the component tags and keeps the text between them. A regular
 * expression is not enough: attributes can hold objects, arrows and quotes.
 */
function dropComponents(source: string): string {
  let out = '';
  let at = 0;
  while (at < source.length) {
    if (!/^<\/?[A-Z]/.test(source.slice(at, at + 3))) {
      out += source[at++];
      continue;
    }
    let depth = 0;
    let quote = '';
    for (; at < source.length; at++) {
      const char = source[at];
      if (quote) {
        if (char === '\\') at++;
        else if (char === quote) quote = '';
      } else if (char === '"' || char === "'" || char === '`') quote = char;
      else if (char === '{') depth++;
      else if (char === '}') depth--;
      else if (char === '>' && depth === 0) break;
    }
    at++;
  }
  return out;
}

/** Article body without imports, components, drawings and tags: what a reader reads. */
export function plainBody(article: Article): string {
  return dropComponents((article.body ?? '').replace(/^import .*$/gm, ''))
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<svg[\s\S]*?<\/svg>/g, '')
    .replace(/<\/?[a-zA-Z][^>]*>/g, '')
    .replace(/\n[ \t]+\n/g, '\n\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function plainText(article: Article): string {
  return plainBody(article)
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#*_`>|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const readingMinutes = (article: Article) =>
  Math.max(1, Math.round(plainText(article).split(' ').length / 220));
