import type { ReactNode } from 'react';
import Link from 'next/link';
import { LOGO } from './logo-data';

export type Vertical = 'creative' | 'tech' | 'marketing';
export type IconName = 'arrowRight' | 'arrowUpRight' | 'sparkles' | 'code' | 'trendingUp' | 'check' | 'menu' | 'close' | 'mail' | 'layers';

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ');

/* ---------- Logo ---------- */
const TONES = {
  dark: { arm: 'var(--mint-500)', ink: 'var(--white)' },
  light: { arm: 'var(--mint-500)', ink: 'var(--forest-700)' },
  mono: { arm: 'currentColor', ink: 'currentColor' },
} as const;
const VERTICAL_ARM: Record<Vertical, string> = {
  creative: 'var(--vertical-creative)',
  tech: 'var(--vertical-tech)',
  marketing: 'var(--vertical-marketing)',
};
const VIEWBOX = { full: '312 348 5367 866', short: '312 348 2212 866', mark: '312 348 940 866' } as const;

export function Logo({ variant = 'full', tone = 'dark', vertical, height = 32, label, className }: {
  variant?: 'full' | 'short' | 'mark'; tone?: keyof typeof TONES; vertical?: Vertical; height?: number; label?: string; className?: string;
}) {
  const t = TONES[tone];
  const arm = vertical ? VERTICAL_ARM[vertical] : t.arm;
  const [, , w, h] = VIEWBOX[variant].split(' ').map(Number);
  const name = label ?? (variant === 'mark' ? 'Gecko' : 'Gecko Solutions');
  const decorative = label === '';
  return (
    <svg viewBox={VIEWBOX[variant]} width={Math.round((height * w) / h)} height={height} className={cx('gx-logo', className)}
      role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : name} aria-hidden={decorative ? true : undefined} style={{ display: 'block' }}>
      <g style={{ fill: arm }}>{LOGO.pieces.map((p, i) => <path key={i} d={p.d} />)}</g>
      <path d={LOGO.G} style={{ fill: t.ink }} />
      {variant === 'full' && <g style={{ fill: t.ink }}>{LOGO.sol.map((d, i) => <path key={i} d={d} />)}</g>}
      {variant === 'short' && <g style={{ fill: t.ink }}>{LOGO.ecko.map((d, i) => <path key={i} d={d} />)}</g>}
    </svg>
  );
}

/* ---------- Icon ---------- */
const ICONS: Record<IconName, ReactNode> = {
  arrowRight: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  arrowUpRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
  sparkles: <><path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6z" /><path d="M19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z" /></>,
  code: <><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m14 4-4 16" /></>,
  trendingUp: <><path d="m3 17 6-6 4 4 8-8" /><path d="M15 7h6v6" /></>,
  check: <path d="m5 12 5 5 9-10" />,
  menu: <><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>,
  close: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /></>,
};
export function Icon({ name, size = 20, label, className }: { name: IconName; size?: number; label?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round"
      className={cx('gx-icon', className)} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {ICONS[name]}
    </svg>
  );
}

/* ---------- Button ---------- */
type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost'; size?: 'sm' | 'md' | 'lg'; icon?: IconName; href?: string; onBrand?: boolean;
  type?: 'button' | 'submit'; disabled?: boolean; onClick?: () => void; className?: string; children: ReactNode;
};
export function Button({ variant = 'primary', size = 'md', icon, href, onBrand, type = 'button', disabled, onClick, className, children }: ButtonProps) {
  const cls = cx('gx-btn', `gx-btn--${variant}`, `gx-btn--${size}`, onBrand && 'gx-btn--on-brand', className);
  const inner = <><span>{children}</span>{icon && <Icon name={icon} size={size === 'lg' ? 20 : 18} />}</>;
  if (href) {
    const external = /^(https?:|mailto:|tel:)/.test(href);
    return external ? <a href={href} className={cls}>{inner}</a> : <Link href={href} className={cls}>{inner}</Link>;
  }
  return <button type={type} className={cls} onClick={onClick} disabled={disabled}>{inner}</button>;
}

/* ---------- Eyebrow, Tag ---------- */
export function Eyebrow({ tone = 'accent', onBrand, children }: { tone?: 'accent' | Vertical; onBrand?: boolean; children: ReactNode }) {
  return (
    <div className={cx('gx-eyebrow', `gx-eyebrow--${tone}`, onBrand && 'gx-eyebrow--on-brand')}>
      <span className="gx-eyebrow__dot" aria-hidden="true" /><span>{children}</span>
    </div>
  );
}
export function Tag({ tone = 'neutral', children }: { tone?: 'neutral' | Vertical; children: ReactNode }) {
  return <span className={cx('gx-tag', `gx-tag--${tone}`)}>{children}</span>;
}

