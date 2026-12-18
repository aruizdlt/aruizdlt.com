# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary: freelance clients** (decided Dec 2026): teams and companies looking to hire a freelance DevOps engineer for a project. They need to know quickly what he does, where he has done it, how he works (remote, CET) and how to start.
- **Second: technical reviewers** (engineers, team leads, often on the client's side) who are judging his depth. They look past the CV to GitHub and, later, to projects and writing.
- **Third: recruiters and hiring managers.** The site speaks freelance only (decided Dec 2026): it does not advertise openness to permanent or contract roles. Recruiters still get the CV in one tap.

## Product Purpose

aruizdlt.com is Antonio Ruiz de la Torre's professional home as a freelance DevOps engineer based in Málaga, Spain. As of Dec 2026 he works freelance and the site says he is **available for new projects** (confirmed). It is a bilingual page (`/` and `/es/`) with a board of freelance services, a short intro with CV-backed examples, a history split into **Freelance**, **Employment** and **Education**, CV PDF downloads, and contact details.

Over the next year it should become a full professional home with **projects / case studies** and **writing** next to the CV.

Success means a prospective client can tell within seconds who he is, what he offers and that he is available, then start a project or get the CV without friction. A technical reviewer should find concrete evidence of how he works.

## Positioning

**Automation mindset.** His default response to friction is to automate it away. The CV backs this up with efficient pipelines, automation that raises productivity, and better deployment processes. The site should make that disposition visible, so that it reads as more than a list of tools (GCP, Kubernetes, CI/CD, Docker, Terraform, Python, Bash).

## Operating Context

- Visitors arrive from LinkedIn, referrals, search, or a shared link. Many read on mobile between other tasks.
- The CV is the main artifact people look at. Since Dec 2026 its single source is `cv/cv.yaml` in this repo (bilingual, facts written once). A GitHub Actions workflow renders both PDFs with RenderCV, regenerates the site's Freelance/Employment history from the same file, and deploys to GitHub Pages; the PDFs are served at `aruizdlt.com/cv/en.pdf` and `/cv/es.pdf`. The old `aruizdlt/cv` repo and its jsDelivr URLs are retired.
- Hosted on GitHub Pages with the custom domain `aruizdlt.com` (CNAME).

## Capabilities and Constraints

- **Current stack:** static HTML/CSS/vanilla JS (`index.html`, `css/style.css`, `js/main.js`), no build step. The user did not mark this as binding, so a build step or static-site generator is open if projects and writing need one.
- **CV:** PDF downloads only (the inline viewer was removed). Built in CI from `cv/cv.yaml`; the site has a deploy-time build step for the CV only, and the pages stay plain static HTML.
- **Binding: bilingual EN/ES site-wide.** The whole site, not only the CV, must be available in English and Spanish.
- **Open decisions:** where projects and writing live and how they are authored (Markdown, SSG, etc.), the URL structure for language versions, and whether to add a build step.

## Brand Commitments

- Name: **Antonio Ruiz de la Torre**. Handle: **aruizdlt** (GitHub, LinkedIn, domain).
- Title: **Freelance DevOps Engineer** (changed Dec 2026). Current freelance engagement title: DevOps Architect (El Corte Inglés).
- Job titles stay in English in both languages, on the site and in the CV (decided Dec 2026), as is usual in the Spanish tech market. Prose and degree names are translated.
- Freelance terms that may be published: remote work on CET working hours. No response-time promise.
- Proof without figures: "How I work" shows three CV-backed examples (what was done, where). Every example must trace to a CV bullet; the figures stay in the CV.
- Contact: `mail@aruizdlt.com`, Málaga, Spain.
- Profile photo: currently the GitHub avatar (`github.com/aruizdlt.png`). Not marked binding.
- No logo, palette, or typography has been committed to.

## Evidence on Hand

- **Decision (Dec 2026):** the measured results (>95%, −70%, −30%) read as too optimistic on the home page. They stay in the CV only; the site points to the CV for figures and shows freelance services instead.

- Bio copy in `index.html` (3+ years of experience; GCP, CI/CD, Kubernetes, Bash, Python, Docker).
- The CV in EN and ES (PDF), built from `cv/cv.yaml`.
- LinkedIn (`linkedin.com/in/aruizdlt`) and GitHub (`github.com/aruizdlt`) profiles.
- **No projects, case studies, posts, testimonials, or metrics exist yet.** Do not create placeholder projects, posts, client names, or numbers. Build structures that can stay empty or hidden until real content arrives.

## Product Principles

1. **Client in seconds, engineer in minutes.** The first screen answers who, what, where and whether he is available, with Start a project and the CV one step away. Depth for technical readers comes after.
2. **Show the automation mindset, don't just claim it.** Use concrete work, process, and outcomes over tool-logo lists and adjectives.
3. **Two languages, equal footing.** Spanish is never a lesser copy. Every surface ships in both languages or lists the gap explicitly.
4. **Real content only.** The site grows when real projects and writing exist, never with filler.
5. **One source of truth per artifact.** The CV and the site's history come from `cv/cv.yaml`; content shouldn't be duplicated by hand across places.

## Accessibility & Inclusion

No formal standard has been set. Aim for WCAG 2.2 AA as a baseline. Content in both languages must be marked up with the correct `lang`.
