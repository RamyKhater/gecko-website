import Link from 'next/link';
import { Hero, SectionHeader, CapabilityCard, ProcessSteps, CTABand, Button, Eyebrow, Tag, Placeholder } from '@/components/ui';
import { LogoIntro } from '@/components/interactive';
import { VERTICALS, VERTICAL_ORDER, capHref, HOME_STEPS, WORK } from '@/content/site';

export default function Home() {
  return (
    <LogoIntro>
      <Hero eyebrow="Gecko Solutions · UAE & GCC" title="Create. Build. Grow." lede="Creative, technology and marketing under one roof, for brands across the UAE and the wider GCC."
        primary={{ label: 'Start a project', href: '/contact/' }} secondary={{ label: 'See our work', href: '/work/' }} />

      <div className="facts">
        <div className="facts__inner mono-label">
          <span>Based in the UAE &amp; Egypt</span><span>Clients across the GCC</span><span>Three teams · One brief</span><span>Since 2023</span>
        </div>
      </div>

      <section className="section">
        <div className="container stack">
          <SectionHeader eyebrow="01 / Capabilities" title="Three teams, one partner" lede="Creative, technology and marketing working from the same brief, so ideas get built and built things get found." />
          <div className="grid-3">
            {VERTICAL_ORDER.map((k) => {
              const v = VERTICALS[k];
              return <CapabilityCard key={k} vertical={k} title={v.cardTitle} description={v.lede} points={v.points} href={capHref(k)} linkLabel={`Explore ${v.name}`} />;
            })}
          </div>
        </div>
      </section>

      <section className="section section--surface">
        <div className="container stack">
          <div className="row-between">
            <SectionHeader eyebrow="02 / Work" title="Selected work" lede="A few projects across our three teams." />
            <Button variant="secondary" href="/work/" icon="arrowRight">All work</Button>
          </div>
          <div className="grid-3">
            {VERTICAL_ORDER.map((k) => {
              const w = WORK.find((x) => x.vertical === k)!;
              return (
                <Link key={k} href={`/work/${w.slug}/`} className="work-card">
                  <Placeholder label="[Project visual]" />
                  <div><Tag tone={k}>{w.team}</Tag></div>
                  <h3 className="h3">[Client] · [Project name]</h3>
                  <p className="small">[One line on what we did and the result]</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="stack-sm">
            <Eyebrow>03 / Two ways to work with us</Eyebrow>
            <h2 className="h2">A retainer for brands. Equity for startups.</h2>
            <p className="lede">Established companies retain us for ongoing marketing and delivery. Selected startups can partner with us for equity and get the support they need to launch before they can pay for an agency.</p>
            <Button variant="ghost" href="/about/" icon="arrowUpRight">How equity partnerships work</Button>
          </div>
          <div className="grid-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            <div className="card"><span className="mono-label">For brands</span><h3 className="h3">Retainer</h3><p className="small">Ongoing marketing, creative and delivery from one team, on a monthly retainer.</p></div>
            <div className="card card--brand"><span className="mono-label">For startups</span><h3 className="h3">Equity partnership</h3><p className="small">Marketing, creative and technology in exchange for equity, from launch through scale.</p></div>
          </div>
        </div>
      </section>

      <section className="section section--ruled">
        <div className="container stack">
          <SectionHeader eyebrow="04 / How we work" title="From brief to growth" lede="One process across creative, technology and marketing, so nothing gets lost between teams." />
          <ProcessSteps steps={HOME_STEPS} />
        </div>
      </section>

      <CTABand />
    </LogoIntro>
  );
}
