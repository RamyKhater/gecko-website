import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleView } from '@/components/views';
import { getPublishedBySlug } from '@/lib/data';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const a = await getPublishedBySlug('article', (await params).slug);
  if (!a) return {};
  return { title: a.data.title, description: a.data.seoDescription || undefined, openGraph: a.data.cover ? { images: [a.data.cover] } : undefined };
}

export default async function ArticlePage({ params }: Props) {
  const a = await getPublishedBySlug('article', (await params).slug);
  if (!a) notFound();
  return <ArticleView team={a.team} data={a.data} />;
}
