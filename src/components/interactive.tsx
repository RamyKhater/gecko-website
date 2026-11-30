'use client';

import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button, Icon, Logo, Tag, TextField, Cover, type Vertical } from './ui';
import { LOGO } from './logo-data';
import { submitBrief, subscribeNewsletter } from '@/app/actions/public';

/* ---------- NavBar with mobile menu ---------- */
const LINKS = [
  { label: 'Capabilities', href: '/capabilities/tech-solutions/', match: '/capabilities' },
  { label: 'Work', href: '/work/', match: '/work' },
  { label: 'About', href: '/about/', match: '/about' },
  { label: 'Insights', href: '/insights/', match: '/insights' },
  { label: 'Contact', href: '/contact/', match: '/contact' },
];
export function NavBar() {
  const path = usePathname() || '/';
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  const isActive = (m: string) => path.startsWith(m);
  return (
    <header className="gx-nav">
      <div className="gx-nav__inner">
        <Link href="/" className="gx-nav__brand" aria-label="Gecko Solutions home"><Logo variant="full" height={26} label="" /></Link>
        <nav className="gx-nav__links" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`gx-nav__link${isActive(l.match) ? ' is-active' : ''}`} aria-current={isActive(l.match) ? 'page' : undefined}>{l.label}</Link>
          ))}
        </nav>
        <div className="gx-nav__actions">
          <Button size="sm" href="/contact/" icon="arrowRight">Start a project</Button>
          <button type="button" className="gx-nav__menu" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((o) => !o)}>
            <Icon name={open ? 'close' : 'menu'} size={22} />
          </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" className="mobile-menu" aria-label="Main">
          {LINKS.map((l) => <Link key={l.href} href={l.href} aria-current={isActive(l.match) ? 'page' : undefined}>{l.label}</Link>)}
          <Button size="lg" href="/contact/" icon="arrowRight">Start a project</Button>
        </nav>
      )}
    </header>
  );
}

/* ---------- Filter chips ---------- */
export type FilterOption = { id: string; label: string; dot: string };
function Chips({ options, value, onChange, label }: { options: FilterOption[]; value: string; onChange: (id: string) => void; label: string }) {
  return (
    <div role="group" aria-label={label} className="chips">
      {options.map((o) => (
        <button key={o.id} type="button" className="chip" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          <span className="chip__dot" style={{ background: o.dot }} aria-hidden="true" />{o.label}
        </button>
      ))}
    </div>
  );
}

