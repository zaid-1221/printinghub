#!/usr/bin/env python3
"""Mirror a Shopify collection main (#MainContent) into reference/shopify/collections/."""

from __future__ import annotations

import argparse
import re
import sys
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

OUT = Path(__file__).resolve().parents[1] / "reference" / "shopify" / "collections"


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("handle", help="Collection handle, e.g. pen")
    parser.add_argument(
        "--base-url",
        default="https://printinghub.pk",
        help="Shopify storefront host (default: printinghub.pk)",
    )
    args = parser.parse_args()
    base = args.base_url.rstrip("/")
    url = f"{base}/collections/{args.handle}"
    try:
        html = urllib.request.urlopen(url, timeout=60).read().decode(
            "utf-8",
            errors="replace",
        )
    except Exception as exc:
        print(f"Fetch failed ({url}): {exc}", file=sys.stderr)
        raise SystemExit(1) from exc

    soup = BeautifulSoup(html, "html.parser")
    main = soup.find("main", id="MainContent")
    if not main:
        raise SystemExit("MainContent not found")

    inner = "".join(str(child) for child in main.children)
    inner = re.sub(r"\sdata-cursor-ref=\"[^\"]*\"", "", inner)
    inner = re.sub(r"\bsrc=\"//", 'src="https://', inner)
    inner = re.sub(r"\bhref=\"//", 'href="https://', inner)
    inner = re.sub(r"srcset=\"//", 'srcset="https://', inner)
    inner = re.sub(
        r'<script[^>]+src="[^"]+"[^>]*>\s*</script>\s*',
        "",
        inner,
    )

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{args.handle}-main.html"
    path.write_text(inner, encoding="utf-8")
    print(f"Wrote {path} ({len(inner):,} bytes)", file=sys.stderr)


if __name__ == "__main__":
    main()