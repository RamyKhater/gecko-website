import { PageHero, Tag, CTABand, Button, Cover } from './ui';
import { Markdown } from '@/lib/markdown';
import type { CaseData, ArticleData } from '@/lib/content-types';
import { CONTENT_TEAM_LABEL, TOPIC_LABEL, titleOf } from '@/lib/content-types';
import type { TeamKey } from '@/lib/db/schema';
import { formatDate } from '@/lib/format';

const tone = (t: TeamKey) => (t === 'unsure' ? undefined : t);

/** Case-study page body. Shared by the public page and the admin preview. */
export function CaseStudyView({ team, data: d }: { team: TeamKey; data: CaseData }) {
  const label = CONTENT_TEAM_LABEL[team];
  const results = (d.results || []).filter((r) => r.fig || r.label).slice(0, 3);
  return (
    <>
      <PageHero eyebrow={`Case study · ${label}`} title={titleOf('case', d as unknown as Record<string, unknown>)} lede={d.summary || '[One-line summary of what we did and the result]'} tone={tone(team)} showMark={false} />
      <section className="section">
        <div className="container stack">
          <Cover src={d.cover} alt={titleOf('case', d as unknown as Record<string, unknown>)} label="[Cover image]" ratio="16x10" />
          {results.length > 0 && (
            <div className="featured__results" style={{ borderTop: 0, maxWidth: 'var(--measure)', marginInline: 'auto', width: '100%' }}>
              {results.map((r, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="featured__fig">{r.fig}</span><span className="small" style={{ fontSize: 13 }}>{r.label}</span></div>
              ))}
            </div>
          )}
          <article className="prose">
            <div className="tags"><Tag tone={tone(team)}>{label}</Tag>{d.kind && <Tag>{d.kind}</Tag>}</div>
            <h2>The challenge</h2>
            <Markdown source={d.challenge || '[What the client needed and why it mattered]'} />
            <h2>What we did</h2>
            <Markdown source={d.whatWeDid || '[The work, the team and how it came together]'} />
            <div><Button variant="secondary" href="/work/" icon="arrowRight">Back to all work</Button></div>
          </article>
        </div>
      </section>
      <CTABand />
    </>
  );
}

/** Article page body. Shared by the public page and the admin preview. */
export function ArticleView({ team, data: d }: { team: TeamKey; data: ArticleData }) {
  const meta = [formatDate(d.publishDate) || '[Date]', d.readTime ? `${d.readTime} min read` : '[Read time]', d.author || '[Author]'].join(' · ');
  return (
    <>
      <PageHero eyebrow={`Insights · ${TOPIC_LABEL[team]}`} title={d.title || '[Article title]'} lede={meta} showMark={false} />
      <section className="section">
        <article className="prose">
          {d.cover && <Cover src={d.cover} alt="" label="" ratio="16x10" />}
          <Markdown source={d.body || '[Article body]'} />
          <div><Button variant="secondary" href="/insights/" icon="arrowRight">All insights</Button></div>
        </article>
      </section>
      <CTABand />
    </>
  );
}
