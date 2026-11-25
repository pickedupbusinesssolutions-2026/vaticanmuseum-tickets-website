"""Build search-index.json for the header / site search.

Run from the project root after adding or editing articles:
    python tools/build_search_index.py

Indexes every */index.html page that uses the shared site header
(skips content_sources/, scratch/, tools/ and the search page itself).
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"content_sources", "scratch", "tools", "search", ".git", "images", "css", "js"}
SECTION_LABELS = {
    "": "Home",
    "tours": "Tours",
    "tickets-tours": "Tickets & Tours",
    "tickets": "Tickets",
    "plan-your-visit": "Plan Your Visit",
    "what-to-see": "What to See",
    "blog": "Blog",
    "guides": "Guides",
    "attractions": "Attractions",
    "about-us": "About",
    "contact-us": "Contact",
}
BODY_CHARS = 1200


def strip_tags(s: str) -> str:
    s = re.sub(r"<(script|style|noscript|svg)\b.*?</\1>", " ", s, flags=re.S | re.I)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", html.unescape(s)).strip()


def first(pattern: str, text: str) -> str:
    m = re.search(pattern, text, flags=re.S | re.I)
    return strip_tags(m.group(1)) if m else ""


def build():
    entries = []
    seen = set()
    for f in sorted(ROOT.rglob("index.html")):
        rel = f.relative_to(ROOT)
        if rel.parts[0] in SKIP_DIRS:
            continue
        src = f.read_text(encoding="utf-8", errors="ignore")
        if 'class="site-header"' not in src:
            continue  # legacy pages without the shared layout
        if re.search(r'<meta name="robots" content="[^"]*noindex', src, re.I):
            continue

        url = "/".join(rel.parts[:-1])
        url = url + "/" if url else ""
        # Duplicate copies of an article point their canonical at one URL:
        # index each article once, under its canonical address.
        canon = re.search(r'<link rel="canonical" href="https?://[^/"]+/([^"]*)"', src)
        if canon:
            url = canon.group(1)
        if url in seen:
            continue
        seen.add(url)
        title = first(r"<h1[^>]*>(.*?)</h1>", src) or first(r"<title>(.*?)</title>", src)
        desc = html.unescape(
            (re.search(r'<meta name="description" content="([^"]*)"', src) or [None, ""])[1]
        )
        main = re.search(r"<main\b[^>]*>(.*?)</main>", src, re.S | re.I)
        body_html = main.group(1) if main else src
        headings = [strip_tags(h) for h in re.findall(r"<h[23][^>]*>(.*?)</h[23]>", body_html, re.S | re.I)]
        headings = [h for h in dict.fromkeys(headings) if h][:25]
        body = strip_tags(body_html)[:BODY_CHARS]
        section = url.split("/")[0] if "/" in url else ""

        entries.append({
            "u": url,
            "t": title,
            "d": desc,
            "s": SECTION_LABELS.get(section, section.replace("-", " ").title()),
            "h": " | ".join(headings),
            "b": body,
        })

    out = ROOT / "search-index.json"
    out.write_text(json.dumps(entries, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Indexed {len(entries)} pages -> {out.name} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    build()
