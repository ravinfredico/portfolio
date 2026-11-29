import type { NextConfig } from 'next';

const config: NextConfig = {
  output: 'standalone',          // small self-contained server for the Docker image
  poweredByHeader: false,
  reactStrictMode: true,
  images: { unoptimized: true }, // media are already sized webp files
  experimental: { inlineCss: true }, // CSS in the HTML: no render-blocking stylesheet request before first paint
  async headers() {
    return [
      { source: '/media/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000' }] },
      { source: '/:path*', headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      ] },
    ];
  },
};

export default config;
