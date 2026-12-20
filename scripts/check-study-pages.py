"""Validate the built study pages: python scripts/check-study-pages.py (after pnpm build)."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import re
import xml.etree.ElementTree as ET


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.elements = []
        self.feed(html)

    def handle_starttag(self, tag, attrs):
        self.elements.append((tag, dict(attrs)))


root = Path(__file__).resolve().parents[1]
dist = root / "dist"
assert dist.is_dir(), "Run pnpm build first"
sitemap = ET.parse(dist / "sitemap.xml")
routes = {urlsplit(el.text).path for el in sitemap.iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")}
studies = []
panel_count = 0
for path in dist.rglob("index.html"):
    page = Page(path.read_text(encoding="utf-8"))
    if not any(tag == "study-explorer" for tag, _ in page.elements):
        continue
    route = "/" + path.parent.relative_to(dist).as_posix() + "/"
    assert route in routes, f"{route}: missing from sitemap"
    ids = [a["id"] for _, a in page.elements if "id" in a]
    assert len(ids) == len(set(ids)), f"{route}: duplicate IDs"
    panels = [a for _, a in page.elements if "data-explorer-panel" in a]
    links = [a for _, a in page.elements if "data-panel-link" in a]
    assert Counter(a["id"] for a in panels) == Counter(a["data-panel-link"] for a in links), f"{route}: unpaired panels/controls"
    for panel in panels:
        assert "hidden" not in panel, f"{route}: content inaccessible without JavaScript"
        assert panel.get("tabindex") == "-1", f"{route}: panel needs focus target"
        assert panel.get("aria-labelledby") in ids, f"{route}: missing accessible panel heading"
    for tag, attrs in page.elements:
        if "data-default-panel" in attrs:
            assert attrs["data-default-panel"] in ids, f"{route}: missing default panel"
        href = attrs.get("href", "")
        if href.startswith("#"):
            assert unquote(href[1:]) in ids, f"{route}: broken fragment {href}"
        if tag == "a" and href.startswith("/"):
            target = dist / unquote(urlsplit(href).path).lstrip("/")
            assert target.is_file() or (target / "index.html").is_file(), f"{route}: broken local link {href}"
        if tag == "img":
            assert "alt" in attrs, f"{route}: image missing alternative text"
            src = attrs.get("src", "")
            if src.startswith("/"):
                assert (dist / unquote(urlsplit(src).path).lstrip("/")).is_file(), f"{route}: missing image {src}"
        parts = urlsplit(href)
        segments = parts.path.strip("/").split("/")
        if parts.netloc == "github.com" and len(segments) >= 5 and segments[2] == "blob":
            assert re.fullmatch(r"[0-9a-f]{40}", segments[3]), f"{route}: source link is not pinned: {href}"
    studies.append(route)
    panel_count += len(panels)
assert studies, "No study pages found"
print(f"PASS: {len(studies)} studies, {panel_count} panels; source pins, accessible static content, controls, fragments, local links, assets and sitemap.")
