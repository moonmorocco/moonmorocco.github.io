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
- Conference facts live in `conferences-2026-27.json`, in Supabase, and in the organiser submissions reviewed through `submit-conference.html`. Every row carries who confirmed it; nothing is presented as confirmed without a source.
- The calendar, the library and the member directory are built in the browser. The home page's three cards are also written into `index.html` by `build_hero.py`, so they show before any script runs; the other pages still need JavaScript.
- External fonts are loaded from Google Fonts; the page still works if they cannot load.

## Design and decisions
`docs/design.md` is the short version of what this site looks like and why: one accent, two radii, the type scale, and the list of things that are banned because they make a page look machine-made. Read it before adding a section.

`docs/de-vibe-audit.md` is the audit that produced those rules, with the sources behind each finding and the list of what was deliberately left alone.

`build_hero.py` regenerates the home page's hero board and its three conference cards from `conferences-2026-27.json`. Run it after updating the data.

## Customize
- Colors and layout: `styles.css`
- Text, sections, links and cards: `index.html`
- Search filters, mobile menu and timer: `script.js`

## Pages
- `index.html` — home
- `calendar.html` + `calendar.js` — MUN calendar (edit the `EVENTS` list at the top of `calendar.js` to add conferences)
- `people.html` + `people.js` — member directory: search and filter delegates, chairs and dais members
- `conference.html` + `conference.js` — one profile per conference, with its dates, committees and everyone who listed it
- `season.html` + `season.js` — the conferences a visitor marked, in date order: what they cost together, where two of them land on the same days, and how long each registration has left
- `academy.html` — committee hub, with one page per committee: `committee-unsc.html`, `committee-mps.html` (Moroccan Parliament Simulation, in Arabic; English version: `committee-mps-en.html`), `committee-unga.html`, `committee-unhrc.html`, `committee-who.html`, `committee-unwomen.html`, `committee-au.html`, `committee-eu.html`, `committee-unesco.html`, `committee-unep.html`
- `toolkit.html` + `toolkit.js` + `toolkit-data.js` — MUN command console (setup, roll call, speakers list and delegate timer with yielding, motions, voting, session log) plus a motion guide and position paper planner
- `resources.html` — curated research links
- `opportunities.html` — opportunities and a submission link

Upload all files to the repository root, keeping them in the same folder.

## Navigation
The menu is not in the page files. `nav.js` writes the side menu on every page: a fixed column on the left on desktop, a drawer opened by the header button on phones. Each page only keeps its own header (brand, theme, account) and loads `<script src="nav.js"></script>`. To add a page or rename a link, edit the `GROUPS` list in `nav.js` once; the active link is worked out from the file name, so committee pages highlight Academy, `article.html` highlights Library, and so on. `styles.css` holds the menu styles under "Side navigation".

## People and conference profiles
Both pages read the account tables, so nothing extra needs to be set up:

- `profiles` — one row per member: `id`, `username`, `bio`, `level`, `avatar_url`, `created_at`.
- `experiences` — one row per member per conference: `user_id`, `conference`, `role`, `committee`, `year`, `award`.
- `conferences` — the calendar record: `id`, `name`, `start_date`, `end_date`, `city`, `venue`, `website`, `description`, `status`, `submitted_by`.

`people.html` searches `profiles` with its `experiences` joined, then filters in the browser by text, role, conference, committee and year. Roles are grouped from the free-text role field (Delegate, Chair / Co-chair, Secretariat, Press, Organizer, Crisis, Observer), so a new role label still lands in the nearest group.

`conference.html` joins `conferences` to `experiences` **by conference name**, because the name a member types on their profile is free text: names are compared ignoring case, spaces and punctuation. A conference on the calendar with nobody listed still gets a profile, and so does a name that only appears in members' experiences. If you ever want a hard link, add a `conference_id` column to `experiences` and match on that instead.

## Themes
`theme.js` adds the theme picker (dark, light and seasonal themes). The choice is saved in the visitor's browser. `styles.css` already contains every theme, so just upload all files together.

