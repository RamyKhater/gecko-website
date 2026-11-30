import type { PublicItem } from './data';
import type { WorkItem, FeaturedWork, Article } from '@/components/interactive';
import type { Vertical } from '@/components/ui';
import { CONTENT_TEAM_LABEL, TOPIC_LABEL, titleOf } from './content-types';
import { formatDate } from './format';

const asVertical = (t: string): Vertical => (t === 'creative' || t === 'tech' || t === 'marketing' ? t : 'tech');

export function toWorkItem(c: PublicItem<'case'>): FeaturedWork {
  const d = c.data;
  return {
    slug: c.slug, vertical: asVertical(c.team), team: CONTENT_TEAM_LABEL[c.team], kind: d.kind,
    title: titleOf('case', d), summary: d.summary, cover: d.cover, results: (d.results || []).filter((r) => r.fig || r.label).slice(0, 3),
  };
}
export const splitWork = (cases: PublicItem<'case'>[]): { featured: FeaturedWork | null; items: WorkItem[] } => {
  const f = cases.find((c) => c.featured);
  return { featured: f ? toWorkItem(f) : null, items: cases.filter((c) => c !== f).map(toWorkItem) };
};

export function toArticle(a: PublicItem<'article'>): Article {
  return {
    slug: a.slug, vertical: a.team === 'unsure' ? 'unsure' : asVertical(a.team), topic: TOPIC_LABEL[a.team],
    title: a.data.title, read: a.data.readTime, date: formatDate(a.data.publishDate),
  };
}
