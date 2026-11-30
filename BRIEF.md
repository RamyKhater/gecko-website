# Gecko Solutions website: build brief

## 1. What we are building

A fast, professional, high-tech marketing site for Gecko Solutions with eight pages, built from the approved designs and the Gecko Solutions design system. It should feel like a technology company: dark-first, precise and confident, never a generic agency template.

**Brand architecture.** Gecko Solutions (full logo, Mint arms) is the company. It has three verticals, each using the short "Gecko" logo with its own arm colour:

| Vertical | Colour token | Icon | Page |
|---|---|---|---|
| AI Creative & Production | `vertical-creative` (violet) | `sparkles` | `/capabilities/ai-creative-production` |
| Tech Solutions | `vertical-tech` (blue) | `code` | `/capabilities/tech-solutions` |
| Marketing Solutions | `vertical-marketing` (coral) | `trendingUp` | `/capabilities/marketing-solutions` |

House line: **Create. Build. Grow.** (Create = AI Creative & Production, Build = Tech Solutions, Grow = Marketing Solutions.)

## 2. Recommended stack

The owner has not fixed a stack. Unless told otherwise, use:

- **Next.js (App Router) + TypeScript**, statically generated where possible.
- Styling: CSS variables generated from `design-system/tokens.json` (a small build script, so tokens stay the single source), plus CSS Modules or Tailwind mapped onto those variables. Do not duplicate token values by hand.
- Fonts via `next/font/google`: **League Spartan** (600, 700) for display, **Inter** (400–600) for text, **JetBrains Mono** (400, 500) for eyebrows and labels.
- i18n-ready routing (`/en`, `/ar` later) with `dir` from the locale.
- Content for Work and Insights in local MDX or JSON files, so a CMS can be added later without redesign.
- Forms: server actions with validation; leave the delivery provider (email or CRM) behind one function and ask the owner which to use.

## 3. Sitemap and page specs

Every page: NavBar (sticky, full logo, links in this order: Capabilities, Work, About, Insights, Contact; CTA "Start a project" → Contact) and Footer (deep Forest, columns Capabilities and Company, "© 2026 Gecko Solutions", "UAE · Egypt"). Mark the active nav item.

| Route | Design file | Sections, in order |
|---|---|---|
| `/` | `Home.dc.html` | Hero "Create. Build. Grow." (deep Forest, dot grid, large faint mark) → facts strip (mono) → 01 Capabilities: three CapabilityCards → 02 Selected work: 3 case-study cards → 03 Two ways to work with us: Retainer / Equity partnership (equity card highlighted with `shadow-glow`) → 04 How we work: ProcessSteps → CTABand → Footer |
| `/capabilities/ai-creative-production` | `CapCreative.dc.html` | Vertical hero (mark in vertical colour, cropped right) → 01 What we do: intro, tags, six numbered service cards → 02 Process (4 steps) → 03 Selected work (2) → 04 Works best with (other two verticals) → CTABand |
| `/capabilities/tech-solutions` | `CapTech.dc.html` | Same template, Tech content |
| `/capabilities/marketing-solutions` | `CapMarketing.dc.html` | Same template, Marketing content |
| `/about` | `About.dc.html` | Hero → 01 Our story + timeline → 02 What we believe (4) → 03 Leadership: founder profile + three team slots → 04 Where we are (UAE, Egypt) → CTABand |
| `/work` | `Work.dc.html` | Hero → team filter chips (All / three verticals, `aria-pressed`) → featured case study with 3 result figures (shown on "All" only) → project grid filtered by team → CTABand |
| `/insights` | `Insights.dc.html` | Hero → topic filter chips → featured article (on "All" only) → article grid → newsletter sign-up with success state |
| `/contact` | `Contact.dc.html` | Headline + contact details (left), project form (right): team picker (4 options, `aria-pressed`), name, work email, company, phone (optional), project brief (textarea), "Send brief"; success state names the chosen team |

Also build: `/work/[slug]` case-study template and `/insights/[slug]` article template in the same style (no designs yet: compose them from the design system), a 404 page, and the "Capabilities" nav link pointing to a sensible target (the Home capabilities section or a capabilities overview).

## 4. Components to implement

Port every component in `design-system/components/` (reference: `bundle.js`, `bundle.css`, `index.d.ts`, and each `README.md` for rules):

`Logo` (variants full / short / mark; tones dark / light / mono; `vertical` recolours the arms), `Icon`, `Button` (primary / secondary / ghost; sm / md / lg; `onBrand`), `Eyebrow`, `Tag`, `NavBar` (collapses to a 44px menu button under 860px; build the mobile menu panel), `SectionHeader`, `Hero`, `CapabilityCard`, `ProcessSteps`, `CTABand`, `TextField`, `Footer`.

