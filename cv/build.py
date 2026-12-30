#!/usr/bin/env python3
"""Build the CV and the site from cv/cv.yaml.

    python cv/build.py               # PDFs + history lists in the pages
    python cv/build.py --no-pdf      # history lists only (no RenderCV needed)
    python cv/build.py --site _site  # also assemble the deployable site in _site/

What it does:
  1. Splits cv/cv.yaml into one RenderCV file per language and renders
     cv/en.pdf and cv/es.pdf (both git-ignored).
  2. Rewrites the "Service history" lists between the
     <!-- cv:history --> markers in index.html and es/index.html.
  3. With --site, copies the public files into a clean folder for Cloudflare.
"""

import argparse
import datetime as dt
import html
import re
import shutil
import subprocess
import sys
import unicodedata
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
CV_DIR = ROOT / "cv"
WORK = CV_DIR / ".build"
LANGS = ("en", "es")

PUBLIC = ["index.html", "404.html", "es", "project", "img", "css", "js", "fonts", "favicon.svg"]

TEXT = {
    "en": {
        "remote": "Remote",
        "present": "now",
        "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        "sections": {
            "summary": "Summary",
            "freelance": "Freelance",
            "employed": "Professional Experience",
            "education": "Education",
            "skills": "Skills",
        },
        "groups": {"freelance": "Freelance", "employed": "Employment", "education": "Education"},
        "degree_join": "in",
        "note": "All roles remote unless a place is given.",
        "heads": {
            "freelance": ["Period", "Role", "Client"],
            "employed": ["Period", "Role", "Employer"],
            "education": ["Period", "Degree", "Institution"],
        },
        "captions": {
            "freelance": "Freelance work by period, role and client. Remote unless a place is given.",
            "employed": "Employed roles by period, role and employer. Remote unless a place is given.",
            "education": "Education by period, degree and institution.",
        },
        "locale": {
            "language": "english",
            "month": "month",
            "months": "months",
            "year": "year",
            "years": "years",
            "present": "present",
            "month_abbreviations": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        },
    },
    "es": {
        "remote": "Remoto",
        "present": "hoy",
        "months": ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
        "sections": {
            "summary": "Resumen",
            "freelance": "Freelance",
            "employed": "Experiencia por cuenta ajena",
            "education": "Educación",
            "skills": "Habilidades",
        },
        "groups": {"freelance": "Freelance", "employed": "Por cuenta ajena", "education": "Formación"},
        "degree_join": "en",
        "note": "Todos los puestos en remoto salvo que se indique un lugar.",
        "heads": {
            "freelance": ["Periodo", "Puesto", "Cliente"],
            "employed": ["Periodo", "Puesto", "Empresa"],
            "education": ["Periodo", "Titulación", "Centro"],
        },
        "captions": {
            "freelance": "Trabajo freelance por periodo, puesto y cliente. En remoto salvo que se indique un lugar.",
            "employed": "Puestos por cuenta ajena por periodo, puesto y empresa. En remoto salvo que se indique un lugar.",
            "education": "Formación por periodo, titulación y centro.",
        },
        "locale": {
            "language": "spanish",
            "month": "mes",
            "months": "meses",
            "year": "año",
            "years": "años",
            "present": "presente",
            "month_abbreviations": ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"],
        },
    },
}


# ---------- helpers ----------

def t(value, lang):
    """A plain value is shared; {en, es} picks the language."""
    if isinstance(value, dict) and set(value) <= set(LANGS):
        if lang not in value:
            sys.exit(f"cv.yaml: missing '{lang}' text in {value!r}")
        return value[lang]
    return value


def translated(value):
    return isinstance(value, dict) and set(value) <= set(LANGS)


def place(value, lang):
    value = t(value, lang)
    return TEXT[lang]["remote"] if str(value).lower() == "remote" else value


def ym(value):
    """'2026-04' -> (2026, 4); 2014 -> (2014, None)."""
    s = str(value)
    if "-" in s:
        y, m = s.split("-")[:2]
        return int(y), int(m)
    return int(s), None


def validate(cv):
    problems = []
    for i, job in enumerate(cv.get("experience", [])):
        where = f"experience[{i}] ({job.get('company')})"
        for key in ("type", "company", "position", "location", "start", "end"):
            if key not in job:
                problems.append(f"{where}: missing '{key}'")
        if job.get("type") not in ("freelance", "employed"):
            problems.append(f"{where}: type must be 'freelance' or 'employed'")
        for key in ("start", "end"):
            v = str(job.get(key, ""))
            if v != "present" and not re.fullmatch(r"\d{4}(-\d{2})?", v):
                problems.append(f"{where}: {key} must be YYYY-MM or 'present', got {v!r}")
    if problems:
        sys.exit("cv.yaml has problems:\n  " + "\n  ".join(problems))


