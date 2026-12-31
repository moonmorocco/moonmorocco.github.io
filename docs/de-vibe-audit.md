# Why MOON reads as AI-made, and what is being taken out

Overnight audit, 30 to 31 December 2026. Written for Malak.

You said MOON looks vibe-coded and moved the launch. This is the research behind that
feeling, the audit of the site against it, and the rules the fixes follow. The fixes are
in the commits that follow this document, one change per commit, straight on `main`.

---

## 1. Method

Four passes:

1. **Read the published catalogues.** Eight sources, listed in section 7. Not one blog
   post, because most of them copy each other. Two of them measure.
2. **Separated measured tells from folk tells.** Section 2. This is the part that stops
   the job turning into "delete every gradient", which would have made the site worse.
3. **Audited the code.** All 134 tracked files, every page, looking for the specific
   construct each tell names, not for a vibe.
4. **Looked at the pages.** Rendered every page I touched at 1280px and 390px and read
   the screenshots, rather than trusting that the CSS did what I meant.

   A note on the 390px, because it changed how the second pass was judged. Headless
   Chrome refuses a window narrower than about 500px, so a `--window-size=390` shot is a
   500px layout cropped to 390: everything looks fine and the right edge is simply
   missing. The phone pass is now taken through the DevTools protocol with the device
   metrics overridden (`Emulation.setDeviceMetricsOverride`, width 390), which is a real
   390px layout. The first pass was re-checked that way. Everything in section 6 that
   says "on a phone" was decided on a true 390px render.

---

## 2. The distinction that decides the whole job

There are two kinds of "AI tell", and they need opposite treatment.

**Measured discriminators.** Design Lounge ran a review over 104 sites, 44 built with AI
builders and 60 designed by hand, and published how often each rule fires on each kind
(30 November 2026). Only eight patterns are far more common on the AI-built ones. Those
are worth acting on, because they are what actually gives the game away.

**Folk tells.** Most of the list everyone repeats is not evidence. On the same measurement
several of them are *more* common on hand-made sites:

| Pattern | AI-built | Hand-made |
| --- | --- | --- |
| A gradient behind every section | 23% | 62% |
| Gradient lettering | 7% | 27% |
| Frosted glass on every panel | 16% | 45% |
| A coloured glow | 9% | 22% |
| Six different corner radii | 16% | 58% |
| An em dash at all | 11% | 55% |
| The indigo-to-violet palette | 14% | 17% |

So "MOON is purple" is not the problem, and neither are the em dashes. What reads as
generated is the cluster of things nobody decided: a gradient because gradients look
finished, an orb because a product screenshot did not exist, a kicker above every block
because that is what the generator does by reflex, three equal cards because that is the
shape a feature section comes in.

That is the same conclusion the other sources reach from different directions. Anthropic
calls it *distributional convergence*: asked for a page with no direction, a model returns
the centre of what it has seen most. Undefault's catalogue says the fix is never a list of
bans, because the default moves: "taste is not a list of banned things, it is decisions
tied to one specific product."

**The rule I worked to:** remove what nobody chose, and where a strong look stays, make it
look chosen and consistent.

---

## 3. What MOON actually has

Weighted with the aislopwebsites scoring (strong 12, medium 7, weak 3) where it applies.

