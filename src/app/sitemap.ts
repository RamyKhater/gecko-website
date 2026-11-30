import type { MetadataRoute } from 'next';
import { VERTICALS, VERTICAL_ORDER } from '@/content/site';
export const dynamic = 'force-static';
const BASE = 'https://gecko-website-lilac.vercel.app'; // Vercel production URL until a custom domain is attached
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/about/', '/work/', '/insights/', '/contact/', ...VERTICAL_ORDER.map((k) => `/capabilities/${VERTICALS[k].slug}/`)];
  return paths.map((p) => ({ url: `${BASE}${p}` }));
}
