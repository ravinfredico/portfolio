import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { SITE_DESC, SITE_NAME, SITE_URL } from '@/lib/site';

// Self-hosted variable fonts (latin subset, OFL); next/font preloads them and adds size-adjusted fallbacks.
const head = localFont({ src: './fonts/SpaceGrotesk.woff2', weight: '500 600', variable: '--nf-head', display: 'swap' });
const body = localFont({ src: './fonts/Inter.woff2', weight: '400 600', variable: '--nf-body', display: 'swap' });
const mono = localFont({ src: './fonts/JetBrainsMono.woff2', weight: '400 500', variable: '--nf-mono', display: 'swap', preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Ravin Fredico Portfolio', template: '%s, Ravin Fredico' },
  description: SITE_DESC,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', title: SITE_NAME, url: '/',
    description: 'Computer Science (AI) graduate. Primary developer of AgentCX, an AI-agent customer operations platform. Projects, experience and contact.',
    images: [{ url: '/og.png', width: 1200, height: 630 }],
  },
  twitter: { card: 'summary_large_image' },
  icons: { icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%23060807'/%3E%3Ccircle cx='10' cy='16' r='2.4' fill='%234ADE80'/%3E%3Ccircle cx='16' cy='10' r='2.4' fill='%234ADE80'/%3E%3Ccircle cx='22' cy='16' r='2.4' fill='%234ADE80'/%3E%3Ccircle cx='16' cy='22' r='2.4' fill='%234ADE80'/%3E%3C/svg%3E" },
};

const UMAMI_SRC = process.env.UMAMI_SRC || '';
const UMAMI_ID = process.env.UMAMI_WEBSITE_ID || '';

export const viewport: Viewport = { themeColor: '#060807', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

// Entrance styles only when motion may run; MotionRoot confirms or drops them, and the timer un-hides the page
// if the scripts never arrive.
const EARLY = "(function(){var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('js-anim');setTimeout(function(){if(!window.__appStarted)d.classList.remove('js-anim')},4000)})()";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${head.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: EARLY }} />
        {/* Self-hosted Umami analytics (no cookies). Only when both are set at build time (deploy/.env). */}
        {UMAMI_SRC && UMAMI_ID && <script defer src={UMAMI_SRC} data-website-id={UMAMI_ID} data-do-not-track="true" />}
      </head>
      <body>{children}</body>
    </html>
  );
}
