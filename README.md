<p align="center">
  <a href="https://andre-personal-website.martes-ai.workers.dev">
    <img src=".github/readme/banner.svg" alt="Andrea Belli Contarini: Physicist, AI Solutions Architect, Co-founder and CTO at Martes AI" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://andre-personal-website.martes-ai.workers.dev"><img alt="Website" src="https://img.shields.io/badge/website-live-2563eb?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <a href="https://www.martes-ai.com"><img alt="Martes AI" src="https://img.shields.io/badge/Martes%20AI-Co--founder%20%26%20CTO-111a3a?style=for-the-badge"></a>
  <a href="https://www.linkedin.com/in/andreabellicontarini/"><img alt="LinkedIn" src="https://img.shields.io/badge/LinkedIn-connect-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white"></a>
</p>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white">
  <img alt="Cloudflare Workers" src="https://img.shields.io/badge/Cloudflare-Workers%20%2B%20AutoRAG-F38020?logo=cloudflare&logoColor=white">
</p>

---

## 📣 Latest news

> [!IMPORTANT]
> **I'm building the Martes AI Company Brain.**
> It connects everything a company knows (documents, CRM, ERP, calls, email) and makes it answerable in plain language, for every team.
> 👉 See what we're building at **[martes-ai.com](https://www.martes-ai.com)**.

---

## 👋 About

Physicist turned AI Solutions Architect.
I'm the Co-founder and CTO of [Martes AI](https://www.martes-ai.com), an Italian tech company that builds AI-powered software for business processes.
This repo is my personal website: research projects, AI automation work, portfolio and CV in one place.

## 🗺️ What's inside

| | Page | Route | What you'll find |
|---|---|---|---|
| 🏠 | **Home** | `/` | Who I am, what I'm working on, links to Martes AI. |
| 🔬 | **Research & AI projects** | `/research-projects` | Deep dives: RAG agents, autonomous agents, computer vision, physics and ML. |
| ⚙️ | **AI automation** | `/automation-projects` | Real automation workflows, written up as articles. |
| 🗂️ | **Portfolio** | `/portfolio` | All projects at a glance. |
| 📄 | **CV** | `/cv` | Experience and education, with downloadable PDF. |
| 🔎 | **AI search** | `/search` | Ask a question about my work, answered from the site's content. |

## 🏗️ Architecture

```mermaid
flowchart LR
    U["👤 Visitor"] --> W["⚡ Cloudflare Worker<br/>src/worker.ts"]
    W -->|"pages and assets"| A["📦 Static build<br/>dist/ (React + Vite)"]
    W -->|"/api/search"| R["🧠 Cloudflare AutoRAG"]
    W -->|"/content/*"| H["📝 Plain HTML<br/>for crawlers"]
    R --> W
```

- The React app is built by Vite into `dist/` and served as static assets with single-page routing.
- The same Worker answers `/api/search` through Cloudflare AutoRAG, which powers the search page.
- `/content/research-projects` and `/content/automation-projects` return plain HTML versions of the projects, easy for search engines and AI crawlers to read.

## 🚀 Getting started

**Prerequisites:** Node.js 18+ and npm.

```bash
git clone https://github.com/AndreaBContarini/ABC-website.git
cd ABC-website
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload. |
| `npm run build` | Production build into `dist/`. |
| `npm run preview` | Serves the production build locally. |
| `npm run lint` | ESLint over the whole project. |
| `npx wrangler deploy` | Deploys the Worker and the `dist/` assets to Cloudflare (run `npm run build` first). |

<details>
<summary><b>Project structure</b></summary>

```text
ABC-website/
├── public/            # images, CV PDFs, robots.txt, sitemap.xml
├── src/
│   ├── App.tsx        # routes and home page
│   ├── components/    # Navbar, Footer, ProjectCard
│   ├── pages/         # Research, Automation, Portfolio, CV, Search
│   └── worker.ts      # Cloudflare Worker: assets, /api/search, /content/*
├── wrangler.toml      # Worker config (assets + AI binding)
└── vite.config.ts
```

</details>

## 📬 Contact

<p>
  <a href="https://www.martes-ai.com"><img alt="Martes AI" src="https://img.shields.io/badge/-martes--ai.com-111a3a?style=flat-square"></a>
  <a href="https://www.linkedin.com/in/andreabellicontarini/"><img alt="LinkedIn" src="https://img.shields.io/badge/-LinkedIn-0A66C2?style=flat-square&logo=linkedin&logoColor=white"></a>
  <a href="https://github.com/AndreaBContarini"><img alt="GitHub" src="https://img.shields.io/badge/-GitHub-181717?style=flat-square&logo=github&logoColor=white"></a>
  <a href="mailto:andreabcontarini@gmail.com"><img alt="Email" src="https://img.shields.io/badge/-Email-EA4335?style=flat-square&logo=gmail&logoColor=white"></a>
</p>

## 📄 License

MIT License.
