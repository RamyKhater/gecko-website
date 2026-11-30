import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHero, Button, CTABand } from '@/components/ui';
import { ARTICLES, FEATURED_ARTICLE } from '@/content/site';

const ALL = [...ARTICLES.map((a) => ({ slug: a.slug, title: a.title, topic: a.topic, vertical: a.vertical as string })), { ...FEATURED_ARTICLE, topic: 'Gecko Solutions', vertical: 'accent' }];
export function generateStaticParams() { return ALL.map((a) => ({ slug: a.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = ALL.find((x) => x.slug === slug);
  return a ? { title: a.title } : {};
}

// Article template. The titles are suggested topics; the body is written in the admin once it exists.
export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = ALL.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <>
      <PageHero eyebrow={`Insights · ${a.topic}`} title={a.title} lede="[Date] · [Read time] · [Author]" showMark={false} />
      <section className="section">
        <article className="prose">
          <p>[Article introduction]</p>
          <h2>[Section heading]</h2>
          <p>[Article body]</p>
          <div><Button variant="secondary" href="/insights/" icon="arrowRight">All insights</Button></div>
        </article>
      </section>
      <CTABand />
    </>
  );
}