The `Logo` component must use the real vector paths (they are embedded in `bundle.js` as `LOGO`, and the same artwork is in `assets/logos/`).

## 5. Motion

- Hover and focus: `duration-fast` (140ms). Cards lift 2px with `shadow-lift` on hover.
- Section reveals: subtle fade/rise, `duration-slow` (480ms), once per section.
- **Logo intro** on the home page, first visit only: see `design/motion/logo-animation.dc.html`. The G spins in, the six arms pop out from behind it clockwise, the mark slides left, and "ecko Solutions" rises letter by letter. Reimplement with CSS or a light library; skip entirely under `prefers-reduced-motion`.
- `design/motion/mark-loop.dc.html` is a looping mark animation that can be used as the loading indicator.

## 6. Quality bar

- Lighthouse 95+ on Performance, Accessibility, Best Practices and SEO (mobile).
- Fully responsive from 360px to 1440px+; the designs are fluid pages, check them at phone width.
- Semantic HTML, metadata and Open Graph per page (use `assets/logos/gecko-solutions-full-on-dark.svg` on a Forest background for the default OG image), `sitemap.xml`, `robots.txt`, favicon from `gecko-mark-on-dark.svg`.
- Every interactive element is keyboard reachable with a visible focus ring.

## 7. Content still to come (keep as placeholders, list in CONTENT-TODO.md)

- Case studies: client, project name, visuals, results (Home, capability pages, Work).
- Team names, roles and portraits; founder portrait; city names for the UAE and Egypt bases.
- Contact email (and phone, if any).
- Article dates and read times. The article titles are suggested topics, not finished articles.
- About timeline "Next" milestone.
- Arabic copy for every page.

## 8. Definition of done (website)

All eight pages and two templates built and matching the designs, components typed and reusable, tokens generated from `tokens.json`, forms validated with working success states (delivery provider stubbed until chosen), responsive, accessible (AA), `CONTENT-TODO.md` complete, and a README explaining how to run, build and deploy.

## 9. Admin panel (`/admin`)

A custom admin, in the Gecko design system (light theme, deep Forest sidebar), designed in `design/admin/`:

| Route | Design file | What it does |
|---|---|---|
| `/admin/login` | `AdminLogin.dc.html` | Email and password sign-in, "Forgot your password?". Protect every `/admin` route. |
| `/admin/leads` | `AdminLeads.dc.html` | Every contact-form brief lands here. Summary figures (new, in conversation, won, newsletter), status filters with counts, a lead table (name, company, team, received, status) and a detail panel: brief, contact details, status buttons (New / Contacted / Won / Lost), internal note, "Reply by email", "Assign to team". Export CSV. |
| `/admin/content` | `AdminContent.dc.html` | Tabs for case studies, articles and team members: title, team, status (Draft / Published), last updated, featured flag, Edit; a "New …" button per tab. |
| `/admin/content/[type]/[id]` | `AdminEditor.dc.html` | Case-study editor: client, project name, team, one-line summary, challenge, what we did, up to three results (figure + label, client-approved only), page address and search description, cover image upload, "Feature on the Work page", Publish / Update and Save draft, Preview. Build matching editors for articles (title, topic, body as rich text or MDX, cover, read time, publish date) and team members (name, role, team, bio, portrait). |
| `/admin/settings` | `AdminSettings.dc.html` | Company details (contact email, phone, UAE and Egypt cities), where briefs go (one email per team), social links, and users and roles. |

Requirements:

- **Data:** a real database (for example Postgres) for leads, content, settings and users; the public pages read published content and settings from it, replacing the local MDX/JSON plan in section 2. Images go to object storage.
- **Leads:** the contact form writes a lead record, then emails the address set for the chosen team. Newsletter sign-ups are stored too until an email tool is connected.
- **Auth and roles:** Admin (everything, including users and settings), Editor (leads and content for their own team), Viewer (read-only). Hash passwords; consider magic links or Google sign-in as an option, and ask the owner.
- **Publishing:** saving a draft never touches the live site; publishing revalidates the affected public pages.
- The sample leads in the admin designs are mock data for layout only; never seed them into production.

## 10. Definition of done (admin)

Sign-in and roles enforced on every admin route and API, leads captured from the live form with team routing, content and settings editable and reflected on the site after publishing, accessible (AA) and keyboard-usable, with a seeded admin account for the owner.
