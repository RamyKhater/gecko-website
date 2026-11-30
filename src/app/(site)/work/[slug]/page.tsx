import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CaseStudyView } from '@/components/views';
import { getPublishedBySlug } from '@/lib/data';
import { titleOf } from '@/lib/content-types';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getPublishedBySlug('case', (await params).slug);
  if (!c) return {};
  return { title: titleOf('case', c.data as unknown as Record<string, unknown>), description: c.data.seoDescription || c.data.summary || undefined, openGraph: c.data.cover ? { images: [c.data.cover] } : undefined };
}

export default async function CaseStudy({ params }: Props) {
  const c = await getPublishedBySlug('case', (await params).slug);
  if (!c) notFound();
  return <CaseStudyView team={c.team} data={c.data} />;
}
