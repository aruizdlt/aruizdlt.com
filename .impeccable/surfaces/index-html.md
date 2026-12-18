---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: ["es/index.html"]
---

# Home (index.html, es/index.html)

Mode: Persuade. Audience (decided Dec 2026): freelance clients first, technical leads second (often on the client side, desktop), recruiters third (phone, from LinkedIn). The site speaks freelance only. Job: in one screen know who Antonio is (Freelance DevOps Engineer, Málaga, available for new projects), see what he offers and where he has done it, and get the CV or start a project. No figures on the page: measured results live only in the CV PDFs. Proof is three CV-backed examples in "How I work". Bilingual `/` and `/es/`, one language per page (no bilingual sub-labels), job titles in English in both. History (Freelance, Employment, Education) is generated from `cv/cv.yaml` by `cv/build.py`, which also renders the PDFs and assembles the site in GitHub Actions. Projects/Writing: room in the structure, hidden until real content exists.

## Direction contract

- **THESIS:** The home page is a Spanish station departures board: every freelance service is a departure, every action a ticket. It refuses the dev-portfolio default of hero-plus-stats and the terminal costume.
- **OWN-WORLD:** Daylit concourse grey ground (#d8dbd5), a flat graphite board (#16181b) with darker flap cells, flap-white type, platform-edge signal yellow rationed to the status tag, the two equal primary tickets (CV, Project), platform edges and focus on dark; service codes in flap white, column heads in board grey. Condensed station lettering (Barlow Condensed, self-hosted) on sign and board, Public Sans for prose. No shadows, no glow, no radius: depth only by overlapping flaps.
- **STORY:** The visitor reads the station sign (name, Freelance DevOps Engineer, Málaga, the yellow availability tag) and takes a ticket right there: Download CV (named PDF in the page language) or Start a project (prefilled email), then email and LinkedIn. The board beneath lists five services (CI, K8S, CLOUD, IAC, API) with tools and where each was proven. Below: How I work (a sentence-case lede, three CV-backed examples), the history as timetables (Freelance, Employment, Education), and a contact close with copy-email.
- **FIRST VIEWPORT:** Full-width station sign with name at display scale, availability tag and the action row (CV and Project primaries first), over a yellow platform-edge rule; the services board directly beneath with single-language column heads (Code, Service, Tools, Proven at). The CV primary is wholly visible above the fold at 1440x900, 1366x680, 390x844, 390x664 and 360x640 (rows stack into flap cards on phones). EN/ES switch on the sign; switching keeps the section in view.
- **FORM:** Station departures board, grounded list position 4 (assigned); seed:cb7609a2b630b227. Raises: colour rationed to what acts (Rietveld); one flap-cell grid governs spacing and full keyboard operation (ANSI BBS); depth by overlap never shading (Łowicz); the language switch visibly flips every region it rewrites (character sheet).
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"