| # | Tell | Where in MOON | Evidence | Weight |
| --- | --- | --- | --- | --- |
| 1 | Gradient text in headings | `.hero h1 span`, `h2 span`, plus four more rules | 12 `background-clip:text` declarations. The third line of the home H1 and the second line of nearly every section heading are gradient-filled. Reaches 22 pages. | strong |
| 2 | A glowing orb as the hero image | `.planet`, `.orbit`, `.star` on the home page and all 11 committee pages, both languages | A 220px radial-gradient ball with a 100px coloured glow, orbiting rings and 18 stars. It shows nothing MOON actually is. | strong |
| 3 | Coloured glows | `.button-primary` (`0 9px 30px` accent shadow), `.planet` (`0 0 100px`), `.brand-mark` (drop-shadow), `.orbit-dot`, `.cal-day.today` | Five different accent glows. On a dark page they are the loudest thing after the headline. | medium |
| 4 | Tracked all-caps labels over everything | `.eyebrow` | 203 instances across 50 pages, 9px, weight 700, 2.4px tracking. Six on the home page alone: FIND YOUR NEXT ROOM, YOUR NEXT STEP STARTS HERE, TOOLS FOR THE COMMITTEE ROOM, RESEARCH WITH CONFIDENCE, MAKE YOUR NEXT MOVE, A COMMUNITY NOT JUST A DIRECTORY. | medium |
| 5 | Icon tiles over three identical cards | `.tool-grid`, `.opportunity-grid`, `.conference-grid` | Three equal columns each. The toolkit row is the textbook version: glyph in a tinted rounded square, four-word heading, one sentence, three times. | strong |
| 6 | A slogan ticker | `.ticker`, 22 pages | Three generic lines repeated, with the first line duplicated so the loop joins: THE MOROCCAN MUN COMMUNITY / LEARN WITH PURPOSE / LEAD WITH IMPACT. | medium |
| 7 | Glyphs used as icons | `☰ ⌕ ◷ ☷ ✎ ↗ ↵ ×` | Unicode characters standing in for an icon set. Cheap-looking next to the real SVG in the side nav. | medium |
| 8 | Type too small to be read | `.card-year` 8px, `.eyebrow`/`.status`/`.demo-note` 9px, `.card-desc` 10px, `.hero-lede` 14px | In `styles.css`: 19 rules at 8px, 15 at 9px, 37 at 10px, 41 at 11px, 37 at 12px. | strong |
| 9 | Text too faint to read | `.demo-note`, `.footer-bottom`, `.card-year`, `--violet` and `--purple` used as text | Measured against the default background: 3.95:1, 4.12:1, 4.18:1, 3.81:1 and 2.88:1. WCAG AA wants 4.5:1 under 24px. | strong |
| 10 | Eighteen corner radii | `styles.css` | 8px used 21 times, 9px 10, 7px 10, 12px 10, 10px 10, 4px 7, 6px 6, 11px 5, 5px 4, 3px 3, 20px 3, 14px 2, 2px 2, plus 1, 16, 18, 30, 99. | medium |
| 11 | An empty page until JavaScript runs | Home conference grid, calendar, library, people | The home page ships three empty `.is-skeleton` articles and fills them from `conferences.js`. 70% of AI-built sites do this, 2% of hand-made ones. | strong |
| 12 | Decorative numbering | `.resource-index` 01 to 04 | Not a sequence, just numbers in front of rows. The four learning paths are a real sequence, so they stay. | weak |
| 13 | Template copy | "A COMMUNITY, NOT JUST A DIRECTORY", "Opportunities await.", "LEARN WITH PURPOSE", "LEAD WITH IMPACT" | The "not just X, it's Y" construction, a slogan verb, and two imperatives that could sit on any site. | medium |
| 14 | Leftovers | `.github/FUNDING.ymll`, `.eyebrow` | GitHub's own commented-out funding template, misspelled, never filled in. `.eyebrow` declares `display:block` and then `display:flex`. | weak |

### What MOON does not have

Worth saying, because it is most of the list:

- No builder badge, no generator attribute, no framework signature in any of the 134 files.
- No Lucide or component-kit defaults, because there is no framework to inherit them from.
- No testimonial row, no five-star rating, no logo wall, no invented team, no placeholder text.
- A real favicon, real per-page Open Graph tags, working canonical and `hreflang` pairs.
- A theme system with 17 palettes that actually works, including two joke themes.
- A conference dataset where every fact carries who confirmed it and a link to the source.
  That last one is the most specific thing on the site and nothing else in Moroccan MUN
  publishing has it.

The site is not empty slop. It reads generated on the surface, which is exactly what you
noticed, and it is unusually solid underneath.

---

## 4. The rules the fixes follow

1. **Keep the night.** The moon is the brand. Dark stays, the crescent stays, the Arabic
   word stays, the star field stays where it is quiet.
2. **One accent, flat.** Purple and violet collapse into one accent colour used for
   controls and links. No gradient fills, no coloured shadows, no glow. The accent carries
   meaning (this is clickable, this is active) instead of decoration.
3. **Type carries the hierarchy.** Nothing below 11px, body copy at 16px, headings by size
   and weight rather than by gradient. Every faint grey raised until it clears 4.5:1.
4. **Two radii.** 4px for controls, 10px for surfaces. Written down as tokens.
5. **Kickers become lead-ins.** Sentence case, one per screen at most, and deleted where
   the heading already says it.
6. **Every hero shows something real.** The home hero becomes the next three conferences
   with their real dates, fees and registration state, pulled from the same JSON the
   calendar uses. Committee heroes become a plain plate instead of a ball.
7. **Icons label controls only.** The decorative glyphs go. The hamburger stays because it
   is a button, and it gets a real icon.
