"""সাইটম্যাপ, robots.txt ও অফলাইন সার্চ ইনডেক্স তৈরি।

চালানো: python assets/build_seo.py
"""
import json
import re
import sys
from html import unescape
from html.parser import HTMLParser
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_common import ROOT_NAV, DRAWER_NAV

ROOT = Path(__file__).resolve().parent.parent
BASE = "https://2zakir2.github.io/personal-website/"


class TextExtractor(HTMLParser):
    SKIP = {"script", "style", "svg", "noscript"}

    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = 0
        self.title = ""
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if tag in self.SKIP:
            self.skip += 1
        if tag == "title":
            self.in_title = True
        for k in ("data-bn", "data-en", "data-bn-ph", "data-en-ph", "alt", "content"):
            v = d.get(k)
            if v and k in ("data-bn", "data-en", "alt"):
                self.parts.append(v)

    def handle_endtag(self, tag):
        if tag in self.SKIP and self.skip:
            self.skip -= 1
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        s = data.strip()
        if not s:
            return
        if self.in_title:
            self.title += s
        if not self.skip:
            self.parts.append(s)


def page_info(path):
    raw = path.read_text(encoding="utf-8")
    p = TextExtractor()
    p.feed(raw)
    text = re.sub(r"\s+", " ", unescape(" ".join(p.parts))).strip()
    title = p.title or path.stem
    return title, text[:900]


def all_pages():
    out = []
    for f in sorted(ROOT.rglob("*.html")):
        if ".git" in f.parts or "assets" in f.parts:
            continue
        out.append(f.relative_to(ROOT).as_posix())
    return out


def build_sitemap(pages):
    urls = []
    for rel in pages:
        loc = BASE if rel == "index.html" else BASE + rel
        urls.append(f"  <url>\n    <loc>{xml_escape(loc)}</loc>\n    <changefreq>weekly</changefreq>\n    <priority>{'1.0' if rel == 'index.html' else '0.8'}</priority>\n  </url>")
    xml = ('<?xml version="1.0" encoding="UTF-8"?>\n'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
           + "\n".join(urls) + "\n</urlset>\n")
    (ROOT / "sitemap.xml").write_text(xml, encoding="utf-8")
    (ROOT / "robots.txt").write_text(
        "User-agent: *\nAllow: /\n\nSitemap: " + BASE + "sitemap.xml\n", encoding="utf-8")
    print(f"Sitemap: {len(pages)} URLs")


def build_search_index(pages):
    nav_text = " ".join(u + " " + bn + " " + en for u, _, bn, en in ROOT_NAV + DRAWER_NAV)
    entries = []
    for rel in pages:
        title, text = page_info(ROOT / rel)
        entries.append({"url": rel, "title": title, "text": text, "tags": nav_text[:300]})
    out = ROOT / "assets" / "data" / "search-index.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(entries, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Search index: {len(entries)} entries, {out.stat().st_size:,} bytes")


if __name__ == "__main__":
    pages = all_pages()
    build_sitemap(pages)
    build_search_index(pages)
