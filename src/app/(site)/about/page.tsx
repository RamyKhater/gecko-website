import type { Metadata } from 'next';
import { PageHero, Eyebrow, SectionHeader, Tag, Cover, CTABand } from '@/components/ui';
import { getPublished, getSettings, orPlaceholder } from '@/lib/data';
import { CONTENT_TEAM_LABEL } from '@/lib/content-types';

export const metadata: Metadata = { title: 'About', description: 'Gecko Solutions brings creative, technology and marketing together in one team, for brands across the UAE and the GCC.' };

const TIMELINE = [
  { when: '2023', title: 'Founded', body: 'Gecko Solutions opens as an integrated marketing and communications consultancy.' },
  { when: 'Today', title: 'Three teams, one partner', body: 'AI Creative & Production, Tech Solutions and Marketing Solutions working from one brief.' },
  { when: 'Next', title: '[Your next milestone]', body: '[What comes next for Gecko Solutions]' },
];
const BELIEFS = [
  { title: 'One brief, one team', body: 'Creative, tech and marketing plan together from day one, so nothing is lost between agencies.' },
  { title: 'Senior people on the work', body: 'The people who pitch are the people who do the work.' },
  { title: 'Built for the region', body: 'Bilingual, close to GCC markets and fluent in how people here buy.' },
  { title: 'Measured, not guessed', body: 'Every project starts with what success looks like, and reports against it.' },
];

export default async function About() {
  const [team, settings] = await Promise.all([getPublished('team'), getSettings()]);
  // The featured member is shown as the founder block; everyone else in the grid below.
  const founder = team.find((m) => m.featured);
  const others = team.filter((m) => m !== founder);
  return (
    <>
      <PageHero eyebrow="About Gecko Solutions" title="We build brands, products and growth." lede="Founded in 2023 as an integrated marketing and communications consultancy, Gecko Solutions now brings creative, technology and marketing together in one team, for brands across the UAE and the GCC." />

      <section className="section">
        <div className="container split split--top">
          <div className="stack-sm" style={{ flex: '3 1 480px' }}>
            <Eyebrow>01 / Our story</Eyebrow>
            <h2 className="h2">From one consultancy to three teams</h2>
            <p className="lede">Gecko Solutions started in 2023 as an integrated marketing and communications consultancy. Clients kept asking for more than campaigns: the content to fill them, and the software behind them.</p>
            <p className="body">So we built three specialist teams that work as one. AI Creative &amp; Production makes the ideas and the content. Tech Solutions builds the products and platforms. Marketing Solutions takes them to market and makes them grow. One brief, one partner, no hand-offs between agencies.</p>
          </div>
          <ol className="timeline" style={{ flex: '2 1 340px' }}>
            {TIMELINE.map((t) => (
              <li key={t.when}><span className="mono-label mono-label--accent">{t.when}</span><div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><h3 className="h3" style={{ fontSize: 20, lineHeight: '26px' }}>{t.title}</h3><p className="small">{t.body}</p></div></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--surface">
        <div className="container stack">
          <SectionHeader eyebrow="02 / What we believe" title="How we work, in four lines" />
          <div className="grid-4">
            {BELIEFS.map((b, i) => (
              <div key={b.title} className="card card--canvas" style={{ padding: 28 }}>
                <span className="mono-label mono-label--accent">{String(i + 1).padStart(2, '0')}</span>
                <h3 className="h3" style={{ fontSize: 22, lineHeight: '28px' }}>{b.title}</h3>
                <p className="small">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container stack">
          <SectionHeader eyebrow="03 / Leadership" title="The people behind the work" />
          {founder && (
            <div className="founder">
              <div className="founder__photo"><Cover src={founder.data.portrait} alt={founder.data.name} label="[Portrait]" ratio="4x5" /></div>
              <div className="founder__body">
                <span className="mono-label mono-label--accent">{founder.data.role}</span>
                <h3 className="h3" style={{ fontSize: 34, lineHeight: '40px', fontWeight: 700 }}>{founder.data.name}</h3>
                {founder.data.bio && <p className="body">{founder.data.bio}</p>}
                {founder.data.tags.length > 0 && <div className="tags">{founder.data.tags.map((b) => <Tag key={b}>{b}</Tag>)}</div>}
              </div>
            </div>
          )}
          {others.length > 0 && (
            <div className="grid-3">
              {others.map((m) => (
                <div key={m.id} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <Cover src={m.data.portrait} alt={m.data.name} label="[Portrait]" ratio="1x1" />
                  <div><Tag tone={m.team === 'unsure' ? undefined : m.team}>{CONTENT_TEAM_LABEL[m.team]}</Tag></div>
                  <h3 className="h3" style={{ fontSize: 22, lineHeight: '28px' }}>{m.data.name}</h3>
                  <p className="small">{m.data.role}</p>
                  {m.data.bio && <p className="small">{m.data.bio}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="section section--ruled">
        <div className="container split">
          <div className="stack-sm">
            <Eyebrow>04 / Where we are</Eyebrow>
            <h2 className="h2">Based in the UAE and Egypt. Working across the GCC.</h2>
            <p className="lede">Two bases, one team, bilingual and close to the markets our clients sell in.</p>
          </div>
          <div className="grid-4" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))' }}>
            <div className="base base--brand"><span className="mono-label">Base</span><span className="base__name">UAE</span><span className="small">{orPlaceholder(settings.uaeCity, '[City]')}</span></div>
            <div className="base"><span className="mono-label">Base</span><span className="base__name">Egypt</span><span className="small">{orPlaceholder(settings.egyptCity, '[City]')}</span></div>
          </div>
        </div>
      </section>

      <CTABand />
    </>
  );
}
