# Gecko Solutions website: project instructions

You are building the production website for **Gecko Solutions**, a company offering creative, technology and marketing under one roof, for brands across the UAE and the wider GCC. The full brief is in `BRIEF.md`; read it first, then `design-system/README.md`.

## Source of truth

1. `design-system/` is the brand: tokens, rules, voice and component behaviour. When anything conflicts, the design system wins.
2. `design/pages/*.dc.html` (public site) and `design/admin/*.dc.html` (admin panel) are the approved designs: section order, copy, layout and states. They are design-tool files (they reference a `support.js` runtime and `<x-import component-from-global-scope="GeckoUI.X">` tags that mount design-system components with the given props). Read them as specs; do not ship them.
3. `assets/logos/` holds the only approved logo files. Never redraw or approximate the logo.

## How to read a `.dc.html` page

- `<x-import component-from-global-scope="GeckoUI.Hero" title="…" primary="{{heroPrimary}}">` = render the `Hero` component with those props. `{{name}}` values come from the `renderVals()` object in the `<script type="text/x-dc">` block at the bottom of the file.
- `<sc-for list="{{items}}" as="item">` = map over a list; `<sc-if value="{{cond}}">` = conditional.
- Inline `style="…"` using `var(--token)` = the exact layout and spacing to reproduce.
- `design-system/components/bundle.js` and `bundle.css` are a working React reference of every component: port them into real typed components, keeping class behaviour, states and accessibility.

## Rules

- Use the design tokens; never hard-code a colour, size or font that has a token. `design-system/tokens.json` is the source; `design/gecko-tokens.css` shows them compiled to CSS variables (dark first, light under `[data-theme="light"]`).
- Dark is the default theme. Keep the light theme working (long-form pages may use it).
- Accessibility: WCAG 2.2 AA, a visible 2px `focus-ring` outline with a 2px offset, 44px touch targets, one `h1` per page, `prefers-reduced-motion` respected.
- Copy: keep the approved wording. Bracketed text such as `[Client]`, `[00%]` or `[hello@your-domain]` is a placeholder. Keep it visibly marked and collect every one in `CONTENT-TODO.md`; never invent clients, results, statistics or contact details.
- Build for Arabic from day one: logical CSS properties only (`margin-inline-start`, not `margin-left`), `dir` set from the locale. Ship English first; Arabic copy will follow.
- Do not add analytics, cookies, trackers or third-party scripts without asking.
- Ask before choosing a hosting provider or an email/CRM service for the forms.
