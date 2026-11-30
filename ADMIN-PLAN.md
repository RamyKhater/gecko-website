# Admin panel: build plan

Builds the `/admin` panel specified in `BRIEF.md` §9 and designed in `design/admin/`, in one release.

**Decisions (owner, 2026-11-30):** magic-link sign-in · Resend for email · Neon Postgres + Vercel Blob · everything in one release (leads, content, settings, users).

---

## 1. Architecture

| Piece | Choice | Notes |
|---|---|---|
| App | Next.js 15 (current), **static export removed** | `output: 'export'` goes; the site becomes a server app on Vercel. Public pages stay pre-rendered (ISR) so they remain as fast as today. |
| Database | Neon Postgres via Drizzle ORM | Typed schema in `src/db/schema.ts`, migrations in `drizzle/`, run automatically during the Vercel build. |
| Images | Vercel Blob | Cover images and portraits uploaded from the editor; public URLs stored in the DB. |
| Email | Resend | Sign-in links, lead notifications to each team's address. |
| Auth | Own magic-link flow | Single-use token (hashed, 15-minute expiry) → signed, httpOnly session cookie (30 days). Only emails already in the users table can sign in; no self sign-up. |
| Roles | Admin / Editor / Viewer | Enforced on the server in every admin page, server action and API route, not just hidden in the UI. Editors see leads and content for their own team only. |

## 2. Data model

- **users**: email, name, role (`admin` / `editor` / `viewer`), team (for editors), active, last sign-in
- **login_tokens**: hashed token, user, expiry, used-at
- **sessions**: id, user, expiry
- **leads**: ref, name, company, email, phone, team, brief, status (`new` / `contacted` / `won` / `lost`), internal note, assigned team, received-at, source page
- **newsletter_subscribers**: email, subscribed-at
- **case_studies**: slug, client, project name, team, summary, challenge, what we did, results (up to three, figure + label), cover image, SEO description, featured, status (`draft` / `published`), published-at, updated-at
- **articles**: slug, title, topic, body (Markdown), cover, read time, publish date, status, updated-at
- **team_members**: name, role, team, bio, portrait, order, status
- **settings** (single row): contact email, phone, UAE and Egypt cities, one brief-recipient email per team, social links
- **audit_log**: who changed what and when (sign-ins, status changes, publishes, user/role changes)

The current copy in `src/content/site.ts` (work items, articles, team) is imported once as the starting published content, so the live site looks identical on day one. The sample leads in the designs are **never** seeded.

## 3. Admin screens (matching `design/admin/`)

| Route | Built from | Key behaviour |
|---|---|---|
| `/admin/login` | `AdminLogin.dc.html` | Email field → "Check your inbox". The password field and "Forgot your password?" from the design are replaced by the magic-link flow. |
| `/admin/leads` | `AdminLeads.dc.html` | Summary figures, status filters with counts, table, detail panel (status buttons, note, reply by email via `mailto:`, assign to team), CSV export. |
| `/admin/content` | `AdminContent.dc.html` | Tabs: case studies, articles, team members; status, featured flag, "New …". |
| `/admin/content/[type]/[id]` | `AdminEditor.dc.html` | Editors for all three types; Save draft / Publish / Update; Preview of the draft on the real page layout. |
| `/admin/settings` | `AdminSettings.dc.html` | Company details, brief recipients per team, social links, users and roles (invite by email, change role, deactivate). Admin only. |

Light theme, Forest sidebar, design-system tokens and components throughout; WCAG 2.2 AA as the rest of the site.

## 4. Public site changes

- **Contact form** → server action: validate, honeypot + per-IP rate limit, save the lead, then email the team's recipient from settings. If the email fails, the lead is still saved (and flagged), so no brief is lost.
- **Newsletter form** → saves the subscriber.
- **Work, Insights, About, Footer, Contact details** read published content and settings from the DB.
- **Publishing** calls `revalidatePath` for the affected pages, so changes go live within seconds; saving a draft never touches the live site.
- Sitemap lists published case studies and articles from the DB.

## 5. Build order

1. Remove static export; add Drizzle, Neon, schema and migrations; import current content. *Check: site renders identically from the DB.*
2. Magic-link auth, sessions, role guards, audit log. *Check: unauthorised users and roles are refused on the server.*
3. Contact + newsletter forms → leads; Resend notifications. *Check: a test brief appears in the admin and the team email arrives.*
4. Leads screen with filters, detail panel, CSV export.
5. Content list + three editors, Blob uploads, draft/publish/preview, revalidation.
6. Settings + users and roles; public pages read settings.
7. End-to-end pass on a Vercel preview with a separate Neon branch; accessibility and mobile checks; then production.

## 6. What the owner needs to do

1. **Vercel → Gecko solutions → gecko-website → Storage:** add **Neon** (Postgres) and **Blob**. This accepts their terms, so it must be done by you; it sets `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN` automatically.
2. **Resend:** create an account and an API key, and verify a sending domain. ⚠️ Resend can only email arbitrary addresses from a **domain you own and verify with DNS records**. Until Gecko's domain is set up, sign-in links and lead emails can only go to the Resend account's own address, so a custom domain is effectively required for launch.
3. **First admin:** confirm which email address gets the first Admin account.
4. **Team inboxes:** confirm the brief-recipient address for Creative, Tech and Marketing (and "Not sure yet").

## 7. Risks and notes

- **Preview vs production data:** each Vercel preview should use its own Neon branch, so testing never writes to live leads.
- **Cost:** Neon, Blob and Resend free tiers cover this site's expected volume.
- **Placeholders** in `CONTENT-TODO.md` (client names, results, contact details) become editable in the admin rather than in code.
- **Cookies:** the only cookie added is the admin session cookie, set only after an admin signs in. Public visitors get no cookies, trackers or analytics (per `CLAUDE.md`).
- **Arabic:** the admin stays English; public content fields are structured so Arabic versions can be added later without a schema rewrite.
