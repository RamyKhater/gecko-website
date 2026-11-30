import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PageHero, Placeholder, Tag, CTABand, Button } from '@/components/ui';
import { WORK } from '@/content/site';

const ALL = [...WORK.map((w) => ({ ...w })), { slug: 'featured-project', vertical: 'tech', team: 'Tech Solutions', kind: 'Featured' } as const];
export function generateStaticParams() { return ALL.map((w) => ({ slug: w.slug })); }
export const metadata: Metadata = { title: 'Case study' };

// Case-study template. Content comes from the admin once it is built; until then every field is a placeholder.
export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const w = ALL.find((x) => x.slug === slug);
  if (!w) notFound();
  return (
    <>
      <PageHero eyebrow={`Case study · ${w.team}`} title="[Client] · [Project name]" lede="[One-line summary of what we did and the result]" tone={w.vertical} showMark={false} />
      <section className="section">
        <div className="container stack">
          <Placeholder label="[Cover image]" ratio="16x10" />
          <div className="featured__results" style={{ borderTop: 0, maxWidth: 'var(--measure)', marginInline: 'auto', width: '100%' }}>
            {['[Result one]', '[Result two]', '[Result three]'].map((r) => (
              <div key={r} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="featured__fig">[00%]</span><span className="small" style={{ fontSize: 13 }}>{r}</span></div>
            ))}
          </div>
          <article className="prose">
            <div className="tags"><Tag tone={w.vertical}>{w.team}</Tag><Tag>{w.kind}</Tag></div>
            <h2>The challenge</h2>
            <p>[What the client needed and why it mattered]</p>
            <h2>What we did</h2>
            <p>[The work, the team and how it came together]</p>
            <div><Button variant="secondary" href="/work/" icon="arrowRight">Back to all work</Button></div>
          </article>
        </div>
      </section>
      <CTABand />
    </>
  );
}
