import type { Metadata } from 'next';
import { PageHero, CTABand } from '@/components/ui';
import { WorkBrowser } from '@/components/interactive';
import { WORK } from '@/content/site';

export const metadata: Metadata = { title: 'Work', description: 'Brands, products and campaigns from the three Gecko Solutions teams.' };

export default function Work() {
  return (
    <>
      <PageHero eyebrow="Work" title="Selected work" lede="Brands, products and campaigns from our three teams. Filter by the team that led the work." showMark={false} />
      <section className="section" style={{ paddingTop: 'var(--space-16)' }}>
        <div className="container"><WorkBrowser items={[...WORK]} /></div>
      </section>
      <CTABand />
    </>
  );
}
