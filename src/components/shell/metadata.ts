import type { Metadata } from 'next';
import { getTool, SITE_NAME } from '@/components/shell/tools';

/** Per-tool page metadata, used by each tool's route-segment layout. */
export function toolMetadata(slug: string): Metadata {
  const { title, description } = getTool(slug);
  const path = `/${slug}`;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: path,
      siteName: SITE_NAME,
      type: 'website',
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    alternates: {
      canonical: path,
    },
  };
}
