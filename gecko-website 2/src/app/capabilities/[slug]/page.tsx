import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHero, Button, Eyebrow, Tag, SectionHeader, ProcessSteps, CapabilityCard, CTABand, Placeholder } from '@/components/ui';
import { VERTICALS, VERTICAL_ORDER, capHref, WORK } from '@/content/site';

const bySlug = (slug: string) => VERTICAL_ORDER.map((k) => VERTICALS[k]).find((v) => v.slug === slug);
export function generateStaticParams() { return VERTICAL_ORDER.map((k) => ({ slug: VERTICALS[k].slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const v = bySlug((await params).slug);
  return v ? { title: v.full, description: v.lede } : {};
}

export default async function CapabilityPage({ params }: { params: Promise<{ slug: string }> }) {
  const v = bySlug((await params).slug);
  if (!v) notFound();
  const work = WORK.filter((w) => w.vertical === v.key).slice(0, 2);
  return (
    <>
      <PageHero eyebrow={v.full} title={v.title} lede={v.lede} tone={v.key} vertical={v.key}
        actions={<><Button size="lg" onBrand href="/contact/" icon="arrowRight">Start a project</Button><Button variant="secondary" size="lg" onBrand href="/work/">See the work</Button></>} />

      <section className="section">
        <div className="container split split--top">
          <div className="stack-sm" style={{ flex: '1 1 380px' }}>
            <Eyebrow tone={v.key}>01 / What we do</Eyebrow>
            <h2 className="h2">Six ways we help</h2>
            <p className="lede">{v.intro}</p>
            <div className="tags">{v.tags.map((t) => <Tag key={t} tone={v.key}>{t}</Tag>)}</div>
          </div>
          <div className="grid-4" style={{ flex: '2 1 560px', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
            {v.services.map((s, i) => (
              <div key={s.title} className="card" style={{ padding: 28 }}>
                <span className={`num num--${v.key}`}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3" style={{ fontSize: 22, lineHeight: '28px' }}>{s.title}</h3>
                <p className="small">{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--surface">
        <div className="container stack">
          <SectionHeader eyebrow="02 / How it works" tone={v.key} title="Our process" lede="Four steps, the same rhythm on every project, so you always know what happens next." />
          <ProcessSteps steps={v.steps} />
        </div>
      </section>

      <section className="section">
        <div className="container stack">
          <div className="row-between">
            <SectionHeader eyebrow="03 / Selected work" tone={v.key} title="Recent projects" />
            <Button variant="secondary" href="/work/" icon="arrowRight">All work</Button>
          </div>
          <div className="grid-2">
            {work.map((w) => (
              <Link key={w.slug} href={`/work/${w.slug}/`} className="work-card">
                <Placeholder label="[Project visual]" ratio="16x10" />
                <h3 className="h3">[Client] · [Project name]</h3>
                <p className="small">[One line on what we did and the result]</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--ruled">
        <div className="container stack">
          <SectionHeader eyebrow="04 / Works best with" title="One brief, three teams" lede="Most projects use more than one team. They plan together from day one." />
          <div className="grid-2">
            {v.others.map((o) => <CapabilityCard key={o} vertical={o} title={VERTICALS[o].cardTitle} description={VERTICALS[o].lede} href={capHref(o)} linkLabel={`Explore ${VERTICALS[o].name}`} />)}
          </div>
        </div>
      </section>

      <CTABand eyebrow={v.full} body="Tell us what you are working on. We will set up a first call with the right people." />
    </>
  );
}
