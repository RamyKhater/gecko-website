# Gecko Solutions

**Creative, technology and marketing under one roof, for brands across the UAE and the wider GCC.** This system builds the Gecko Solutions website: a professional, high-tech presence that shows three capabilities working as one company. AI Creative & Production, Tech Solutions and Marketing Solutions sit under one parent brand.

The website should feel like a technology company: dark-first, precise, quietly confident, with a few deliberate technical signals (mono labels, a fine dot grid, exact spacing). It should never feel like a generic agency template.

## Brand architecture

| Brand | Logo | Arm colour | Use |
|---|---|---|---|
| Gecko Solutions | Full logo (mark + "Gecko Solutions") | Gecko Mint `mint-500` | The company signature: site header, footer, documents |
| Gecko AI Creative & Production | Short logo (mark + "Gecko") with descriptor | Signal Violet `violet-500` | The creative and production vertical |
| Gecko Tech Solutions | Short logo with descriptor | Circuit Blue `blue-500` | Software and platforms |
| Gecko Marketing Solutions | Short logo with descriptor | Spark Coral `coral-500` | Strategy, brand and growth marketing |

The verticals change two things only: the arm colour and the descriptor. The mark, wordmark, Forest ground and type never change.

## Voice

Clear, confident and specific. We sound like senior people who build things, not like an agency pitching.

| Do | Don't |
|---|---|
| "Software that ships" | "Cutting-edge, best-in-class digital solutions" |
| "Tell us what you are working on. We will set up a first call." | "Let's create magic together!!" |
| Name the deliverable: "community apps", "AI-assisted video" | Vague nouns: "synergies", "end-to-end excellence" |
| Sentence case for headings and buttons | Title Case Everywhere, exclamation marks, emoji |

- Short sentences, verbs first, numbers only when they are real and sourced. Never invent statistics, client names or awards; leave a `[placeholder]` until the real figure exists.
- The house line is **Create. Build. Grow.** Create is AI Creative & Production, Build is Tech Solutions, Grow is Marketing Solutions. Use it in heroes and campaign moments, not in body copy.
- English first; the site should be ready for Arabic. Lay pages out with logical properties (`margin-inline`, `padding-inline-start`) so an RTL version mirrors cleanly.

## Colour

Dark is the first theme and the default for the website; Light is for long-form pages (insights, careers, legal) and documents. Always use the semantic tokens; primitives exist for illustrations and the logo.

- **Grounds.** `bg-canvas` for pages, `bg-surface` for cards and fields, `bg-raised` for hover fills and alternating sections. `bg-brand-deep` (deep Forest) for the hero and footer and `bg-brand` (Gecko Forest) for the CTA band. Both are the same in both themes.
- **Text.** `text-primary`, `text-secondary` and `text-muted` on canvas, surface and raised (all AA or better in both themes). On the Forest grounds use only `text-on-brand`, `text-on-brand-muted` and `text-on-brand-accent`.
- **Mint is the signal.** `action-primary-bg` (Mint on dark, Forest on light) is the one primary action per view. `text-accent` is for links, eyebrows and a single highlighted word. Never fill large areas with Mint.
- **Vertical colours.** `vertical-creative`, `vertical-tech` and `vertical-marketing` are for icon tiles, dots, rules and the logo arms. When the colour is text, use the `-text` token, which passes AA in both themes. Use a vertical colour only on that vertical's content, never as decoration.
- **Status.** `status-success`, `status-warning` and `status-danger` always come with a word, never colour alone.

## Typography

Three families, all hosted on Google Fonts:

- **League Spartan** (`--font-display`, 600 and 700): every heading, hero and card title. Tight tracking (−0.01 to −0.03em). Its geometric shapes echo the Gecko wordmark.
- **Inter** (`--font-sans`, 400 to 600): body, ledes, labels and buttons.
- **JetBrains Mono** (`--font-mono`, 400 and 500): eyebrows, step numbers, tags in technical contexts, code and data labels. This is the main high-tech signal, so use it for labels only, never for paragraphs.