const TEAM_FILTERS: FilterOption[] = [
  { id: 'all', label: 'All work', dot: 'var(--mint-500)' },
  { id: 'creative', label: 'AI Creative & Production', dot: 'var(--vertical-creative)' },
  { id: 'tech', label: 'Tech Solutions', dot: 'var(--vertical-tech)' },
  { id: 'marketing', label: 'Marketing Solutions', dot: 'var(--vertical-marketing)' },
];
export type WorkItem = { slug: string; vertical: Vertical; team: string; kind: string; title: string; summary: string; cover: string };
export type FeaturedWork = WorkItem & { results: { fig: string; label: string }[] };
export function WorkBrowser({ items, featured }: { items: WorkItem[]; featured: FeaturedWork | null }) {
  const [team, setTeam] = useState('all');
  const shown = items.filter((p) => team === 'all' || p.vertical === team);
  return (
    <div className="stack" style={{ gap: 'var(--space-10)' }}>
      <Chips options={TEAM_FILTERS} value={team} onChange={setTeam} label="Filter by team" />
      {team === 'all' && featured && (
        <Link href={`/work/${featured.slug}/`} className="featured">
          <Cover src={featured.cover} label="[Featured project visual]" className="featured__media" />
          <div className="featured__body">
            <span className="mono-label mono-label--accent">Featured · {featured.team}</span>
            <h2 className="featured__title">{featured.title}</h2>
            <p className="small">{featured.summary}</p>
            {featured.results.length > 0 && (
              <div className="featured__results">
                {featured.results.map((r, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}><span className="featured__fig">{r.fig}</span><span className="mono-label" style={{ letterSpacing: 0, textTransform: 'none', fontFamily: 'var(--font-sans)', fontSize: 13 }}>{r.label}</span></div>
                ))}
              </div>
            )}
          </div>
        </Link>
      )}
      <div className="grid-2" aria-live="polite">
        {shown.map((p) => (
          <Link key={p.slug} href={`/work/${p.slug}/`} className="work-card">
            <Cover src={p.cover} label="[Project visual]" />
            <div className="tags"><Tag tone={p.vertical}>{p.team}</Tag>{p.kind && <Tag>{p.kind}</Tag>}</div>
            <h3 className="h3">{p.title}</h3>
            <p className="small">{p.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

const TOPIC_FILTERS: FilterOption[] = [
  { id: 'all', label: 'All', dot: 'var(--mint-500)' },
  { id: 'creative', label: 'AI & Creative', dot: 'var(--vertical-creative)' },
  { id: 'tech', label: 'Technology', dot: 'var(--vertical-tech)' },
  { id: 'marketing', label: 'Marketing', dot: 'var(--vertical-marketing)' },
];
export type Article = { slug: string; vertical: Vertical | 'unsure'; topic: string; title: string; read: string; date: string };
export function InsightsBrowser({ articles, featured }: { articles: Article[]; featured: Article | null }) {
  const [topic, setTopic] = useState('all');
  const shown = articles.filter((a) => topic === 'all' || a.vertical === topic);
  return (
    <div className="stack" style={{ gap: 'var(--space-10)' }}>
      <Chips options={TOPIC_FILTERS} value={topic} onChange={setTopic} label="Filter by topic" />
      {topic === 'all' && featured && (
        <Link href={`/insights/${featured.slug}/`} className="featured featured--brand">
          <div className="featured__body" style={{ flex: '1 1 460px' }}>
            <span className="mono-label" style={{ color: 'var(--text-on-brand-accent)' }}>Featured · {featured.topic}</span>
            <h2 className="featured__title">{featured.title}</h2>
            <span style={{ fontSize: 14, color: 'var(--text-on-brand-muted)' }}>{featured.date || '[Date]'} · {featured.read || '[6]'} min read</span>
          </div>
          <div className="featured__art"><div className="dots" aria-hidden="true" /><Logo variant="mark" height={260} label="" /></div>
        </Link>
      )}
      <div className="grid-3" aria-live="polite">
        {shown.map((a) => (
          <Link key={a.slug} href={`/insights/${a.slug}/`} className="article-card">
            <div><Tag tone={a.vertical === 'unsure' ? 'neutral' : a.vertical}>{a.topic}</Tag></div>
            <h3 className="h3" style={{ fontSize: 22, lineHeight: '28px' }}>{a.title}</h3>
            <span className="article-card__meta">{a.date || '[Date]'} · {a.read || '[5]'} min read</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------- Forms ---------- */
// Briefs are saved as leads in Gecko Admin, then emailed to the team's address from Settings.

const TEAMS = [
  { id: 'creative', label: 'AI Creative & Production', dot: 'var(--vertical-creative)' },
  { id: 'tech', label: 'Tech Solutions', dot: 'var(--vertical-tech)' },
  { id: 'marketing', label: 'Marketing Solutions', dot: 'var(--vertical-marketing)' },
  { id: 'unsure', label: 'Not sure yet', dot: 'var(--mint-500)' },
];
export function ContactForm() {
  const [team, setTeam] = useState('tech');
  const [sent, setSent] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string>();
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    const next: Record<string, string> = {};
    if (!data.name?.trim()) next.name = 'Enter your name.';
    if (!/^\S+@\S+\.\S+$/.test(data.email ?? '')) next.email = 'Enter a work email like name@company.com.';
    if (!data.company?.trim()) next.company = 'Enter your company name.';
    if ((data.brief ?? '').trim().length < 10) next.brief = 'Tell us a little more about the project.';
    setErrors(next);
    if (Object.keys(next).length) return;
    setBusy(true); setFailure(undefined);
    try {
      const r = await submitBrief({ ...data, team });
      if (r.ok) setSent(true);
      else { if (r.errors) setErrors(r.errors); if (r.message) setFailure(r.message); }
    } catch {
      setFailure('Something went wrong sending your brief. Please try again, or email us directly.');
    } finally { setBusy(false); }
  }
  const picked = TEAMS.find((t) => t.id === team)!;
  if (sent) {
    return (
      <div className="form-card" role="status">
        <span className="icon-tile" style={{ width: 56, height: 56, background: 'var(--bg-brand)', color: 'var(--text-on-brand-accent)' }}><Icon name="check" size={28} /></span>
        <h2 className="h3" style={{ fontSize: 34, lineHeight: '40px', fontWeight: 700 }}>Brief received</h2>
        <p className="small" style={{ fontSize: 16 }}>Thank you. We have your brief for {picked.id === 'unsure' ? 'your project' : picked.label} and will be in touch to set up a first call.</p>
        <div><Button variant="secondary" onClick={() => setSent(false)}>Send another brief</Button></div>
      </div>
    );
  }
  return (
    <form className="form-card" onSubmit={onSubmit} noValidate>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <h2 className="h3" style={{ fontSize: 30, lineHeight: '36px', fontWeight: 700 }}>Start a project</h2>
        <p className="small">Takes about two minutes.</p>
      </div>
      <fieldset>
        <legend>Which team do you need?</legend>
        <div className="chips">
          {TEAMS.map((t) => (
            <button key={t.id} type="button" className="chip" aria-pressed={t.id === team} onClick={() => setTeam(t.id)}>
              <span className="chip__dot" style={{ background: t.dot }} aria-hidden="true" />{t.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div aria-hidden="true" style={{ position: 'absolute', insetInlineStart: '-10000px', width: 1, height: 1, overflow: 'hidden' }}>
        <label htmlFor="website">Website</label><input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      {failure && <p role="alert" style={{ margin: 0, fontSize: 14, fontWeight: 500, color: 'var(--status-danger)' }}>{failure}</p>}
      <div className="form-grid">
        <TextField id="name" name="name" label="Your name" placeholder="Full name" autoComplete="name" error={errors.name} />
        <TextField id="email" name="email" label="Work email" type="email" placeholder="name@company.com" autoComplete="email" error={errors.email} />
        <TextField id="company" name="company" label="Company" placeholder="Company name" autoComplete="organization" error={errors.company} />
        <TextField id="phone" name="phone" label="Phone" type="tel" placeholder="+971 or +20" autoComplete="tel" optional />
      </div>
      <TextField id="brief" name="brief" label="Tell us about the project" multiline placeholder="What are you building, for whom, and by when?" hint="A few lines is enough. Links to decks or briefs are welcome." error={errors.brief} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>We only use your details to reply to this brief.</span>
        <Button size="lg" type="submit" icon="arrowRight" disabled={busy}>{busy ? 'Sending…' : 'Send brief'}</Button>
      </div>
    </form>
  );
}

export function NewsletterForm() {
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string>();
  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get('nl-email') ?? '');
    if (!/^\S+@\S+\.\S+$/.test(email)) { setError('Enter a work email like name@company.com.'); return; }
    setError(undefined);
    try {
      const r = await subscribeNewsletter(email);
      if (r.ok) setDone(true); else setError(r.errors?.email || 'Please try again.');
    } catch { setError('Something went wrong. Please try again.'); }
  }
  if (done) return <p role="status" style={{ margin: 0, fontSize: 16, fontWeight: 500, color: 'var(--status-success)' }}>Subscribed. The next issue is on its way.</p>;
  return (
    <form className="newsletter__form" onSubmit={onSubmit} noValidate>
      <TextField id="nl-email" name="nl-email" label="Work email" type="email" placeholder="name@company.com" autoComplete="email" error={error} />
      <Button size="lg" type="submit">Subscribe</Button>
    </form>
  );
}

/* ---------- Logo intro (home, first visit only) ---------- */
export function LogoIntro({ children }: { children?: ReactNode }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    let seen = false;
    try { seen = sessionStorage.getItem('gx-intro') === '1'; } catch { /* storage unavailable */ }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (seen || reduce) return;
    setShow(true);
    try { sessionStorage.setItem('gx-intro', '1'); } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), 3900);
    return () => clearTimeout(t);
  }, []);
  if (!show) return <>{children}</>;
  return (
    <>
      {children}
      <div className="gx-intro" aria-hidden="true" onClick={() => setShow(false)}>
        <svg viewBox="-505 -1188 7000 3938" className="gx-intro__svg">
          <g className="gx-intro__mark">
            {LOGO.pieces.map((p, i) => (
              <g key={i} className="gx-intro__arm" style={{ ['--i' as string]: i, ['--dx' as string]: `${p.dx}px`, ['--dy' as string]: `${p.dy}px` }}>
                <g className="gx-intro__armS"><path d={p.d} style={{ fill: 'var(--mint-500)' }} /></g>
              </g>
            ))}
            <g className="gx-intro__g"><path d={LOGO.G} style={{ fill: 'var(--white)' }} /></g>
          </g>
          {LOGO.sol.map((d, i) => <g key={i} className="gx-intro__l" style={{ ['--i' as string]: i }}><path d={d} style={{ fill: 'var(--white)' }} /></g>)}
        </svg>
      </div>
    </>
  );
}
