---
name: aruizdlt.com
description: Antonio Ruiz de la Torre, DevOps Engineer, posted as a Spanish station departures board.
colors:
  ground: "#d8dbd5"
  ground-ink: "#16181b"
  ground-muted: "#474c47"
  board: "#16181b"
  flap: "#25282c"
  flap-split: "#0b0c0d"
  board-ink: "#f3f3ee"
  board-muted: "#a8ada6"
  board-rule: "#000000"
  signal: "#f2c12e"
  signal-ink: "#16181b"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2.75rem, 7.2vw, 6rem)"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.01em"
  flap-code:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.5rem, 2.3vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1
    fontFeature: "tnum"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(2rem, 3.2vw, 2.5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  lede:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.5rem)"
    fontWeight: 600
    lineHeight: 1.2
  board-row:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.25rem, 2vw, 1.875rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.01em"
  board-detail:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.125rem, 1.6vw, 1.5rem)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.01em"
  group:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.5rem, 2.4vw, 2rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.03em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "clamp(1.75rem, 2.4vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.05em"
  label:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "0.06em"
  label-small:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    letterSpacing: "0.05em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
spacing:
  u: "0.5rem"
  2u: "1rem"
  3u: "1.5rem"
  4u: "2rem"
  5u: "2.5rem"
  12u: "6rem"
  gutter: "clamp(1rem, 4.5vw, 4rem)"
  measure: "64ch"
components:
  ticket:
    backgroundColor: "transparent"
    textColor: "{colors.board-ink}"
    typography: "Barlow Condensed 700 1.5rem, 0.04em, uppercase"
    padding: "0.5rem 1.5rem"
    height: "3.5rem"
  ticket-hover:
    backgroundColor: "{colors.board-ink}"
    textColor: "{colors.board}"
  ticket-primary:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    padding: "0.5rem 1.5rem"
    height: "3.5rem"
  ticket-primary-hover:
    backgroundColor: "{colors.board-ink}"
    textColor: "{colors.signal-ink}"
  flap-cell:
    backgroundColor: "{colors.flap}"
    textColor: "{colors.board-ink}"
    typography: "{typography.flap-code}"
    padding: "0.25rem 0.06em"
    width: "0.72em"
  when-flap:
    backgroundColor: "{colors.flap}"
    textColor: "{colors.board-ink}"
    padding: "0.375rem 0.5rem"
  status-tag:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-ink}"
    padding: "0.25rem 0.75rem"
  board:
    backgroundColor: "{colors.board}"
    textColor: "{colors.board-ink}"
    padding: "1.5rem 2rem 2rem"
  lang-option:
    backgroundColor: "transparent"
    textColor: "{colors.ground-ink}"
    padding: "0 0.75rem"
    height: "2.75rem"
    width: "3rem"
  lang-option-current:
    backgroundColor: "{colors.ground-ink}"
    textColor: "{colors.board-ink}"
  lang-option-hover:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.ground-ink}"
---

# Design System: aruizdlt.com

## Overview

**Creative North Star: "The Departures Board"**

The site is a Spanish station departures board standing on a daylit concourse. Every freelance service is a departure posted on a flat graphite board, its code in split-flap cells; every action is a ticket you take from the board's foot. Outside the board, the concourse wall carries the station sign, a short printed notice, and the service history, freelance and employment, as timetables printed in the board's grammar. The visitor reads the sign, scans the board, takes a ticket.

The material is flat and literal: grey ground, graphite board, darker flap cells cut through the middle by a black split line, flap-white condensed lettering, and one platform-edge yellow that marks only what acts or changes. Depth comes from cells set into the board, never from light. Motion belongs to the board alone: service codes settle like real flaps, and a language switch flips the destination board in row by row.

The world rejects the dev-portfolio default of hero-plus-stats, the terminal costume, and the purple-gradient card template it replaced.

**Key Characteristics:**
- Two surfaces only: the grey concourse ground and the graphite board.
- Condensed uppercase station lettering for everything posted; a plain humanist sans only for prose.
- One signal yellow, rationed to the status tag, the two primary tickets (CV and Project), platform edges and focus on dark.
- Square everything: no radius, no shadow, no glow.
- Spacing counted in flap units (0.5rem).
- Tabular figures wherever a number, code or date appears.

