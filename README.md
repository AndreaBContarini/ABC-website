<p align="center">
  <a href="https://andre-personal-website.martes-ai.workers.dev">
    <img src=".github/readme/banner.svg" alt="Andrea Belli Contarini, physicist, co-founder and CTO of Martes AI" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://andre-personal-website.martes-ai.workers.dev"><b>Website</b></a> ·
  <a href="https://andre-personal-website.martes-ai.workers.dev/blog/"><b>Articles</b></a> ·
  <a href="https://www.martes-ai.com"><b>Martes AI</b></a> ·
  <a href="https://www.linkedin.com/in/andreabellicontarini/"><b>LinkedIn</b></a>
</p>

My personal website: who I am, what I have built and what I write about AI in companies.
It is a static site made with [Astro](https://astro.build), served by a Cloudflare Worker.

## What's inside

| Page | Route | What you'll find |
|---|---|---|
| Home | `/` | Who I am, what I work on, case studies, contacts |
| Personal blog | `/blog/` | All the articles, with a filter by section |
| Enterprise AI | `/enterprise-ai/` | What AI changes in a company: money, people, decisions |
| Enterprise AI in Italian | `/it/enterprise-ai/` | The same articles, in Italian |
| Research & AI Projects | `/research-projects/` | AI agents, RAG, computer vision, physics |
| AI Automation Solutions | `/automation-projects/` | Automations built for companies |
| CV | `/cv/` | Experience and education, with the PDF |
| Search | `/search/` | Search across all the articles |

The "Blog" menu also links to the [Martes AI blog](https://www.martes-ai.com/blog/), in Italian.

## How it works

```mermaid
flowchart LR
    M["Articles<br/>src/content/projects/*.mdx<br/>src/content/it/*.mdx"] --> B["astro build"]
    B --> D["dist/<br/>HTML, sitemaps, RSS, llms.txt, preview images"]
    V["Visitor"] --> W["Cloudflare Worker<br/>src/worker.ts"]
    W --> D
    W -->|"/api/search"| R["Cloudflare AutoRAG"]
```

- Every page is plain HTML. There is no framework in the browser, no cookies and no tracking.
- Structured data, sitemaps, RSS, `llms.txt`, `llms-full.txt` and the social preview images are generated from the articles at build time.
- The search page works in the browser on `search-index.json`. `/api/search` is a separate endpoint backed by AutoRAG.

## Getting started

You need Node.js 22.6 or later.

```bash
git clone https://github.com/AndreaBContarini/ABC-website.git
cd ABC-website
npm install
npm run dev        # http://localhost:4321
```

| Command | What it does |
|---|---|
| `npm run dev` | Local server with live reload |
| `npm run build` | Production build into `dist/` |
| `npm run typecheck` | Type checks for the site and the Worker |
| `npm test` | Tests on the built site (run the build first) |
| `npm run check` | Type checks, build and tests, in this order |
| `npm run deploy` | Runs `check`, then publishes to Cloudflare |

## Adding an article

1. Create `src/content/projects/<slug>.mdx`. The file name becomes the URL and must not change after publishing.
2. Fill in the front matter. The fields are described in `src/content.config.ts`, and the build stops if one is missing or too long.
3. Set `section` to `enterprise`, `research` or `automation`. It decides the section and the URL. `enterprise` articles also need `order`, their position in the series.
4. `enterprise` articles are written in Italian too: add `src/content/it/<slug>.mdx`, same file name. English is the default, and the rules are in `CLAUDE.md`.
5. Optional: draw a cover in `src/lib/covers.ts`, and use the ready-made figures in `src/components/figures/`.
6. Run `npm run deploy`.

Lists, sitemaps, RSS, the search index and `llms.txt` update by themselves.

## Project structure

```text
├── public/               fonts, CV, redirects, headers
├── src/
│   ├── content/projects/ the articles
│   ├── content/it/       the Enterprise AI articles in Italian
│   ├── components/       navigation, cards, figures
│   ├── layouts/          base page and article page
│   ├── lib/              site data, structured data, covers, search
│   ├── pages/            routes and generated files
│   ├── styles/           colours, type, article styles
│   └── worker.ts         Cloudflare Worker
├── tests/                checks on the built site
└── wrangler.toml         Worker configuration
```

## Contact

[andrea@martes-ai.com](mailto:andrea@martes-ai.com) · [LinkedIn](https://www.linkedin.com/in/andreabellicontarini/) · [GitHub](https://github.com/AndreaBContarini)

## License

MIT License.
