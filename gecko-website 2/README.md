# Gecko Solutions website

The Gecko Solutions marketing site: Next.js (App Router) + TypeScript, built from the Gecko Solutions design system. It exports as a fully static site.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
```

`npm run dev` and `npm run build` first regenerate `src/styles/tokens.css` from `design-system/tokens.json`, so the design system stays the single source of colours, type and spacing.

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

The `out/` folder is a static site and can be hosted anywhere (Vercel, Netlify, Cloudflare Pages, any static host). The hosting provider has not been chosen yet. Before going live, replace `https://www.example.com` in `src/app/layout.tsx`, `src/app/sitemap.ts` and `src/app/robots.ts` with the real domain.

## Not built yet

- **Form delivery.** The contact and newsletter forms validate and show their success states, but `deliver()` in `src/components/interactive.tsx` is a stub until an email or CRM provider is chosen.
- **Admin panel.** Designed in `design/admin/` and specified in `BRIEF.md` section 9. It needs a database, hosting and a sign-in method to be chosen first.
- **Arabic.** Layouts use logical CSS properties, ready for an RTL version once the Arabic copy exists.