## Colors

A cool, almost colourless station palette (greys with a faint green-grey cast) broken by one saturated platform yellow.

### Primary
- **Platform Yellow** (#f2c12e): the signal. The status tag fill, the primary ticket fill, the sign's platform-edge band and the contact close's top edge, text selection, the skip link, the language option hover fill, focus rings on the board.

### Neutral
- **Concourse Grey** (#d8dbd5): the page ground.
- **Station Ink** (#16181b): text and rules on the concourse, the current language option fill, focus rings on the ground. Same value as the board, so ink and board read as one material.
- **Wall Notice Grey** (#474c47): prose paragraphs and secondary timetable columns on the concourse (6.3:1 on ground).
- **Board Graphite** (#16181b): the board and the contact close.
- **Flap Graphite** (#25282c): flap cells set into the board, and the period flaps in the timetable.
- **Split Black** (#0b0c0d): the 2px split across the middle of every flap.
- **Flap White** (#f3f3ee): primary text on the board, ticket outlines.
- **Board Grey** (#a8ada6): secondary text on the board: the Spanish half of titles, column-head translations, clock label, the tools column, the "Proven at" label on phones (7.8:1 on board).
- **Board Rule** (#000000): 2px rules between board rows and under the board bars.
- **Signal Ink** (#16181b): text on a yellow fill.

### Named Rules
**The Rationed Signal Rule.** Yellow marks only what acts or changes: the status tag, the two primary tickets, platform edges, focus on dark, selection. Never use it for prose, secondary ticket outlines, row rules, column heads, service codes or decoration (Dec 2026: codes and heads were moved off yellow so the primaries own it).

**The Platform-Edge Rule.** On the grey ground yellow is a band or a fill, never text or a thin line: it measures 1.21:1 against Concourse Grey. On the concourse it appears only as the sign's 10px platform edge, the contact close's top edge, and solid fills carrying Signal Ink (status tag, skip link, language hover, selection). Link hover on the concourse is a thicker ink underline (4px), never a yellow one.

## Typography

**Display Font:** Barlow Condensed (500, 600, 700; self-hosted, latin and latin-ext subsets), fallback Arial Narrow. The station's lettering: every sign, board cell, ticket, table and label, always uppercase.
**Body Font:** Public Sans (variable 100 to 900, self-hosted), fallback system-ui. Used only for running prose: the notice paragraphs and the close's location line.

### Hierarchy
- **Display** (700, clamp(2.75rem, 7.2vw, 6rem), line-height 0.9, -0.01em): the name on the station sign only. 2.5rem below 360px.
- **Close Mail** (700, clamp(2.25rem, 6.5vw, 5.5rem), line-height 1): the email address in the contact close, the page's second display moment. Set in its real lowercase (an address people copy, not a sign).
- **Flap Code** (700, clamp(1.5rem, 2.3vw, 2.25rem), line-height 1, uppercase, tabular): service codes in Flap White, one character per flap cell. 1.125rem on phones.
- **Headline** (700, clamp(2rem, 3.2vw, 2.5rem), line-height 1, 0.01em): concourse section titles ("How I work", "Experience"). Kept one step from the board Title so sibling h2s read as one level.
- **Lede** (600, clamp(1.75rem, 3vw, 2.5rem), line-height 1.2, balanced, sentence case): the one first-person statement opening the notice. It is a voice, not a sign, so it is never uppercased.
- **Board Row** (600, clamp(1.25rem, 2vw, 1.875rem), line-height 1.05, 0.01em): board cells, 1.25rem on phones; the service cell wraps balanced.
- **Board Detail** (clamp(1.125rem, 1.6vw, 1.5rem)): the Tools column (500, Board Grey) and the Proven at column (600, Flap White); 1rem on phones.
- **Group** (700, clamp(1.5rem, 2.4vw, 2rem), line-height 1, 0.03em): Timetable Group headings. The timetable prints the same voice smaller (clamp(1.125rem, 1.5vw, 1.375rem)).
- **Title** (700, clamp(1.75rem, 2.4vw, 2.25rem), 0.05em): board bar titles, in the page language only.
- **Ticket** (700, 1.5rem, 0.04em): ticket labels; 1.25rem on phones.
- **Label** (600, 1.375rem, 0.06em): column heads (Board Grey) and the clock. The sign's role line uses 600 at clamp(1.25rem, 2.2vw, 1.875rem), 0.04em.
- **Label Small** (600 to 700, 1.125rem, 0.06em): the footer and the status tag (700, 0.9375rem on phones).
- **Body** (Public Sans 400, 1.0625rem, line-height 1.6, max 64ch, pretty wrapping): prose. Links in prose are 600, Station Ink, 2px underline offset 0.2em; on hover the underline thickens to 4px and keeps its colour. Only links on the board and the contact close turn their hover underline Platform Yellow.

### Named Rules
**The Two Voices Rule.** The station posts in Barlow Condensed uppercase; the person speaks in Public Sans sentence case. A paragraph of reading is never condensed or uppercase, and a label, cell or button is never Public Sans.

**The Tabular Figures Rule.** Periods, the clock and the service-code flaps always set `font-variant-numeric: tabular-nums` so flaps and columns hold their width.

## Layout

Single column, full width, edge padding by one fluid gutter (clamp(1rem, 4.5vw, 4rem)). The board and the contact close are inset blocks within the gutter on desktop and go full bleed on phones. The notice is one column like the history: section title over the lede and body; prose holds a 64ch measure.

Spacing counts in flap units of 0.5rem, written as `calc(var(--u) * n)`. Observed steps: 0.5u, 0.75u, 1u, 1.25u, 1.5u, 2u, 2.5u, 3u, 3.5u, 4u, 5u, 6u, 8u, 10u, 12u. Concourse sections are separated by 12u (8u on phones); the board sits 5u below the sign.

Tables use `table-layout: fixed` with set column widths: board 13 / 37 / 20 / 30 percent, timetable 24 / 34 / 24 / 18 percent.

Breakpoints: at 760px rows become flap cards (column heads move to screen readers; board rows regrid as the code beside three stacked lines, service, tools and "proven at" (6rem code column; tools in Board Grey 1rem; "Proven at" label printed inline from `data-label`); timetable rows regrid as period and platform over role and operator), the sign regrids (`.sign__id` becomes `display: contents`) so the name sits beside the language switch and the action row spans the full width; tickets become a two-column grid, the two primaries sharing the first row, and labels shorten to their `ticket__short` form ("CV", "Project"/"Proyecto", "Email"/"Correo"). At 360px the display name drops to 2.5rem.

**The Flap Unit Rule.** Every margin, padding and gap is a multiple of the 0.5rem flap unit or the gutter; no free pixel values for spacing.

## Elevation & Depth

Flat. No `box-shadow` anywhere. Depth is made by overlap: a Flap Graphite cell set into Board Graphite, cut through the middle by a hard-stopped 2px Split Black line (`linear-gradient(to bottom, transparent calc(50% - 1px), #0b0c0d calc(50% - 1px), #0b0c0d calc(50% + 1px), transparent calc(50% + 1px))` over the flap colour). The only darkening is transient: the flap-in animation starts at `brightness(0.5)` and returns to none.

**Shadow Vocabulary:** none.

**The Overlap Not Shadow Rule.** If something needs to read as raised or set in, make it a flap cell on the board; never a shadow, glow, blur or soft gradient.

## Shapes

Square corners everywhere (no `border-radius` in the system). Borders are a small fixed set: 2px for rules between rows, language options and the timetable rows; 3px for ticket outlines and the timetable's head rule; 1.25u (10px) for platform edges (the sign's bottom edge and the contact close's top edge). Flap cells sit 3px apart. The language switch is two outlined boxes sharing one border.

**The Square Corner Rule.** Zero radius on every element, including tickets, flaps, focus rings and the favicon.

## Components

### Station Sign
The header, standing on the concourse. Display name over the role line ("Freelance DevOps Engineer · Málaga, Spain"), the **Status Tag** and the **action row** (3u below the tag, 2u on phones), closed by a 10px Platform Yellow edge. Padding 4u top, 3u bottom (3u and 2.5u on phones). The actions live in the sign, not on the board, so the CV and the client path are in the first viewport at any height: Download CV and Start a project as two equal primaries, then GitHub and LinkedIn as secondaries. Under the action row the **Sign Address**: `mail@aruizdlt.com` as a real link (Barlow Condensed 600, 1.25rem, lowercase, 2px underline) with a small outlined **Copy** button beside it (2px Station Ink, Label 700 1rem, min height 2rem; fills Station Ink when done; JS only), so a visitor whose mailto does nothing can still take the address at the point of action. From 761 to 1180px the action row is a 2×2 grid (primaries on the first row), so it never breaks into ragged lines; on phones it is a full-width 2×2 grid. On the ground, secondary tickets are outlined in Station Ink; every ticket hovers to a Station Ink fill with Flap White text.

The **Sign Side** comes first in the DOM (so the language switch is first in tab order on every size) and sits visually on the right: a **Staff-Card Portrait** on top and the language switch under it, aligned to the action row. The portrait is Antonio's GitHub photo, self-hosted greyscale (`img/antonio.jpg`, 320px), square, clamp(7rem, 10vw, 10rem), in a 3px Station Ink frame, no radius. On phones the side column sits beside the name and role (portrait as wide as the switch, with a 2px frame, switch under it); status and tickets run full width below.


### Status Tag
A live state on the sign ("Available for new projects" / "Disponible para nuevos proyectos"): a solid Platform Yellow fill with Signal Ink text, Label 700 1.125rem (0.9375rem on phones), padding 0.5u 1.5u, square. Allowed on the concourse because it is a fill, never yellow text. Flips with the sign on language switch.

### Language Switch
Two square outlined options (2px Station Ink, min 3rem by 2.75rem, Label 700 1.25rem). Current page: filled Station Ink with Flap White text. Others: yellow fill on hover. Focus ring is Station Ink everywhere on the sign (yellow would be 1.21:1 on the ground).

### Board
Board Graphite block, padding 3u 4u 4u. Opens with the **Board Bar**: a Title in the page's language only and, when JS runs, a Málaga clock (Label, Board Grey with the time in Flap White). Then the **Board Rows**: column heads in Board Grey, one language, 2px black rules between rows. Since Dec 2026 the board lists five **freelance services** (CI, K8S, CLOUD, IAC, API; rows padded 1.5u, 1u on phones, so ), not measured results: columns Code / Service / Tools / Proven at; the Code head is screen-reader only ("Service code"), since the flaps are ornament, not a field. The service is in the Board Row voice; tools sit smaller in Board Grey 500; "proven at" names the employers from the CV where that work was done. The code column is sized from the flap size, not a percentage (`--flap-size × 3.8 + 12px + 2.5u`), so the longest code never touches the service at any width (measured 25px clear from 761 to 1920px). On phones each row is a card: the code (5.5rem) beside the service name, then the tools and "proven at" full width below; "proven at" carries its label on its own line above the names (always, so every row keeps the same rhythm): the label in Board Grey 500, the names in Flap White 600, matching the desktop column. Each employer name links to its row in the history (`#emp-devoteam`, `#fre-alquanto-digital`; ids generated by `cv/build.py` from the English company name), with a dotted 2px Board Grey underline that turns solid yellow on hover. The row you land on gets a 3px Station Ink outline and, with motion allowed, a 1.8s Platform Yellow wash that fades out. Names never break inside themselves: every multi-word name ("Arelance – Indra", "Alquanto Digital") sits in a `.nowrap` span in every row, and list separators are glued to the preceding name (`&nbsp;· `) so a line never opens with a dot. The board shows no figures: measured results live only in the CV.

### Service Code Flaps (signature)
Each service opens with a short code ("CI", "K8S", "CLOUD", "IAC"), like a flight number: every character in its own flap cell (min 0.72em wide, 3px apart, 2px on phones) in Flap White, uppercase. The codes are aria-hidden; the service name carries the meaning. Without JS the whole code sits in one flap. On load each cell steps forward through its set (digits from 0, letters from A) and stops on its character.

### Tickets
The actions. Inline-flex, min height 3.5rem (3rem on phones), padding 1u 3u, Ticket type, square.
- **Secondary ticket:** transparent with a 3px outline: Flap White on the board (hover inverts to Flap White fill, Board Graphite text), Station Ink on the sign (hover fills Station Ink, Flap White text).
- **Primary ticket:** Platform Yellow fill and border, Signal Ink text, with a 1.5rem stroked icon (2.5 stroke, square caps): a download arrow for the CV (with a 500-weight "PDF" meta label), a right arrow for Start a project (a `mailto` with a prefilled subject). Hover turns Flap White on the board, Station Ink on the sign.
- **Two equal primaries.** Freelance clients come first since Dec 2026, but both of their routes are kept equal (the CV to check, the project to start): every action row carries both primaries side by side, then the secondaries. No other ticket is ever yellow.
- Labels carry a long and a short form (`ticket__long` / `ticket__short`); phones show the short one. A short label keeps its verb: "Hire me" / "Contrátame" for Start a project, never a bare noun.
- Colour transitions 160ms on the out-expo curve. Focus: 3px outline offset 3px, yellow on the board and close, Station Ink on the sign.

### Timetable
The board's grammar printed on the concourse wall (`rows--light`). Station Ink column heads over a 3px rule, rows separated by 2px Station Ink rules, the client or employer in Wall Notice Grey. Row type is lighter than the board: Display 600, clamp(1.125rem, 1.5vw, 1.375rem), uppercase. Periods sit in **When Flaps**: dark flap cells with Flap White text, the board's material carried onto the wall. Under the section title ("Experience" / "Trayectoria") one Public Sans line in Wall Notice Grey says all roles are remote unless a place is given; there is no Location column, and a place appears only beside the company when it is not remote ("ViewNext · Málaga"). Then the groups, each a **Timetable Group** heading (Display 700, clamp 1.5–2rem, uppercase, 6u above, 2u below) over its own three-column table (24 / 42 / 34%): Freelance (Period / Role / Client), Employment (Period / Role / Employer), Education (Period / Degree / Institution). Rows run newest start first. The groups are generated from `cv/cv.yaml` by `cv/build.py`. On phones each row is a card: when flap, role, company.


### Notice
Concourse section. From 1000px it is a two-column grid (5fr / 7fr, 8u gap): the words on the left (Headline, sentence-case Lede, a one-line intro, and under them the closing line linking the CV, page language first, at 64ch) and the **Proof List** board on the right. Below 1000px it stacks: words, proof, CV line.


### Proof List
Three CV-backed examples posted on a small board: Board Graphite, padding 0.5u 4u (full bleed with gutter padding on phones), rows padded 2.5u and divided by 2px black rules, no outer rule. The deed in the Board Row voice (Display 600, clamp(1.25rem, 1.8vw, 1.625rem), line-height 1.1, uppercase, Flap White, balanced); the employer right-aligned in Label Small (Barlow Condensed 600, 1.125rem, uppercase, 0.06em, Board Grey) like a destination, stacking under the deed on phones. No figures: each line names what was done and where, and must trace to a CV bullet.


### Contact Close
A second board: Board Graphite under a 10px yellow top edge, a Board Bar with a 2px rule, the email at Close Mail scale (turns yellow on hover) with a secondary **Copy email** ticket beside it (JS only; on success it fills Flap White and reads "Copied" for 2.5s with a polite status message; if the clipboard is refused it selects the address instead; on phones it takes one column of the ticket grid below it), a ticket row, and the location line in Public Sans Board Grey. The CV primaries carry a `download` name (`Antonio-Ruiz-de-la-Torre-CV-EN.pdf` / `-ES.pdf`); prose CV links open the PDF in the browser.

### Not Found (404)
One Contact Close board centred on the concourse (max 60rem), both languages on the same board: the domain as Board Title, an English line then a Spanish line (lead phrase Flap White 600, rest Board Grey), then two equal primaries (Go to home / Ir al inicio), two secondary CV tickets (EN, ES) and the email as a lowercase ticket (full width on phones). The heading is its own component, not a reused link style: "404" as three flap cells (clamp 3–5rem, aria-hidden, with a screen-reader "404:") beside the station sign "Not in service" over "Servicio suprimido" in Board Grey. Absolute paths, `noindex`.

### Footer
The CV's last-update month ("CV updated December 2026" / "CV actualizado en diciembre de 2026", stamped by `cv/build.py` from the last commit to `cv.yaml`) and the alternate-language link in Label Small 600, on the ground: one row on wider screens, stacked on phones, and the language link never wraps.

### Language switch
Both pages share section ids. Switching language from below the sign carries the heading in view as a hash (`/es/#employed-title`), so the reader lands where they were; from the top it goes to the page root.

### Focus and keyboard
`:focus-visible` is a 3px solid outline offset 3px: Station Ink on the concourse, Platform Yellow on the board and close. A yellow skip link drops in from the top on focus.

### Motion grammar
Motion belongs to the board and is never decorative.
- **Settle:** on load, each service-code cell steps forward through its set and stops on its character: digits from 0 in 45ms steps, letters from A in 22ms steps, symbols already in place (groups staggered 90ms, cells 30ms), each step a 70ms flap tick (scaleY 0.82 to 1).
- **Flip-in:** only when arriving by the language switch, the destination's role line, status tag, board title, column heads, cells, code flaps and tickets flip down from the top edge (perspective 600px, rotateX -88deg to 0, brightness 0.5 to 1, 520ms out-expo), staggered 70ms per row and 40ms per column: heads are row 0, each service row carries its own `--i` (1–5) inline, so the last cell starts at 470ms and the whole flip ends by ~1s, when the class is removed.
- **Reduced motion:** all animation sits inside `prefers-reduced-motion: no-preference`; with reduce, codes are split into flaps but show their final characters at once and no flip runs. The page is complete without JS.

## Do's and Don'ts

### Do:
- **Do** post services as board rows (code, service, tools, proven at) and roles as timetable rows (period, role, operator, platform) in their Freelance or Employment group, in Barlow Condensed uppercase.
- **Do** put codes and periods in flap cells (#25282c on #16181b with the 2px #0b0c0d split) and set them with tabular figures.
- **Do** label each page in its own language only. The EN/ES switch is the translation; no bilingual sub-labels on titles or heads.
- **Do** make actions tickets: square, 3px outline, 1.5rem Barlow Condensed 700, with the CV and Project primaries as the only yellow tickets.
- **Do** give every board and section title its Spanish counterpart, in Board Grey (#a8ada6) on the board.
- **Do** count spacing in 0.5rem flap units and edge it with the fluid gutter.
- **Do** keep prose in Public Sans 1.0625rem / 1.6 at 64ch, Wall Notice Grey (#474c47) on the ground.
- **Do** gate every animation behind `prefers-reduced-motion: no-preference` and keep the page whole without JS.

### Don't:
- **Don't** use #f2c12e as text, a thin rule or an underline on the #d8dbd5 ground; it is 1.21:1 there. Concourse link hover thickens the ink underline to 4px instead.
- **Don't** post measured results or percentages on the board; they stay in the CV.
- **Don't** spend yellow on decoration, secondary tickets, prose links or row rules.
- **Don't** add `box-shadow`, glow, blur or soft gradient fills; the only gradient in the system is the flap's hard 2px split.
- **Don't** round any corner.
- **Don't** introduce a third surface colour or a second accent.
- **Don't** set prose in Barlow Condensed or uppercase, or labels and buttons in Public Sans.
- **Don't** animate anything outside the board's settle and the language flip-in.
- **Don't** fall back to the replaced template's moves: hero-plus-stats, terminal styling, gradient cards, avatar rings.
