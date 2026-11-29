// Public base URL. Set SITE_URL (e.g. https://ravinfredico.com) once the domain exists; it feeds the canonical
// URL, og:image, sitemap and robots. Until then the VPS address works.
export const SITE_URL = (process.env.SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
export const SITE_NAME = 'Ravin Fredico';
export const SITE_DESC = "Ravin Fredico: Computer Science (AI) graduate from Taylor's University. Primary developer of AgentCX, an AI-agent customer operations platform. Projects, CV and contact.";
