# aruizdlt.com

Personal site of Antonio Ruiz de la Torre, Freelance DevOps Engineer. Static HTML/CSS/JS in English (`/`) and Spanish (`/es/`), deployed to GitHub Pages by GitHub Actions.

## Updating the CV

Everything about the CV lives in one file: **`cv/cv.yaml`**.

1. Edit `cv/cv.yaml`. GitHub's web editor works fine, even from a phone.
   - Facts (dates, companies, tools) are written once.
   - Translatable text is written as `{en: ..., es: ...}`.
   - `type: freelance` or `type: employed` decides which list a job goes in.
2. Push to `main`.

The **Build CV and deploy site** workflow then:

- renders `cv/en.pdf` and `cv/es.pdf` with [RenderCV](https://docs.rendercv.com/);
- regenerates the Freelance and Employment lists on both pages;
- publishes the site, with the PDFs at `aruizdlt.com/cv/en.pdf` and `aruizdlt.com/cv/es.pdf`.

The PDFs' "last updated" date is the date of the last commit that changed `cv/cv.yaml`.

Not generated from the CV: the **Services** board and the **How I work** text on the home page. Edit those in `index.html` and `es/index.html` directly.

## Working locally

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r cv/requirements.txt

python cv/build.py            # render both PDFs and update the history lists
python cv/build.py --no-pdf   # only update the history lists (no RenderCV needed)
python -m http.server         # preview at http://localhost:8000
```

Commit the updated `index.html` and `es/index.html` along with `cv/cv.yaml`. If you forget, the deploy still regenerates them and shows a warning. The PDFs and `_site/` are git-ignored.

## Design

`PRODUCT.md` records who the site is for and what it must do. `DESIGN.md` records the visual system (the station departures board).
