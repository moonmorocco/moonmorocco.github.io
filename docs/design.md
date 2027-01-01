# MOON design rules

The short version of what this site looks like and why. Written after the overnight
audit in `docs/de-vibe-audit.md`, so that the next change starts from these decisions
instead of from a model's defaults.

Read this before adding a section, a card, or a colour.

## Subject

A night sky over Moroccan Model UN. Conferences, their dates, their fees, and whether you
can actually register. The audience is a delegate on a phone, in a committee room or on a
bus, deciding whether they can afford to go.

## Colour

One accent. It is `--accent`, and it is the only saturated colour on the page.

- `--accent` for buttons, links, the active state, and the current day in the calendar.
- Nothing else. No gradient fills, no coloured shadows, no glow, no second accent.
- Surfaces step up from `--bg` to `--panel` to `--panel2`. Tone separates a card from the
  page, not a border and not a shadow.
- The palette is generated from seven numbers per theme (`--hs`, `--ss`, `--lm`, `--lb`,
  `--ha`, `--sa`, `--la`). Every rule below reads from the tokens, so all 17 themes
  follow. Never hard-code a colour in a component.

## Type

Two families: Manrope for headings, DM Sans for text. Weight and size do the work.

- Body 16px. Small print 13px. Never below 12px, and nothing at 12px that a reader has to
  read rather than glance at.
- Headings: `h1` clamp(38px, 5.5vw, 62px), `h2` clamp(28px, 3.4vw, 40px), `h3` 20px.
- No gradient text. A heading is one colour.
- Muted text has to clear 4.5:1 against the surface behind it. `--muted` is for
  paragraphs, not for 10px labels.
- Uppercase is for a real label on a real thing (a status, a tag), not for a lead-in above
  every section. At most one lead-in per screen, sentence case, 13px.

## Space and shape

- Two radii: `--r-control` 4px for buttons, inputs, tags; `--r-surface` 10px for cards and
  panels. Nothing else.
- Section rhythm: 96px above and below on desktop, 56px on a phone.
- Grid gaps 16px. Cards are separated by tone, not by a coloured top edge or a stripe.

## Layout

- Left aligned, except a single short call to action.
- No row of three identical cards. If there are three things, one of them is the main one:
  it gets the space and the other two become a list.
- Every hero shows something real: a date, a price, a registration state, a screenshot of
  the thing itself. Never an abstract shape standing in for a product.
- Icons only where they label a control. No glyph in a rounded square above a heading.

## Copy

- A sentence only MOON could write. Name the city, the date, the fee, the organiser.
- No "unlock", "elevate", "seamless", "empower", "await".
- No "not just X, it's Y".
- If a number is on the page, it came from `conferences-2026-27.json` and it carries its
  source.
- A short aside is an NB: `<p class="nb"><b>NB</b> ...</p>`, one line where possible, at
  most one per section, and only when the remark would otherwise interrupt a paragraph.
  It is a rule and a small label, never a box, an icon or a coloured panel.

## Motion

Transitions are 150ms, colour and border only. No lift on hover for cards, no glow, no
pulse. Respect `prefers-reduced-motion`.

## What is banned outright

Gradient text, glass panels, coloured glows, orbs and blobs, three equal icon cards,
slogan tickers, decorative numbering on things that are not a sequence, placeholder
numbers, and any claim with no source.

## How to look at a page

Two widths, always: 1280 and 390. The 390 has to be a real 390px layout. Headless
Chrome will not open a window narrower than about 500px, so `--window-size=390` gives a
500px layout cropped at 390 and hides every problem on the right edge. Drive it through
the DevTools protocol instead and set the device metrics to 390, or use a browser's own
responsive mode.
