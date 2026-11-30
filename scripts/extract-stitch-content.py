#!/usr/bin/env python3
"""Refresh reference/partials and src/content from reference/*.html Stitch exports."""

from __future__ import annotations

import re
from pathlib import Path

from bs4 import BeautifulSoup

REF = Path(__file__).resolve().parents[1] / "reference"
CONTENT = Path(__file__).resolve().parents[1] / "src" / "content"
PARTIALS = REF / "partials"

PAGES = {
    "home": "home.html",
    "business-corporate": "business-corporate.html",
    "luxury-business-cards": "luxury-business-cards.html",
    "cart": "cart.html",
    "quote": "quote.html",
    "about": "about.html",
    "pen": "pen.html",
    "notebook": "notebook.html",
}


def rewrite_links(html: str) -> str:
    rules = [
        (r'(<a[^>]*href=")[^"]*("[^>]*>\s*About Us\s*</a>)', r"\1/about\2"),
        (
            r'(<a[^>]*href=")[^"]*("[^>]*>\s*<span>Business Corporate</span>)',
            r"\1/collections/business-corporate\2",
        ),
        (r'(<a[^>]*href=")[^"]*("[^>]*>\s*Book an Appointment\s*</a>)', r"\1/quote\2"),
        (r'(<a[^>]*href=")[^"]*("[^>]*aria-label="Shopping Cart")', r"\1/cart\2"),
        (r'(<a[^>]*href=")[^"]*("[^>]*aria-label="InstaPrint Home")', r"\1/\2"),
        (r'(<a[^>]*href=")[^"]*("[^>]*>\s*Home\s*</a>)', r"\1/\2"),
    ]
    for pat, repl in rules:
        html = re.sub(pat, repl, html, flags=re.I)
    html = html.replace('href="#"', 'href="/"')
    html = re.sub(
        r"(Quick Links[\s\S]*?Business Corporate</a>)",
        lambda m: m.group(0).replace('href="/"', 'href="/collections/business-corporate"', 1),
        html,
        count=1,
    )
    html = re.sub(
        r"(Others[\s\S]*?About US</a>)",
        lambda m: m.group(0).replace('href="/"', 'href="/about"', 1),
        html,
        count=1,
    )
    return html


def extract_main(html: str) -> str:
    soup = BeautifulSoup(html, "html.parser")
    body = soup.body
    if not body:
        return html
    for tag in ("header", "footer"):
        el = body.find(tag)
        if el:
            el.decompose()
    for el in body.find_all("div", attrs={"data-purpose": "announcement-bar"}):
        el.decompose()
    main = body.find("main")
    if main:
        return "".join(str(child) for child in main.children)
    return "".join(str(child) for child in body.children)


def main() -> None:
    CONTENT.mkdir(parents=True, exist_ok=True)
    PARTIALS.mkdir(parents=True, exist_ok=True)

    home_html = (REF / "home.html").read_text()
    soup = BeautifulSoup(home_html, "html.parser")
    header, footer = soup.find("header"), soup.find("footer")
    if header:
        (PARTIALS / "header.html").write_text(rewrite_links(str(header)))
    if footer:
        (PARTIALS / "footer.html").write_text(rewrite_links(str(footer)))

    for slug, filename in PAGES.items():
        path = REF / filename
        if not path.exists():
            raise SystemExit(f"Missing reference file: {path}")
        main = rewrite_links(extract_main(path.read_text()))
        (CONTENT / f"{slug}.html").write_text(main)
        print(f"wrote {slug} ({len(main)} chars)")


if __name__ == "__main__":
    main()