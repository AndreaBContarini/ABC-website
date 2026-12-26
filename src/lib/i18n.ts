/**
 * English is the default language. The Enterprise AI articles also exist in
 * Italian, under /it/, one file per article in src/content/it.
 */
export type Lang = 'en' | 'it';

/** Components inside an article read their language from the address of the page. */
export const langOf = (url: URL): Lang => (url.pathname.startsWith('/it/') ? 'it' : 'en');

export const LANGUAGE_NAMES: Record<Lang, string> = { en: 'English', it: 'Italiano' };

export const UI = {
  en: {
    language: 'Language',
    skip: 'Skip to content',
    breadcrumb: 'Breadcrumb',
    updated: 'updated',
    minutes: 'min read',
    short: 'In short',
    glance: 'At a glance',
    contents: 'On this page',
    faq: 'Questions and answers',
    sources: 'Sources',
    topics: 'Topics',
    related: 'Keep reading',
    all: 'All articles',
    articles: 'Articles',
    read: 'Read',
  },
  it: {
    language: 'Lingua',
    skip: 'Vai al contenuto',
    breadcrumb: 'Percorso',
    updated: 'aggiornato il',
    minutes: 'min di lettura',
    short: 'In breve',
    glance: 'In sintesi',
    contents: 'In questa pagina',
    faq: 'Domande e risposte',
    sources: 'Fonti',
    topics: 'Argomenti',
    related: 'Continua a leggere',
    all: 'Tutti gli articoli in italiano',
    articles: 'Articoli',
    read: 'Leggi',
  },
} as const satisfies Record<Lang, Record<string, string>>;