8. **Copy only MOON could write.** Three lines rewritten, the rest left alone.

---

## 5. What I deliberately did not touch

- **The 17 themes.** Including UwU and Camembert. A site that hides a cheese theme behind
  an easter egg is the opposite of generated. Every fix had to survive all 17, and I
  checked the light ones.
- **The conference data model.** Verification states, sources, "who confirmed what". That
  is the site's actual product and its best defence against looking generic.
- **Em dashes.** Measured as a hand-made trait, 55% against 11%. Removing them would be
  cargo cult.
- **The purple hue itself.** No measurable signal (17% against 14%). The gradient was the
  problem, not the colour.
- **Your copy.** Headings and ledes that promised instead of naming were rewritten (see section 7).
  Body copy, the committee pages and the articles are untouched.

---

## 6. Left for you to decide

1. **A human on the page.** The site has no named person, no address, no way to reach
   anyone but a mailto. Every source lists that as a trust tell, and it is the one thing
   I cannot fix without inventing something, which I will not do. If you want your name,
   or a "who runs this" line, or a real contact, that is your call and it would do more
   for trust than any of the visual work.
2. **The palette.** I kept violet and made it flat. If you want a bigger swing, the whole
   palette is one variable now (see `docs/design.md`), and the theme system means it is a
   single edit that reaches 17 themes.
