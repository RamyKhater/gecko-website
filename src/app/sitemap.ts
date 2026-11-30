import type { MetadataRoute } from 'next';
import { VERTICALS, VERTICAL_ORDER } from '@/content/site';
export const dynamic = 'force-static';
const BASE = 'https://www.example.com'; // [Replace with the live domain]
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/about/', '/work/', '/insights/', '/contact/', ...VERTICAL_ORDER.map((k) => `/capabilities/${VERTICALS[k].slug}/`)];
  return paths.map((p) => ({ url: `${BASE}${p}` }));
}
