import { eq } from 'drizzle-orm';
import type { DB } from './index';
import { users, settings, contentItems, type SiteSettings } from './schema';
import type { CaseData, ArticleData, TeamData } from '../content-types';
import { WORK, ARTICLES, FEATURED_ARTICLE } from '../../content/site';

const EMPTY_SETTINGS: SiteSettings = {
  contactEmail: '', phone: '', uaeCity: '', egyptCity: '',
  recipients: { creative: '', tech: '', marketing: '', unsure: '' },
  linkedin: '', instagram: '',
};

/** Starting content: the placeholders the site shipped with, so the live site looks identical on day one. */
function startingContent() {
  const results = ['[Result one]', '[Result two]', '[Result three]'].map((label) => ({ fig: '[00%]', label }));
  const kase = (kind: string, summary: string): CaseData => ({
    client: '[Client]', project: '[Project name]', kind, summary,
    challenge: '[What the client needed and why it mattered]', whatWeDid: '[The work, the team and how it came together]',
    results, cover: '', seoDescription: '',
  });
  const body = '[Article introduction]\n\n## [Section heading]\n\n[Article body]';
  const art = (title: string, readTime: string): ArticleData => ({ title, body, cover: '', readTime, publishDate: '', author: '', seoDescription: '' });
  const team = (d: TeamData) => d;
  return [
    { type: 'case' as const, slug: 'featured-project', team: 'tech' as const, featured: true, sort: 0, data: kase('Featured', '[Two lines on the challenge and what we built]') },
    ...WORK.map((w, i) => ({ type: 'case' as const, slug: w.slug, team: w.vertical, featured: false, sort: i + 1, data: kase(w.kind, '[One line on what we did and the result]') })),
    { type: 'article' as const, slug: FEATURED_ARTICLE.slug, team: 'unsure' as const, featured: true, sort: 0, data: art(FEATURED_ARTICLE.title, '[6]') },
    ...ARTICLES.map((a, i) => ({ type: 'article' as const, slug: a.slug, team: a.vertical, featured: false, sort: i + 1, data: art(a.title, a.read) })),
    { type: 'team' as const, slug: 'ramy-khater', team: 'unsure' as const, featured: true, sort: 0, data: team({
      name: 'Ramy Khater', role: 'Founder', portrait: '',
      bio: 'More than 17 years leading marketing and commercial teams across MENA. Ramy was Head of Marketing at Dubizzle Group (Dubizzle and Bayut), Digital Marketing Director at Cleopatra Hospitals Group and Head of Advertising & Digital at AXA Egypt, after roles at Crédit Agricole Egypt and OMD.',
      tags: ['Dubizzle', 'Bayut', 'Cleopatra Hospitals', 'AXA Egypt', 'Crédit Agricole Egypt', 'OMD'],
    }) },
    ...(['creative', 'tech', 'marketing'] as const).map((t, i) => ({ type: 'team' as const, slug: `${t}-lead`, team: t, featured: false, sort: i + 1, data: team({
      name: '[Name]', role: `[Role] · ${{ creative: 'AI Creative & Production', tech: 'Tech Solutions', marketing: 'Marketing Solutions' }[t]} lead`, bio: '', portrait: '', tags: [],
    }) })),
  ];
}

/** Idempotent: safe to run on every build and every local start. Never seeds sample leads. */
export async function bootstrap(db: DB) {
  const existing = await db.select({ id: settings.id }).from(settings).limit(1);
  if (!existing.length) {
    await db.insert(settings).values({ id: 1, data: EMPTY_SETTINGS }).onConflictDoNothing();
    const now = new Date();
    await db.insert(contentItems).values(startingContent().map((c) => ({
      type: c.type, slug: c.slug, team: c.team, featured: c.featured, sort: c.sort,
      draft: c.data as unknown as Record<string, unknown>, published: c.data as unknown as Record<string, unknown>, publishedAt: now,
    }))).onConflictDoNothing();
    console.log('bootstrap: created settings and imported starting content.');
  }
  const admins = (process.env.ADMIN_EMAIL || '').split(',').map((e) => e.trim().toLowerCase()).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));
  for (const email of admins) {
    const found = await db.select({ id: users.id }).from(users).where(eq(users.email, email)).limit(1);
    if (!found.length) {
      await db.insert(users).values({ email, name: '', role: 'admin' }).onConflictDoNothing();
      console.log(`bootstrap: created admin ${email}.`);
    }
  }
}