3. **The ticker.** Deleted, because three slogans on a loop is a template habit. If you
   want it back it should carry real numbers ("16 conferences, 12 cities, checked 29
   December") and it is a ten-minute job.
4. **Static rendering.** The calendar, library and people pages are built in the browser.
   That is a real problem for search and for anyone on a bad connection, and the fix is a
   build step, not a CSS edit. The home page grid is fixed in this run; the rest is a
   design decision about whether the site gets a build.

---

## 7. Second pass, overnight 30 to 31 December

The first pass removed the machinery. This pass judged what was left: copy that promised
instead of naming, and treatments that repeated a template shape.

**What changed**

- **Headings say what is on the page.** "Make your next move. Opportunities await."
  became "Open calls, each one checked." "Read, learn and debate." became "Guides, and
  the papers delegates wrote." "From first speech to front of the room." became "Guides
  for delegates and chairs." "Good diplomacy begins with good research." became "The
  sources delegates actually cite." "Join the community." became "Your MUN profile."
  Each lede was rewritten to match. The French edition got the same treatment through
  `fr_content.py` and a rebuild, not by hand.
- **Page titles balance their lines** (`text-wrap:balance` on `.page-title`), so a
  headline stops ending on one orphaned word.
- **Card headers are titles, not kickers.** In the chair, insights, season and review
  pages the small tracked uppercase eyebrow over each card was replaced with 15px
  white type and no tracking.
- **The calendar lost a typed glyph.** U+2316 was standing in for an icon in the date
  list. The list items now share a baseline: dot, title and the "In 29 days" count sit
  on one line.
- **The French edition matches.** Its radii come from the same three tokens, two 9.5px
  badges were raised to 12px, and the French eyebrow override no longer undoes the new
  card-header rule.
- **Leftovers.** Seven compiled Python files came out of the repository and `.gitignore`
  keeps them out.

**Measured, not changed**

- Contrast on `.fact small`, `--muted` and `--lav` all clear 4.5:1 against the default
  background (7.5, 7.53 and 10.84). Nothing to fix.
- The nine stances pages all use "Where the ... divides" or "Where the ... stands." That
  repetition is deliberate: they are one family answering one question. If it reads too
  uniform, the fix is to vary them one by one, and that is a copy decision rather than a
  visual one.
- Every change above was rendered at 1280 and at a real 390 and looked at. Nothing was
  committed from the CSS alone.

### Late pass

A second sweep ran later the same night, driven by measurements rather than by eye: an
automated pass loaded every page at a true 390 and at 1280, and reported the document
width against the viewport, the number of `h1`s, and every visible text node set below
12px.

- **Nothing on the page is below 12px now.** The demo notes, the footer line, the side
  menu footer, the hero proof line, the mobile weekday row, the roster line, the toolkit's
  add button and the page-views chart were all between 7 and 11.5px. The chart could not
  simply grow: thirty day labels do not fit side by side at a readable size, so it shows
  every fifth one, at 12px, on both widths.
- **The language switch reaches the two pages it was missing.** `calendar.html` and
  `country.html` both have a French edition, and neither offered a way to it:
  `calendar.html` loaded neither the switch script nor its stylesheet, and
  `fr/positions-pays.html` was the one French page absent from the pairs table, so the
  French side dead-ended too. `article.html` gained the `hreflang` pair its French twin
  already declared.
- **Page titles use one separator.** The ten country-position pages and the 404 used a
  hyphen where every other page uses an em dash.
- **The member directory's tab stops advertising how empty it is.** It read "1 member —
  MOON MUN Morocco", which is true, unwelcoming and changes with the data. The count stays
  on the page.
- **Every internal reference resolves.** A crawl of all 58 pages found no `href` or `src`
  pointing at a file that is not there.
- **The home page stopped promising more than the data.** Its share description and hero
  foot said every date and fee was "checked with the organisers". Four dates are
  organiser-confirmed, six come from a listing, and three rows publish a fee. Both lines
  now count from `conferences-2026-27.json` and are written by `build_hero.py`, so the
  numbers cannot drift from the data; the hero lede and the section note say where each
  line came from. The opportunities page lost "each one checked" for the same reason: it
  lists programs MOON does not run. The calendar page already did this and was the model.
- **The country-position notes stopped claiming full coverage.** Each committee page said
  "where 26 delegations stand on each topic". The stances are a sample: UNESCO has 15
  entries across 4 topics from 14 delegations, the AU 17, the EU 25. The counts were right;
  the words "on each topic" were not. They now read "topic by topic", in English, French
  ("sujet par sujet") and the Arabic note on the MPS page.
- **The apostrophes are typographic everywhere.** The first sweep fixed visible prose; the
  meta descriptions, the 404 body, the French card notes and the French hero's
  screen-reader label still carried the typewriter one. A share card is text someone reads,
  so it counts.
- **Cards in a row end on the same line.** A card's footer line ("From a listing, not the
  organiser", "Open the calendar") floated up or down depending on whether that card had a
  two-line venue or a closed registration, so a row of three looked hand-assembled. The
  grid already stretches every card to the tallest; the footer is now pinned to the bottom
  of its card instead of to the end of its text. Same fix on the profile cards.
- **Icons are drawn, not typed.** The calendar's month arrows were `←` and `→` characters,
  and the profile card's link ended in a typed arrow, while every other arrow on the site
  is a stroke SVG. Both are drawn now, in the same 16-unit stroke as the card arrows.
- **The academy and the country picker say "topic by topic" too.** The committee pages
  were fixed first and the two pages that repeat the same sentence were missed: the
  academy's topic cards and the country picker's intro both claimed coverage on each
  topic. Both now use the same wording, so a reader meets one claim, not three versions
  of it.
- **The data files carry the typographic apostrophe.** The prose pass fixed the pages;
  `conferences-2026-27.json`, `academy-topics-2026-27.json` and the install manifest still
  held the typewriter one, so any rebuild would have put it back on the page. The library
  articles and the essays had the same problem for a different reason: their text lives in
  `papers.js` and `guides.js`, not in HTML, so a page-by-page search never reached them.
  Both fixed at the source.
- **The no-script fallback stopped taking a band of the page.** Every JavaScript page
  ended with its fallback message in a section of its own, and a section carries 105px of
  padding above and below whether or not it has content. With scripting on, that was an
  empty band before the footer, which is what made the shorter pages (write, submit,
  review, insights) look half-built. The message now sits inside the page it belongs to,
  where a reader without scripting still meets it.
- **The log-in page centres its card.** It sat hard against the left edge of a 1160px
  column, with two thirds of the screen empty beside it. A 480px card centred under a
  centred heading is what this page type looks like when someone finished it.
- **The French pages break lines the way French does.** A colon, a question mark and an
  exclamation mark take a no-break space before them, and guillemets take one inside. The
  pages used a plain space, so a line could start with ":" on its own. Fixed in the
  generators and in the generated pages, 274 places. The French committee heading also
  read "CSNU sujets et ordres du jour.", which is not French word order; it is
  "CSNU : sujets et ordres du jour." now.
- **A separator cannot end a line.** The dot between two facts ("Fee not published ·
  Closed") could land at the end of a line on a phone, leaving the second fact orphaned
  and the dot dangling. The dot now binds to the fact after it, in every list the site
  renders.
- **The country page's list of delegations has its label back.** "Every delegation this
  page covers" was set as the first item of a wrapping flex row, so it sat on the same
  baseline as the first twelve country chips and read as one of them. It takes its own
  line now, above the list it names.
