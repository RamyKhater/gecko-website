# Gecko Solutions website

The Gecko Solutions marketing site: Next.js (App Router) + TypeScript, built from the Gecko Solutions design system. It exports as a fully static site.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

No setup is needed locally: without `DATABASE_URL` the site uses an embedded Postgres (PGlite) in `.pglite/`, migrated and filled with the starting content on first start, and emails are printed to the server log. Put `ADMIN_EMAIL=you@example.com` in `.env.local`, open `/admin/login/`, and copy the sign-in link from the terminal. `npm run db:reset` deletes the local database.

`npm run dev` and `npm run build` first regenerate `src/styles/tokens.css` from `design-system/tokens.json`, so the design system stays the single source of colours, type and spacing.

## Admin (`/admin`)

Leads, case studies, articles, team members, company settings, and users with roles (Admin / Editor / Viewer). Sign-in is by emailed magic link; only invited people can sign in. See `ADMIN-PLAN.md` for the design and `.env.example` for every setting.

- **Content** is stored as a draft and a separately published copy, so saving a draft never changes the live site. Publishing refreshes the public pages within seconds.
- **Leads**: every contact-form brief is saved first, then emailed to the team's address from Settings. If the email fails, the lead is kept and flagged in the admin.
- **Database migrations** live in `drizzle/` (generate with `npm run db:generate` after changing `src/lib/db/schema.ts`). They run during the Vercel build when `DATABASE_URL` is set.

## What's here

| Path | What |
|---|---|
| `src/app/` | Pages: home, three capability pages, about, work (+ case-study template), insights (+ article template), contact, 404, sitemap, robots |
| `src/components/ui.tsx` | Design-system components: Logo, Icon, Button, Eyebrow, Tag, SectionHeader, Hero, PageHero, CapabilityCard, ProcessSteps, CTABand, TextField, Footer |
| `src/components/interactive.tsx` | Client components: NavBar with mobile menu, Work and Insights filters, contact and newsletter forms, home-page logo intro |
| `src/content/site.ts` | All page copy and lists (verticals, services, work, articles) |
| `src/styles/` | Generated tokens, ported component styles, page layouts |
| `design/`, `design-system/`, `assets/` | The approved designs, design system and logos this site is built from |
| `BRIEF.md`, `CLAUDE.md` | The build brief and the rules for anyone (or Claude Code) working on the site |

## Deploying

Hosted on Vercel (team Gecko solutions, project `gecko-website`); every push to `main` deploys. Production needs: Neon (Postgres) and Blob added under the project's Storage tab, `RESEND_API_KEY` + `EMAIL_FROM` on a verified domain, and `ADMIN_EMAIL` for the first admin. Set `SITE_URL` once a custom domain is attached.

## Not built yet

- **Arabic.** Layouts use logical CSS properties, ready for an RTL version once the Arabic copy exists.
- **Newsletter sending.** Sign-ups are stored in the admin; connecting an email-marketing tool is still to do.
