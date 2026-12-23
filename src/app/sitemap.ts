import type { MetadataRoute } from 'next';
import { SITE_URL, TOOLS } from '@/components/shell/tools';

export default function sitemap(): MetadataRoute.Sitemap {
  return TOOLS.map((tool) => ({
    url: `${SITE_URL}/${tool.slug}`,
    changeFrequency: 'monthly',
    priority: tool.slug === 'planner' ? 1 : 0.8,
  }));
}
