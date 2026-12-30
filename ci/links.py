#!/usr/bin/env python3
"""Check that every internal link, asset and #anchor in the built site exists.

    python ci/links.py _site
"""

import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

HOME = "https://aruizdlt.com"
WORKER = {"/api/project"}  # answered by worker/index.mjs, not by a file


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__()
        self.ids, self.links = set(), []
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        self.links += [attrs[a] for a in ("href", "src", "action") if attrs.get(a)]


def main(site):
    pages = {p: Page(p.read_text(encoding="utf-8")) for p in site.rglob("*.html")}
    broken, checked = [], 0
    for page, parsed in pages.items():
        for link in parsed.links:
            url = urlsplit(link.removeprefix(HOME) or "/")
            if url.scheme or url.netloc or url.path in WORKER:
                continue
            checked += 1
            path = unquote(url.path)
            target = page if not path else (site / path.lstrip("/") if path.startswith("/") else page.parent / path)
            if target.is_dir():
                target /= "index.html"
            if not target.is_file():
                broken.append(f"{page.relative_to(site)}: {link} does not exist")
            elif url.fragment and target in pages and url.fragment not in pages[target].ids:
                broken.append(f"{page.relative_to(site)}: {link} has no such anchor")
    print("\n".join(broken) or f"{checked} internal links in {len(pages)} pages, all good")
    return bool(broken) or not checked


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1])))
