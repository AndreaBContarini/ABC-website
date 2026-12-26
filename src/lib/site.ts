/** Everything about the site and its author that more than one page needs. */
export const SITE = {
  url: 'https://andre-personal-website.martes-ai.workers.dev',
  name: 'Andrea Belli Contarini',
  description:
    'Physicist and co-founder & CTO of Martes AI in Rome. Projects and case studies on AI agents, machine learning, computer vision and automation.',
  locale: 'en_US',
} as const;

export const AUTHOR = {
  name: 'Andrea Belli Contarini',
  role: 'Co-founder & CTO, Martes AI',
  email: 'andrea@martes-ai.com',
  personalEmail: 'andreabcontarini@gmail.com',
  linkedin: 'https://www.linkedin.com/in/andreabellicontarini/',
  github: 'https://github.com/AndreaBContarini',
  cv: '/assets/CV_Andrea_Belli_Contarini.pdf',
} as const;

export const MARTES = {
  name: 'Martes AI',
  url: 'https://www.martes-ai.com/',
  blog: 'https://www.martes-ai.com/blog/',
} as const;

export type SectionId = 'enterprise' | 'research' | 'automation';

export const SECTIONS: Record<
  SectionId,
  { id: SectionId; path: string; title: string; seoTitle: string; blurb: string; description: string }
> = {
  enterprise: {
    id: 'enterprise',
    path: '/enterprise-ai/',
    title: 'Enterprise AI',
    seoTitle: 'Enterprise AI: Articles for Leaders',
    blurb: 'Articles for people who run a company: what AI changes in money, people and decisions, with the sources.',
    description:
      'Articles by Andrea Belli Contarini on AI in companies: returns, trust, adoption, lost revenue and the decisions leaders keep, each with its sources.',
  },
  research: {
    id: 'research',
    path: '/research-projects/',
    title: 'Research & AI Projects',
    seoTitle: 'Research & AI Projects',
    blurb: 'Machine learning, computer vision, and computational physics, with code and results.',
    description:
      'Research and AI projects by Andrea Belli Contarini: RAG and ReAct agents, computer vision, medical imaging, particle physics and molecular dynamics.',
  },
  automation: {
    id: 'automation',
    path: '/automation-projects/',
    title: 'AI Automation Solutions',
    seoTitle: 'AI Automation Case Studies',
    blurb: 'Agents that run inside real companies: email, WhatsApp, reporting. What they do and what changed.',
    description:
      'AI automation case studies by Andrea Belli Contarini and Martes AI: email agents, WhatsApp agents, field reporting and newsletters for real companies.',
  },
};

/** The section that also exists in Italian. */
export const ENTERPRISE_IT = {
  title: 'AI in azienda',
  seoTitle: 'AI in azienda: articoli per chi la guida',
  blurb: 'Articoli per chi guida un’azienda: cosa cambia con l’AI nei conti, nelle persone e nelle decisioni, con le fonti.',
  description:
    'Gli articoli di Andrea Belli Contarini sull’AI in azienda: ritorni, fiducia, uso, soldi persi e decisioni che restano a chi guida, ciascuno con le fonti.',
} as const;

export const absolute = (path: string) => new URL(path, SITE.url).href;
