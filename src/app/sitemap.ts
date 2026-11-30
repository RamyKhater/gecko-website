import type { MetadataRoute } from 'next';
import { VERTICALS, VERTICAL_ORDER } from '@/content/site';
import { getPublished } from '@/lib/data';
import { SITE_URL } from '@/lib/site-url';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cases, articles] = await Promise.all([getPublished('case'), getPublished('article')]);
  const paths = [
    '/', '/about/', '/work/', '/insights/', '/contact/',
    ...VERTICAL_ORDER.map((k) => `/capabilities/${VERTICALS[k].slug}/`),
    ...cases.map((c) => `/work/${c.slug}/`),
    ...articles.map((a) => `/insights/${a.slug}/`),
  ];
  return paths.map((p) => ({ url: `${SITE_URL}${p}` }));
}
