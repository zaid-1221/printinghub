#!/usr/bin/env python3
"""Pull homepage mirror HTML/CSS from https://printinghub.pk into reference/shopify/."""

from __future__ import annotations

import re
import sys
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

URL = "https://printinghub.pk/"
OUT = Path(__file__).resolve().parents[1] / "reference" / "shopify"


def absolutize(url: str) -> str:
    if url.startswith("//"):
        return "https:" + url
    if url.startswith("/"):
        return "https://printinghub.pk" + url
    return url


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    html = urllib.request.urlopen(URL, timeout=60).read().decode("utf-8", errors="replace")
    soup = BeautifulSoup(html, "html.parser")

    links: list[str] = []
    for tag in soup.find_all("link", rel="stylesheet"):
        href = tag.get("href")
        if not href or "t/23/assets" not in href:
            continue
        links.append(f'<link rel="stylesheet" href="{absolutize(href)}">')
    for tag in soup.find_all("link", rel="stylesheet"):
        href = tag.get("href", "")
        if "section-" in href or "component-" in href:
            line = f'<link rel="stylesheet" href="{absolutize(href)}">'
            if line not in links:
                links.append(line)
    (OUT / "styles.html").write_text("\n".join(sorted(set(links))), encoding="utf-8")

    best_style = ""
    for tag in soup.find_all("style"):
        text = tag.string or tag.get_text()
        if ".color-scheme-" in text and len(text) > len(best_style):
            best_style = text
    (OUT / "color-schemes.css").write_text(best_style, encoding="utf-8")

    header_parts = [str(el) for el in soup.select(".shopify-section-group-header-group")]
    (OUT / "header.html").write_text("\n".join(header_parts), encoding="utf-8")

    main = soup.find("main", id="MainContent")
    main_html = "".join(str(c) for c in main.children) if main else ""
    main_html = re.sub(r'\bsrc="(//[^"]+)"', r'src="https:\1"', main_html)
    (OUT / "main.html").write_text(main_html, encoding="utf-8")

    footer_parts = [str(el) for el in soup.select(".shopify-section-group-footer-group")]
    (OUT / "footer.html").write_text("\n".join(footer_parts), encoding="utf-8")

    scripts = sorted(
        {
            absolutize(m.group(1))
            for m in re.finditer(
                r'src="(//printinghub\.pk/cdn/shop/t/23/assets/[^"]+\.js[^"]*)"',
                html,
            )
        }
    )
    (OUT / "scripts.txt").write_text("\n".join(scripts), encoding="utf-8")

    print(f"Updated {OUT} ({len(main_html):,} bytes main)", file=sys.stderr)


if __name__ == "__main__":
    main()