Scale: `display-2xl` 76px for the home hero (48px mobile), `display-xl` 60px, `h1` 46px, `h2` 34px, `h3` 24px; body `body-lg` 19px for ledes, `body` 16px, `body-sm` 14px; `eyebrow` 12px mono uppercase with 0.14em tracking.

```html
<link href="https://fonts.googleapis.com/css2?family=League+Spartan:wght@600;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## Layout and spacing

- A 4px base: `space-1` 4px to `space-32` 128px. Section padding is `space-24` on desktop and `space-12` on mobile; card padding `space-6` to `space-8`.
- Content sits in `container-max` (1200px) with `space-6` side padding; body copy stops at `measure` (640px).
- A 12-column grid on desktop, 4 on mobile. The three capability cards always sit in one row of three on desktop.
- **Page skeleton:** NavBar → Hero → Capabilities (SectionHeader + three CapabilityCards) → proof (work, case studies) → How we work (ProcessSteps) → CTABand → Footer.

## Shape, depth and pattern

- Radii: `radius-md` 10px for buttons and inputs, `radius-lg` 16px for cards and icon tiles, `radius-xl` 28px for the CTA band and large media, `radius-pill` for tags.
- Dark theme gets depth from lighter surfaces and borders. Light theme uses `shadow-card` at rest and `shadow-lift` on hover. `shadow-glow` (a soft Mint halo) is reserved for the primary button hover and at most one featured element per view.
- **The dot grid**: a 24px grid of 1px Mint dots at low opacity on deep Forest. It is the brand's technical texture, used in the hero and in statement sections only.
- **The mark as texture**: the Gecko mark cropped large at low opacity, in heroes and the CTA band. Never more than one per view.
- No gradient washes, glassmorphism, neon glows or stock "tech" imagery (circuit boards, binary code, robot hands).

## Motion

Motion is precise and short: `duration-fast` 140ms for hover and focus, `duration-base` 240ms for cards lifting and menus, `duration-slow` 480ms for section reveals. Ease out on entry. The logo animation (the G spins in, the arms reach out, the wordmark rises) plays once on first load of the home page only. Under `prefers-reduced-motion`, everything becomes a simple fade or no motion.

## Iconography

One outline set: 24px grid, 1.6px stroke, round caps and joins, `currentColor`. The bundle's `Icon` ships the set the site uses. `sparkles` stands for AI Creative & Production, `code` for Tech Solutions, `trendingUp` for Marketing Solutions. For anything else, use Lucide at the same stroke. Icons sit in 48px `radius-lg` tiles filled with the vertical's `-subtle` token.

## Imagery

Real work first: product screens in device frames, frames from produced video, campaign creative. Crop screens tight on `radius-xl` panels over `bg-raised`. People photography is documentary and natural: real teams, real places in the region. No generic stock, no AI-generated people, no images of public figures. When a visual is missing, leave a labelled placeholder rather than filling the space.

## Logo

The logo files live in **Assets › Logos** and in the `Logo` component, drawn from the original vectors. Use the full logo for Gecko Solutions, the short logo for the verticals and the mark alone for icons and avatars. Keep clear space equal to the G's bowl on every side. Never redraw, stretch, recolour the type or put the on-dark version on a light ground.

## Using this system

Components live in `components/bundle.js` as `window.GeckoUI` and expect React 18 on the page with `tokens.css` and `components/bundle.css` loaded, plus the Google Fonts link above. Set `data-theme="dark"` (default) or `data-theme="light"` on `<html>`. Every interactive element shows a 2px `focus-ring` outline with a 2px offset; touch targets are at least 44px.

## Accessibility

AA contrast for every text pair in both themes (the token notes give the ratios). Control borders, focus rings and icons reach 3:1. Status is always a word plus colour. Headings follow page order (one `h1` per page, in the hero). All motion respects `prefers-reduced-motion`.
