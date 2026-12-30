# aruizdlt.com

Personal site of Antonio Ruiz de la Torre, Freelance DevOps Engineer. Static HTML/CSS/JS in English (`/`) and Spanish (`/es/`), deployed to Cloudflare by GitHub Actions.

## Updating the CV

Everything about the CV lives in one file: **`cv/cv.yaml`**.

1. Edit `cv/cv.yaml`. GitHub's web editor works fine, even from a phone: choose "Create a new branch and start a pull request", and name both the commit and the pull request like `docs(cv): add the new project`.
   - Facts (dates, companies, tools) are written once.
   - Translatable text is written as `{en: ..., es: ...}`.
   - A plain value is used for both languages.
   - Dates are `YYYY-MM`; `present` means ongoing.
   - `type: freelance` or `type: employed` decides which list a job goes in, on the site and in the PDF.
   - `location` is `remote` or a place name.
   - `design` sets how both PDFs look.
2. Merge the pull request once **CI** passes.

The **Deploy** workflow then:

- renders `cv/en.pdf` and `cv/es.pdf` with [RenderCV](https://docs.rendercv.com/);
- regenerates the Freelance and Employment lists on both pages;
- publishes the site, with the PDFs at `aruizdlt.com/cv/en.pdf` and `aruizdlt.com/cv/es.pdf`.

The PDFs' "last updated" date is the date of the last commit that changed `cv/cv.yaml`.

Not generated from the CV: the **Services** board and the **How I work** text on the home page. Edit those in `index.html` and `es/index.html` directly.

## Project form

**Start a project** opens `/project/` (`/es/proyecto/`). The form posts to `/api/project`, handled by the Worker in `worker/index.mjs`, which emails it with [Cloudflare Email Service](https://developers.cloudflare.com/email-service/); replying to that email answers the client. Nothing is stored on the site.

Settings live in `wrangler.jsonc`. One value is a secret, because the repository should not show it:

| Secret | Value |
|---|---|
| `MAIL_TO` | the inbox that receives the form. It must be a **verified destination address** in Cloudflare Email Routing, not `mail@aruizdlt.com`, which only forwards |

Set it with `npx wrangler secret put MAIL_TO`.

Repository secrets for the deploy: `CLOUDFLARE_API_TOKEN` (template "Edit Cloudflare Workers") and `CLOUDFLARE_ACCOUNT_ID`.

## Working locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r cv/requirements.txt

python cv/build.py            # render both PDFs and update the history lists
python cv/build.py --no-pdf   # only update the history lists (no RenderCV needed)
python cv/build.py --site _site && npx wrangler dev --var MAIL_TO:test@example.com   # preview at http://localhost:8787; emails are simulated
```

Commit the updated `index.html` and `es/index.html` along with `cv/cv.yaml`. If you forget, CI warns about it and the deploy regenerates them anyway. The PDFs and `_site/` are git-ignored.

## Changes and CI/CD

Work on a branch and open a pull request. **CI** runs on every pull request, and its report is on the run's Summary page:

| Job | What it checks |
|---|---|
| Commits | [Conventional Commits](https://www.conventionalcommits.org/) in every commit and in the pull request title |
| Linters | Biome (JS, CSS, JSON), html-validate, Ruff, ShellCheck, actionlint, no comments in the code, and that the pages match `cv/cv.yaml` |
| Build and tests | the full build with both PDFs, the Worker's tests, internal links, and a deploy rehearsal |
| Security | Semgrep (code), Gitleaks (secrets in the whole history), zizmor (workflows), npm audit and pip-audit (packages) |

**Deploy** runs on `main`: the same checks, then it publishes that exact build and checks the live site. After that, if there is something to release, it publishes a [release](https://github.com/aruizdlt/aruizdlt.com/releases). Dependabot proposes updates once a month.

In the report, ❌ blocks the merge and ⚠️ is only a warning.

The version is worked out from the Conventional Commits since the last release:

| Commit | Version | Example |
|---|---|---|
| any type with `!` in the title, like `feat!:` | major | 1.4.2 → 2.0.0 |
| `feat:` | minor | 1.4.2 → 1.5.0 |
| `fix:` | patch | 1.4.2 → 1.4.3 |

Only the title counts: `BREAKING CHANGE:` in the body does nothing. A change that is reverted before its release is left out of it. To undo something already released, use `fix:`, because `revert:` alone does not publish a version.

Other types are deployed without a release. The next release lists them.

Code has no comments: names, tests and this file explain it. CI refuses new ones, docstrings included. It also refuses kinds of file it does not know, until they are added to `ci/comments.py`. The only exceptions are the ones tools read: `#!` on the first line, `shellcheck`, `noqa`, `biome-ignore`, the versions next to pinned actions, and the `cv:` markers that `cv/build.py` fills in.

Once per clone, turn on the commit checks: `git config core.hooksPath .githooks`

To run the checks locally: `npm ci`, then `pip install -r ci/requirements.txt` in a virtual environment, then `npm run lint`, `npm run security` and, with `_site` built, `npm test`.

The rules for `main` are active and kept in `.github/rulesets/main.json`: changes go through a pull request with **CI** passing, and history cannot be rewritten. After editing that file, apply it with:

```bash
gh api --method PUT repos/aruizdlt/aruizdlt.com/rulesets/30923763 --input .github/rulesets/main.json
```