## Accounts (demo mode)
`login.html`, `profile.html`, `auth.js`, `login.js` and `profile.js` add sign-up, log-in and member profiles (username, photo, bio, MUN experience). Accounts are stored in each visitor's own browser, with passwords hashed, so they are not shared between devices or visitors. To make shared accounts, connect a hosted backend (for example Supabase or Firebase) by replacing the `Store` functions in `auth.js`.

## Connecting Supabase (shared accounts)
1. Run `supabase-setup.sql`, then `supabase-delete-account.sql`, in Supabase > SQL Editor.
2. Open `supabase-config.js` and paste your Project URL (Project Settings > Data API) between the quotes after `url:`. The publishable key is already filled in. Never put a secret or service_role key in this file.
3. Upload the files to GitHub. While `url` is empty, the site stays in local demo mode.

## The Library
`articles.html` (list), `article.html` (reader) and `write.html` (editor, admin only) with `md.js`, `articles.js`, `article.js` and `write.js`. The page is called Library in the menu and in French Bibliothèque; the file names stay as they are, so every existing link and the sitemap still work. In Supabase, run `supabase-articles.sql`, create your account on the site, then run `supabase-make-me-admin.sql` with your email to become the admin.

The Library holds two kinds of entry, in one list, with one search and one set of tag filters:

- the site's own guides, in `guides.js` (English) and `fr/fr-guides.js` (French);
- the delegates' position papers, in `papers.js`. A paper carries the committee facts on the entry itself (`committee`, `country`, `topic`, `delegate`), so the reader page shows them above the text and the committee pages can link straight to the paper. The text is the delegate's own, reproduced as written; the papers are in English, and the French Library shows them with an EN mark rather than translating them.

A paper's topic also belongs in the Academy: add it to the committee page (`committee-*.html`) and to `academy-topics-2026-27.json`, with the French twin in `fr_papers_data.py`. `papers.js` ends with the slot for the next paper.

## Conference calendar from the database
Run `supabase-conferences.sql` in Supabase. Members submit conferences at `submit-conference.html`; the admin approves them at `review-conferences.html`. `calendar.js` and `home-events.js` read approved conferences from Supabase.

## Registration deadlines
Every conference knows its registration state, so the site counts the days for you: "Registration closes in 3 days", "Registration opens tomorrow", "Registration closed 14 days ago". The line comes from `registration.opens` and `registration.closes` in `conferences-2026-27.json`, or from the dates an organiser publishes, and it appears on the conference cards, on the profile above the fold, in the calendar's upcoming list, and on the home page when a deadline is within a week or has passed. Where no date is published there is no countdown: "open" with no closing date is not a number of days, and inventing one would be worse than saying nothing.

## The season
`season.html` puts the conferences one visitor is considering side by side. A visitor marks them with "Add to season" on a conference card or profile; the list lives in that browser (`localStorage`, key `moonSeason.v1`), not in an account, so it works without signing up and does not follow anyone to another device. The page adds up the fees the organisers actually published, names every conference it could not count and why, and groups the marked conferences into runs of overlapping dates so a clash reads once instead of once per pair. A fee nobody published is never counted as zero.

## Organiser claims
An organiser can take over the facts on their own conference page instead of emailing a correction:

1. Run `supabase-conference-claims.sql` in Supabase, after `supabase-articles.sql`. This creates `conference_claims` (the request, private) and `conference_facts` (what an approved organiser publishes, public).
2. A logged-in member opens a conference profile and chooses "Claim this page", giving their role and something MOON can check them against.
3. The site admin approves or rejects it at `review-conferences.html`, in the claims list, after comparing the contact with the organiser's own page. One conference can have one approved claim at a time.
4. The approved organiser then edits the dates, city, venue, fee and registration state on that page. Those facts win over the static list and the `conferences` table, and the page says they came from the organiser and when.

The check is a human one, and that is the honest limit of a static site: nothing in the browser can prove control of an organiser's inbox or Instagram account. What the site does provide is a named account behind every claim, a person looking at the evidence before it unlocks, one approved claim per conference, and a dated, public record of every fact the claimant then publishes.

Until the SQL has been run, the profile page says so in one line and points at `hello@moonmunmorocco.org`, rather than offering a form that cannot save.

## Easter egg
`egg.js`: press and hold the logo, type "moon", or enter the Konami code. Edit FOUNDER_NAME and FOUNDER_LINE at the top of the file.
