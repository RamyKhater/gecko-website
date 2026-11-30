import type { TeamKey, ContentType } from './db/schema';

export type CaseData = {
  client: string; project: string; kind: string; summary: string; challenge: string; whatWeDid: string;
  results: { fig: string; label: string }[]; cover: string; seoDescription: string;
};
export type ArticleData = {
  title: string; body: string; cover: string; readTime: string; publishDate: string; author: string; seoDescription: string;
};
export type TeamData = { name: string; role: string; bio: string; portrait: string; tags: string[] };

export type DataFor<T extends ContentType> = T extends 'case' ? CaseData : T extends 'article' ? ArticleData : TeamData;

export const EMPTY: { [K in ContentType]: DataFor<K> } = {
  case: { client: '', project: '', kind: '', summary: '', challenge: '', whatWeDid: '', results: [], cover: '', seoDescription: '' },
  article: { title: '', body: '', cover: '', readTime: '', publishDate: '', author: '', seoDescription: '' },
  team: { name: '', role: '', bio: '', portrait: '', tags: [] },
};

/** Labels for the team a lead or item belongs to. For content, `unsure` means the company as a whole. */
export const TEAM_LABEL: Record<TeamKey, string> = {
  creative: 'AI Creative & Production', tech: 'Tech Solutions', marketing: 'Marketing Solutions', unsure: 'Not sure yet',
};
export const CONTENT_TEAM_LABEL: Record<TeamKey, string> = { ...TEAM_LABEL, unsure: 'Gecko Solutions' };
export const TOPIC_LABEL: Record<TeamKey, string> = { creative: 'AI & Creative', tech: 'Technology', marketing: 'Marketing', unsure: 'Gecko Solutions' };
export const TYPE_LABEL: Record<ContentType, { one: string; many: string; cta: string }> = {
  case: { one: 'case study', many: 'Case studies', cta: 'New case study' },
  article: { one: 'article', many: 'Articles', cta: 'New article' },
  team: { one: 'team member', many: 'Team', cta: 'Add team member' },
};
export const titleOf = (type: ContentType, d: Record<string, unknown>): string => {
  if (type === 'case') return [d.client, d.project || d.kind].filter(Boolean).join(' · ') || 'Untitled case study';
  if (type === 'article') return String(d.title || 'Untitled article');
  return [d.name, d.role].filter(Boolean).join(' · ') || 'Unnamed team member';
};
