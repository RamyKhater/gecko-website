import type { Metadata } from 'next';
import { PageHero, Eyebrow } from '@/components/ui';
import { InsightsBrowser, NewsletterForm } from '@/components/interactive';
import { getPublished } from '@/lib/data';
import { toArticle } from '@/lib/views';

export const metadata: Metadata = { title: 'Insights', description: 'Notes on creative, technology and growth in the GCC.' };

export default async function Insights() {
  const all = await getPublished('article');
  const f = all.find((a) => a.featured);
  const articles = all.filter((a) => a !== f).map(toArticle);
  return (
    <>
      <PageHero eyebrow="Insights" title="Notes on creative, technology and growth." lede="What we are learning from building brands, products and campaigns across the GCC." showMark={false} />
      <section className="section" style={{ paddingTop: 'var(--space-16)' }}>
        <div className="container"><InsightsBrowser articles={articles} featured={f ? toArticle(f) : null} /></div>
      </section>
      <section style={{ padding: '0 var(--space-6) var(--space-24)' }}>
        <div className="container newsletter">
          <div className="stack-sm" style={{ flex: '1 1 380px', gap: 'var(--space-3)' }}>
            <Eyebrow>Newsletter</Eyebrow>
            <h2 className="h3" style={{ fontSize: 32, lineHeight: '38px', fontWeight: 700 }}>New insights, once a month</h2>
            <p className="small" style={{ fontSize: 16 }}>One email with what we published and what we are seeing in the market. No spam.</p>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
