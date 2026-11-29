import type { MetadataRoute } from 'next';
import { CASES } from '@/lib/cases';
import { SITE_URL } from '@/lib/site';
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'weekly', priority: 1 },
    ...CASES.map((c) => ({ url: `${SITE_URL}/case/${c.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