def jobs(cv, kind):
    """Jobs of one type, newest start first (reads as a timeline)."""
    def key(j):
        return tuple(v or 0 for v in ym(j["start"]))
    items = [j for j in cv["experience"] if j["type"] == kind]
    return sorted(items, key=key, reverse=True)


# ---------- 1. RenderCV ----------

def last_updated():
    """Date of the last commit that changed cv.yaml; today if uncommitted."""
    try:
        dirty = subprocess.run(
            ["git", "status", "--porcelain", "--", "cv/cv.yaml"],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        stamp = subprocess.run(
            ["git", "log", "-1", "--format=%cs", "--", "cv/cv.yaml"],
            cwd=ROOT, capture_output=True, text=True, check=True,
        ).stdout.strip()
        if stamp and not dirty:
            return stamp
    except (OSError, subprocess.CalledProcessError):
        pass
    return dt.date.today().isoformat()


def rendercv_date(value):
    return "present" if str(value) == "present" else str(value)


def rendercv_doc(cv, lang):
    p = cv["person"]
    sec = TEXT[lang]["sections"]

    def entry(job):
        e = {
            "company": t(job["company"], lang),
            "position": t(job["position"], lang),
            "location": place(job["location"], lang),
            "start_date": rendercv_date(job["start"]),
            "end_date": rendercv_date(job["end"]),
        }
        hl = [t(h, lang) for h in job.get("highlights") or []]
        if hl:
            e["highlights"] = hl
        return e

    sections = {sec["summary"]: [t(cv["summary"], lang)]}
    for kind in ("freelance", "employed"):
        items = jobs(cv, kind)
        if items:
            sections[sec[kind]] = [entry(j) for j in items]
    sections[sec["education"]] = [
        {
            "institution": t(e["institution"], lang),
            "area": t(e["area"], lang),
            "degree": t(e["degree"], lang),
            "start_date": str(e["start"]),
            **({"end_date": rendercv_date(e["end"])} if "end" in e else {}),
            "location": t(e["location"], lang),
            "highlights": [t(h, lang) for h in e.get("highlights") or []],
        }
        for e in cv.get("education", [])
    ]
    sections[sec["skills"]] = [
        {"label": t(s["label"], lang), "details": t(s["details"], lang)}
        for s in cv.get("skills", [])
    ]

    return {
        "cv": {
            "name": p["name"],
            "location": t(p["location"], lang),
            "email": p["email"],
            "website": p["website"],
            "social_networks": p.get("social_networks", []),
            "sections": sections,
        },
        "design": cv["design"],
        "locale": TEXT[lang]["locale"],
        "rendercv_settings": {"date": last_updated()},
    }


def render_pdfs(cv):
    WORK.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        src = WORK / f"cv_{lang}.yaml"
        src.write_text(
            yaml.safe_dump(rendercv_doc(cv, lang), allow_unicode=True, sort_keys=False),
            encoding="utf-8",
        )
        pdf = CV_DIR / f"{lang}.pdf"
        print(f"rendering {pdf.relative_to(ROOT)}")
        subprocess.run(
            [
                "rendercv", "render", str(src),
                "--typst-path", str(WORK / f"cv_{lang}.typ"),
                "--pdf-path", str(pdf),
                "--dont-generate-markdown",
                "--dont-generate-html",
                "--dont-generate-png",
            ],
            check=True,
            cwd=WORK,
        )


# ---------- 2. history lists in the pages ----------

def period(job, lang):
    months = TEXT[lang]["months"]
    sy, sm = ym(job["start"])
    start = f"{months[sm - 1]} {sy}" if sm else str(sy)
    if str(job["end"]) == "present":
        return f"{start} – {TEXT[lang]['present']}"
    ey, em = ym(job["end"])
    end = f"{months[em - 1]} {ey}" if em else str(ey)
    if sy == ey and sm and em:
        return f"{months[sm - 1]} – {end}"
    return f"{start} – {end}"


def education_rows(cv, lang):
    """Education entries shaped like jobs, for the timetable."""
    join = TEXT[lang]["degree_join"]
    rows = []
    for e in cv.get("education", []):
        rows.append({
            "start": e["start"],
            "end": e.get("end", "present"),
            "position": {lang: f'{t(e["degree"], lang)} {join} {t(e["area"], lang)}'},
            "company": t(e["institution"], lang),
            "location": str(t(e["location"], lang)).split(",")[0],
        })
    return rows


def history_html(cv, lang):
    T = TEXT[lang]
    out = []
    out.append(f'            <p class="timetable__note">{T["note"]}</p>')
    for kind in ("freelance", "employed", "education"):
        items = education_rows(cv, lang) if kind == "education" else jobs(cv, kind)
        if not items:
            continue
        heads = T["heads"][kind]
        out.append(f'            <h3 class="timetable__group" id="{kind}-title">{T["groups"][kind]}</h3>')
        out.append('            <table class="rows rows--light" role="table">')
        out.append(f'                <caption class="sr-only">{T["captions"][kind]}</caption>')
        out.append('                <thead role="rowgroup">\n                    <tr role="row">')
        out += [f'                        <th scope="col" role="columnheader">{h}</th>' for h in heads]
        out.append('                    </tr>\n                </thead>\n                <tbody role="rowgroup">')
        for job in items:
            role = html.escape(t(job["position"], lang))
            # English job titles on the Spanish page are marked as English.
            if lang != "en" and not translated(job["position"]):
                role = f'<span lang="en">{role}</span>'
            org = html.escape(str(t(job["company"], lang)))
            where = str(job.get("location", "")).strip()
            if kind != "education" and where and where.lower() != "remote":
                org += f' <span class="where">· {html.escape(str(place(job["location"], lang)))}</span>'
            cells = [
                f'<span class="when flip">{html.escape(period(job, lang))}</span>',
                role,
                org,
            ]
            name = unicodedata.normalize("NFKD", str(t(job["company"], "en")))
            slug = re.sub(r"[^a-z0-9]+", "-", name.encode("ascii", "ignore").decode().lower()).strip("-")
            out.append(f'                    <tr role="row" id="{kind[:3]}-{slug}">')
            out += [
                f'                        <td role="cell" data-label="{h}">{c}</td>'
                for h, c in zip(heads, cells)
            ]
            out.append("                    </tr>")
        out.append("                </tbody>\n            </table>")
    return "\n".join(out)


MARK = re.compile(r"(<!-- cv:history -->\n).*?(\n\s*<!-- /cv:history -->)", re.DOTALL)


MONTHS = {
    "en": ["January", "February", "March", "April", "May", "June", "July",
           "August", "September", "October", "November", "December"],
    "es": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
           "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
}
STAMP = re.compile(r"(<!-- cv:updated -->).*?(<!-- /cv:updated -->)", re.DOTALL)


def updated_html(lang):
    year, month = (int(x) for x in last_updated().split("-")[:2])
    name = MONTHS[lang][month - 1]
    when = f"{name} {year}" if lang == "en" else f"{name} de {year}"
    label = "CV updated" if lang == "en" else "CV actualizado en"
    return f'{label} <time datetime="{year:04d}-{month:02d}">{when}</time>'


def write_history(cv):
    for lang, page in (("en", ROOT / "index.html"), ("es", ROOT / "es" / "index.html")):
        text = page.read_text(encoding="utf-8")
        new, n = MARK.subn(lambda m: m.group(1) + history_html(cv, lang) + m.group(2), text)  # noqa: B023 (called right away)
        if n != 1:
            sys.exit(f"{page.relative_to(ROOT)}: expected one <!-- cv:history --> block, found {n}")
        new, n = STAMP.subn(lambda m: m.group(1) + updated_html(lang) + m.group(2), new)  # noqa: B023 (called right away)
        if n != 1:
            sys.exit(f"{page.relative_to(ROOT)}: expected one <!-- cv:updated --> stamp, found {n}")
        if new != text:
            page.write_text(new, encoding="utf-8")
            print(f"updated history in {page.relative_to(ROOT)}")


# ---------- 3. deployable site ----------

def assemble(site):
    site = (ROOT / site).resolve()
    if site == ROOT or ROOT not in site.parents:
        sys.exit("--site must be a folder inside the repository, e.g. _site")
    if site.exists():
        shutil.rmtree(site)
    site.mkdir(parents=True)
    for name in PUBLIC:
        src = ROOT / name
        if src.is_dir():
            shutil.copytree(src, site / name)
        elif src.exists():
            shutil.copy2(src, site / name)
    (site / "cv").mkdir()
    for lang in LANGS:
        pdf = CV_DIR / f"{lang}.pdf"
        if not pdf.exists():
            sys.exit(f"{pdf.relative_to(ROOT)} is missing: run without --no-pdf first")
        shutil.copy2(pdf, site / "cv" / pdf.name)
    print(f"site assembled in {site.relative_to(ROOT)}/")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--no-pdf", action="store_true", help="skip RenderCV; only update the pages")
    ap.add_argument("--site", metavar="DIR", help="also assemble the deployable site in DIR")
    args = ap.parse_args()

    cv = yaml.safe_load((CV_DIR / "cv.yaml").read_text(encoding="utf-8"))
    validate(cv)
    if not args.no_pdf:
        render_pdfs(cv)
    write_history(cv)
    if args.site:
        assemble(args.site)


if __name__ == "__main__":
    main()
