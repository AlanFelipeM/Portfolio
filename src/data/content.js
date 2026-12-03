import cv from '/src/img/Alan_Felipe_Curriculo.pdf';
import vexel from '/src/img/vexeltech.png';
import rcn from '/src/img/RCN.png';
import agb from '/src/img/AGB.png';
import alanx from '/src/img/alanx.png';
import alanxVideo from '/src/img/alax-video.mp4';

export const LINKS = {
  email: 'alanfelipe1678@gmail.com',
  linkedin: 'https://www.linkedin.com/in/alan-felipe-3666b3220/',
  github: 'https://github.com/AlanFelipeM',
  cv,
  cvFileName: 'Alan-Felipe-CV.pdf',
};

export const ROOMS = ['about', 'journey', 'collection', 'exhibition', 'contact'];

// Order matches exhibition.works in the locale files.
export const WORKS = [
  {
    id: 'vexel',
    img: vexel,
    stack: ['React', 'TypeScript', 'Tailwind'],
    url: 'https://vexeltech.com.br/',
    repo: null,
  },
  {
    id: 'rcn',
    img: rcn,
    stack: ['WordPress', 'PHP', 'JavaScript'],
    url: 'https://www.ige.unicamp.br/rede-centro-norte-brasil/',
    repo: null,
  },
  {
    id: 'agb',
    img: agb,
    stack: ['WordPress', 'PHP', 'Sass'],
    url: 'https://agbcampinas.com.br/',
    repo: null,
  },
  {
    id: 'alanx',
    img: alanx,
    stack: ['HTML', 'Sass', 'Bootstrap'],
    url: 'https://alanx.netlify.app',
    repo: 'https://github.com/AlanFelipeM/AlanX',
    video: alanxVideo,
  },
];

export const COLLECTION = {
  front: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Sass', 'Vite'],
  back: ['Node.js', 'Java', 'C# / .NET', 'APIs REST', 'SOAP', 'Pega'],
  ai: ['Agentes de IA', 'OpenAI', 'Tool calling', 'Engenharia de prompt', 'LangChain', 'Claude Code', 'n8n', 'Webhooks', 'APIs de WhatsApp', 'Integração com ERPs'],
  data: ['PostgreSQL', 'Redis', 'Supabase', 'MySQL', 'MongoDB'],
  commerce: ['VTEX IO', 'Shopify', 'Nuvemshop'],
  tools: ['Jest', 'Vitest', 'GitHub Actions', 'AWS', 'Docker', 'Git', 'Render', 'Netlify'],
};

// How well I know each tool, 0–100. Edit freely: this drives the bars in "Tecnologias".
export const LEVELS = {
  React: 90, 'Next.js': 85, TypeScript: 88, JavaScript: 92, HTML: 98, CSS: 95, Sass: 85, Vite: 90,
  'Node.js': 80, Java: 75, 'C# / .NET': 70, 'APIs REST': 85, SOAP: 70, Pega: 70,
  'Agentes de IA': 85, OpenAI: 85, 'Tool calling': 80, 'Engenharia de prompt': 85, LangChain: 70,
  'Claude Code': 85, n8n: 88, Webhooks: 85, 'APIs de WhatsApp': 80, 'Integração com ERPs': 80,
  PostgreSQL: 80, Redis: 75, Supabase: 75, MySQL: 85, MongoDB: 75,
  'VTEX IO': 80, Shopify: 78, Nuvemshop: 75,
  Jest: 70, Vitest: 70, 'GitHub Actions': 70, AWS: 60, Docker: 65, Git: 95, Render: 75, Netlify: 80,
};

// Journey, newest first. Text lives in the locale files (journey.items, same order).
export const JOURNEY = [
  { id: 'uni', future: true, tags: [] },
  { id: 'tec4u', current: true, tags: ['VTEX IO', 'Shopify', 'Nuvemshop', 'React'] },
  { id: 'centrus', current: true, tags: ['n8n', 'TypeScript', 'Redis', 'PostgreSQL'] },
  { id: 'gft', tags: ['Pega', 'Java', 'SQL', 'React'] },
  { id: 'pj', tags: ['React', 'Next.js', 'TypeScript'] },
];
