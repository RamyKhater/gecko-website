# Button

The site's actions. **Primary** at most once per view, for the thing the page is for; **secondary** for the alternative; **ghost** for inline, low-weight links such as "Case study".

- Sizes `sm` 40px (navigation), `md` 44px (default), `lg` 52px (heroes and CTA bands). All meet the 44px target except `sm`, which is used only in the nav bar beside 44px of padding.
- Labels are verbs, sentence case, two or three words: "Start a project", "Book a call". No exclamation marks.
- `icon="arrowRight"` on a primary that moves the visitor forward; `arrowUpRight` for links that leave the page.
- On `bg-brand` or `bg-brand-deep` set `onBrand`: the primary stays Mint with an ink label in both themes, and the secondary outlines in `text-on-brand-muted`.
- Pass `href` to render a link styled as a button.
