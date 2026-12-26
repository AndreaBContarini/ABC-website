# ABC-website

Personal website of Andrea Belli Contarini. How it is built and how to add an article: `README.md`.
This repository is public: no client data, private paths or keys.

## Enterprise AI articles: always in English and in Italian

Andrea's rule, 26 December 2026.
Every article in the Enterprise AI section is written in both languages, in the same piece of work.
English is the default: `/enterprise-ai/<slug>/`. Italian is one click away: `/it/enterprise-ai/<slug>/`.

1. Write the English article in `src/content/projects/<slug>.mdx`, with `section: enterprise` and the next `order`.
2. Write the Italian one in `src/content/it/<slug>.mdx`, with the same file name. Date, order and section come from the English file.
3. Figures are one component for both languages. The texts sit in `{ en: {...}, it: {...} }[langOf(Astro.url)]`, and the numbers used for drawing are shared. Scripts in the browser read `document.documentElement.lang`.
4. A change to a fact goes into both files. `npm test` stops the deploy when an article has no Italian version, or when sections, figures, links or numbers differ.

The Italian text is written for Italian owners and executives, not translated word for word:
short, plain sentences, Italian number format (16.000 and 4,5), Italian names for institutions, no English word when a normal Italian one exists.

## Content

- Readers are Italian owners and executives: open with Italian data or an Italian case, then bring studies from abroad.
- Every claim has its original source and, when there is one, the evidence against it. A survey does not prove a cause.
- Andrea is a physicist, co-founder and CTO. Never "engineer".

## Publishing

`npm run deploy`, then push to `main`: the site and the repository always match.
