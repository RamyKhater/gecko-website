Paste this into Claude Code after unzipping this folder into an empty project directory and opening Claude Code there:

---

Build the Gecko Solutions website from this folder. Start by reading CLAUDE.md, then BRIEF.md, then design-system/README.md and the component READMEs in design-system/components/. The approved page designs are in design/pages/ (read them as specs, as CLAUDE.md explains), and the logos are in assets/logos/.

Work in this order and check in with me after step 2:
1. Propose the project structure and confirm the stack in BRIEF.md section 2 (Next.js App Router + TypeScript, tokens generated from design-system/tokens.json).
2. Set up the project, the token build, the fonts and the design-system components, with a /styleguide page that shows every component in its states.
3. Build the eight pages from the designs, then the case-study and article templates and the 404 page.
4. Add the home-page logo intro animation, the mobile menu, the form validation and success states, and the metadata, sitemap and favicon.
5. Build the admin panel from design/admin/ as BRIEF.md section 9 describes: database, sign-in and roles, leads inbox fed by the contact form, content and settings editing wired to the public pages.
6. Run a responsive and accessibility pass, write CONTENT-TODO.md listing every placeholder, and write a README with run, build and deploy steps.

Keep every bracketed placeholder visible; never invent clients, results or contact details. Ask me before choosing hosting, the database, the sign-in method or an email/CRM provider for the forms.
