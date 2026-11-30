import { pgTable, serial, integer, text, timestamp, boolean, jsonb, uniqueIndex, index } from 'drizzle-orm/pg-core';

/** Team keys used across leads, content and editor scoping. `gecko` = the company as a whole. */
export const TEAM_KEYS = ['creative', 'tech', 'marketing', 'unsure'] as const;
export type TeamKey = (typeof TEAM_KEYS)[number];
export const ROLES = ['admin', 'editor', 'viewer'] as const;
export type Role = (typeof ROLES)[number];
export const LEAD_STATUSES = ['new', 'contacted', 'won', 'lost'] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const CONTENT_TYPES = ['case', 'article', 'team'] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  name: text('name').notNull().default(''),
  role: text('role').$type<Role>().notNull().default('viewer'),
  /** Editors only see leads and content for this team. Null = all teams. */
  team: text('team').$type<TeamKey>(),
  active: boolean('active').notNull().default(true),
  lastSignInAt: timestamp('last_sign_in_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('users_email_idx').on(t.email)]);

export const loginTokens = pgTable('login_tokens', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('login_tokens_hash_idx').on(t.tokenHash), index('login_tokens_user_idx').on(t.userId)]);

export const sessions = pgTable('sessions', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  tokenHash: text('token_hash').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('sessions_hash_idx').on(t.tokenHash)]);

export const leads = pgTable('leads', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  company: text('company').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  team: text('team').$type<TeamKey>().notNull(),
  brief: text('brief').notNull(),
  status: text('status').$type<LeadStatus>().notNull().default('new'),
  note: text('note').notNull().default(''),
  ipHash: text('ip_hash'),
  /** Null when the team notification was sent; otherwise why it failed. The lead is saved either way. */
  notifyError: text('notify_error'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('leads_created_idx').on(t.createdAt), index('leads_ip_idx').on(t.ipHash, t.createdAt)]);

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [uniqueIndex('newsletter_email_idx').on(t.email)]);

/**
 * Case studies, articles and team members.
 * `draft` is what editors work on; `published` is the snapshot the public site reads.
 * Saving a draft never changes `published`; publishing copies draft → published.
 */
export const contentItems = pgTable('content_items', {
  id: serial('id').primaryKey(),
  type: text('type').$type<ContentType>().notNull(),
  slug: text('slug').notNull(),
  team: text('team').$type<TeamKey>().notNull(),
  featured: boolean('featured').notNull().default(false),
  sort: integer('sort').notNull().default(0),
  draft: jsonb('draft').$type<Record<string, unknown>>().notNull(),
  published: jsonb('published').$type<Record<string, unknown> | null>(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
}, (t) => [uniqueIndex('content_type_slug_idx').on(t.type, t.slug)]);

export type SiteSettings = {
  contactEmail: string; phone: string; uaeCity: string; egyptCity: string;
  recipients: Record<TeamKey, string>;
  linkedin: string; instagram: string;
};

export const settings = pgTable('settings', {
  id: integer('id').primaryKey().default(1),
  data: jsonb('data').$type<SiteSettings>().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const auditLog = pgTable('audit_log', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  target: text('target').notNull().default(''),
  detail: jsonb('detail').$type<Record<string, unknown>>(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [index('audit_created_idx').on(t.createdAt)]);