/* ---------- SectionHeader ---------- */
export function SectionHeader({ eyebrow, tone, title, lede, align, as: H = 'h2' }: {
  eyebrow?: ReactNode; tone?: 'accent' | Vertical; title: ReactNode; lede?: ReactNode; align?: 'start' | 'center'; as?: 'h1' | 'h2';
}) {
  return (
    <div className={cx('gx-section-header', align === 'center' && 'gx-section-header--center')}>
      {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
      <H className="gx-section-header__title">{title}</H>
      {lede && <p className="gx-section-header__lede">{lede}</p>}
    </div>
  );
}

/* ---------- Hero (home) ---------- */
type Action = { label: string; href: string };
export function Hero({ eyebrow, title, lede, primary, secondary }: { eyebrow?: ReactNode; title: ReactNode; lede?: ReactNode; primary?: Action; secondary?: Action }) {
  return (
    <section className="gx-hero">
      <div className="gx-hero__grid" aria-hidden="true" />
      <div className="gx-hero__mark" aria-hidden="true"><Logo variant="mark" height={640} label="" /></div>
      <div className="gx-hero__inner">
        {eyebrow && <Eyebrow onBrand>{eyebrow}</Eyebrow>}
        <h1 className="gx-hero__title">{title}</h1>
        {lede && <p className="gx-hero__lede">{lede}</p>}
        <div className="gx-hero__actions">
          {primary && <Button size="lg" onBrand href={primary.href} icon="arrowRight">{primary.label}</Button>}
          {secondary && <Button variant="secondary" size="lg" onBrand href={secondary.href}>{secondary.label}</Button>}
        </div>
      </div>
    </section>
  );
}

/* ---------- PageHero (inner pages) ---------- */
export function PageHero({ eyebrow, title, lede, tone, vertical, showMark = true, actions }: {
  eyebrow: string; title: string; lede: string; tone?: 'accent' | Vertical; vertical?: Vertical; showMark?: boolean; actions?: ReactNode;
}) {
  return (
    <section className="page-hero">
      <div className="dots" aria-hidden="true" />
      {showMark && (
        <div className={cx('page-hero__mark', vertical && 'page-hero__mark--vertical')} aria-hidden="true">
          <Logo variant="mark" vertical={vertical} height={vertical ? 620 : 600} label="" />
        </div>
      )}
      <div className="page-hero__inner">
        {tone && tone !== 'accent' ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : <Eyebrow onBrand>{eyebrow}</Eyebrow>}
        <h1 className="page-hero__title">{title}</h1>
        <p className="page-hero__lede">{lede}</p>
        {actions && <div className="page-hero__actions">{actions}</div>}
      </div>
    </section>
  );
}

/* ---------- CapabilityCard ---------- */
const VERT: Record<Vertical, { icon: IconName; label: string }> = {
  creative: { icon: 'sparkles', label: 'AI Creative & Production' },
  tech: { icon: 'code', label: 'Tech Solutions' },
  marketing: { icon: 'trendingUp', label: 'Marketing Solutions' },
};
export function CapabilityCard({ vertical, title, description, points, href, linkLabel = 'Explore' }: {
  vertical: Vertical; title: string; description: string; points?: string[]; href?: string; linkLabel?: string;
}) {
  const v = VERT[vertical];
  return (
    <article className={cx('gx-cap', `gx-cap--${vertical}`)}>
      <div className="gx-cap__top"><span className="gx-cap__icon"><Icon name={v.icon} size={24} /></span><span className="gx-cap__label">{v.label}</span></div>
      <h3 className="gx-cap__title">{title}</h3>
      <p className="gx-cap__body">{description}</p>
      {points && points.length > 0 && (
        <ul className="gx-cap__list">{points.map((p) => <li key={p}><Icon name="check" size={16} /><span>{p}</span></li>)}</ul>
      )}
      {href && <Link className="gx-cap__link" href={href}><span>{linkLabel}</span><Icon name="arrowUpRight" size={18} /></Link>}
    </article>
  );
}

/* ---------- ProcessSteps ---------- */
export function ProcessSteps({ steps }: { steps: { title: string; body: string }[] }) {
  return (
    <ol className="gx-steps">
      {steps.map((s, i) => (
        <li key={s.title} className="gx-steps__item">
          <span className="gx-steps__num">{String(i + 1).padStart(2, '0')}</span>
          <h3 className="gx-steps__title">{s.title}</h3>
          <p className="gx-steps__body">{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------- CTABand ---------- */
export function CTABand({ eyebrow = 'Start a project', title = 'Have something to build?', body = 'Tell us what you are working on and which team you need. We will set up a first call.', action = { label: 'Book a call', href: '/contact/' } }: {
  eyebrow?: string; title?: string; body?: string; action?: Action;
}) {
  return (
    <section className="section--cta">
      <div className="container">
        <div className="gx-cta">
          <div className="gx-cta__mark" aria-hidden="true"><Logo variant="mark" height={420} label="" /></div>
          <div className="gx-cta__inner">
            <Eyebrow onBrand>{eyebrow}</Eyebrow>
            <h2 className="gx-cta__title">{title}</h2>
            <p className="gx-cta__body">{body}</p>
            <Button size="lg" onBrand href={action.href} icon="arrowRight">{action.label}</Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- TextField ---------- */
export function TextField({ id, name, label, type = 'text', placeholder, hint, error, optional, multiline, required, autoComplete }: {
  id: string; name: string; label: string; type?: string; placeholder?: string; hint?: string; error?: string; optional?: boolean; multiline?: boolean; required?: boolean; autoComplete?: string;
}) {
  const describedBy = error ? `${id}-err` : hint ? `${id}-hint` : undefined;
  const common = { id, name, className: 'gx-field__control', placeholder, required: required ?? !optional, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy, autoComplete };
  return (
    <div className={cx('gx-field', error && 'gx-field--error')}>
      <label className="gx-field__label" htmlFor={id}>{label}{optional && <span className="gx-field__opt"> (optional)</span>}</label>
      {multiline ? <textarea rows={4} {...common} /> : <input type={type} {...common} />}
      {error ? <p id={`${id}-err`} className="gx-field__error">Error: {error}</p> : hint ? <p id={`${id}-hint`} className="gx-field__hint">{hint}</p> : null}
    </div>
  );
}

/* ---------- Footer ---------- */
const toUrl = (v: string) => (/^https?:\/\//.test(v) ? v : `https://${v}`);
export function Footer({ linkedin, instagram }: { linkedin?: string; instagram?: string } = {}) {
  const social = [['LinkedIn', linkedin], ['Instagram', instagram]].filter((x): x is [string, string] => !!x[1]?.trim());
  const cols = [
    { title: 'Capabilities', links: [['AI Creative & Production', '/capabilities/ai-creative-production/'], ['Tech Solutions', '/capabilities/tech-solutions/'], ['Marketing Solutions', '/capabilities/marketing-solutions/']] },
    { title: 'Company', links: [['About', '/about/'], ['Work', '/work/'], ['Insights', '/insights/'], ['Contact', '/contact/']] },
    ...(social.length ? [{ title: 'Follow', links: social.map(([l, v]) => [l, toUrl(v)]) }] : []),
  ];
  return (
    <footer className="gx-footer">
      <div className="gx-footer__inner">
        <div className="gx-footer__brand"><Logo variant="full" height={30} /><p className="gx-footer__tagline">Creative, technology and marketing under one roof.</p></div>
        <div className="gx-footer__cols">
          {cols.map((c) => (
            <div key={c.title} className="gx-footer__col">
              <h2 className="gx-footer__heading">{c.title}</h2>
              <ul>{c.links.map(([l, h]) => <li key={h}>{/^https?:/.test(h) ? <a href={h} rel="noopener noreferrer" target="_blank">{l}</a> : <Link href={h}>{l}</Link>}</li>)}</ul>
            </div>
          ))}
        </div>
      </div>
      <div className="gx-footer__base"><span>© 2026 Gecko Solutions</span><span className="gx-footer__loc">UAE · Egypt</span></div>
    </footer>
  );
}

/* ---------- Placeholder visual ---------- */
export function Placeholder({ label, ratio = '4x3', className }: { label: string; ratio?: '4x3' | '16x10' | '4x5' | '1x1'; className?: string }) {
  return <div className={cx('ph', `ph--${ratio}`, className)} role="img" aria-label={`Placeholder: ${label}`}>{label}</div>;
}

/* ---------- Cover: an uploaded image, or the placeholder until one exists ---------- */
export function Cover({ src, alt = '', label, ratio = '4x3', className }: { src?: string; alt?: string; label: string; ratio?: '4x3' | '16x10' | '4x5' | '1x1'; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt={alt} className={cx('cover', `ph--${ratio}`, className)} loading="lazy" /> : <Placeholder label={label} ratio={ratio} className={className} />;
}
