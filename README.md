# MOON — MUN Morocco

A responsive static website starter for MOON, an independent community platform for Morocco's Model United Nations ecosystem.

## Run it locally
No Java, Node.js, or build tools are required.

1. Extract the ZIP.
2. Open `index.html` in a browser.

## Publish for free with GitHub Pages
1. Create or sign in to a GitHub account.
2. Create a **public** repository named `YOURUSERNAME.github.io` (replace `YOURUSERNAME` with your GitHub username).
3. Upload the contents of this folder to the repository root: `index.html`, `styles.css`, and `script.js`.
4. In the repository, open **Settings → Pages**.
5. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
6. Wait a few minutes. Your site should appear at `https://YOURUSERNAME.github.io`.

Official guide: https://docs.github.com/en/pages/quickstart

## Important current limitations
- This is a front-end starter. It does not yet have member accounts, a database, organizer submissions, private messaging, or an admin dashboard.
- Conference cards are sample placeholders. They are explicitly marked as unverified and should be replaced with verified listings before launch.
- The language selector is a placeholder; the site is currently in English.
- The contact link uses a placeholder email address. Replace it with an address you control.
- External fonts are loaded from Google Fonts; the page still works if they cannot load.

## Customize
- Colors and layout: `styles.css`
- Text, sections, links and cards: `index.html`
- Search filters, mobile menu and timer: `script.js`

## Pages
- `index.html` — home
- `calendar.html` + `calendar.js` — MUN calendar (edit the `EVENTS` list at the top of `calendar.js` to add conferences)
- `academy.html` — committee hub, with one page per committee: `committee-unsc.html`, `committee-mps.html` (Moroccan Parliament Simulation, in Arabic; English version: `committee-mps-en.html`), `committee-unga.html`, `committee-unhrc.html`, `committee-who.html`, `committee-unwomen.html`, `committee-au.html`, `committee-eu.html`, `committee-unesco.html`, `committee-unep.html`
- `toolkit.html` + `toolkit.js` + `toolkit-data.js` — MUN command console (setup, roll call, speakers list and delegate timer with yielding, motions, voting, session log) plus a motion guide and position paper planner
- `resources.html` — curated research links
- `opportunities.html` — opportunities and a submission link

Upload all files to the repository root, keeping them in the same folder.

## Themes
`theme.js` adds the theme picker (dark, light and seasonal themes). The choice is saved in the visitor's browser. `styles.css` already contains every theme, so just upload all files together.

## Accounts (demo mode)
`login.html`, `profile.html`, `auth.js`, `login.js` and `profile.js` add sign-up, log-in and member profiles (username, photo, bio, MUN experience). Accounts are stored in each visitor's own browser, with passwords hashed, so they are not shared between devices or visitors. To make shared accounts, connect a hosted backend (for example Supabase or Firebase) by replacing the `Store` functions in `auth.js`.

## Connecting Supabase (shared accounts)
1. Run `supabase-setup.sql`, then `supabase-delete-account.sql`, in Supabase > SQL Editor.
2. Open `supabase-config.js` and paste your Project URL (Project Settings > Data API) between the quotes after `url:`. The publishable key is already filled in. Never put a secret or service_role key in this file.
3. Upload the files to GitHub. While `url` is empty, the site stays in local demo mode.

## Articles
`articles.html` (list), `article.html` (reader) and `write.html` (editor, admin only) with `md.js`, `articles.js`, `article.js` and `write.js`. In Supabase, run `supabase-articles.sql`, create your account on the site, then run `supabase-make-me-admin.sql` with your email to become the admin.

## Conference calendar from the database
Run `supabase-conferences.sql` in Supabase. Members submit conferences at `submit-conference.html`; the admin approves them at `review-conferences.html`. `calendar.js` and `home-events.js` read approved conferences from Supabase.

## Easter egg
`egg.js`: press and hold the logo, type "moon", or enter the Konami code. Edit FOUNDER_NAME and FOUNDER_LINE at the top of the file.
