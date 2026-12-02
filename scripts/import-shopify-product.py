#!/usr/bin/env python3
"""Mirror a Shopify product main (#MainContent) into reference/shopify/products/."""

from __future__ import annotations

import argparse
import os
import re
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "reference" / "shopify" / "products"
APPLY_CATALOG = ROOT / "scripts" / "apply-local-catalog-to-mirror.py"

SHOPIFY_STORE_HOST = os.environ.get("SHOPIFY_MIRROR_HOST", "printinghub.pk").strip()

USER_AGENT = (
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


def fetch_product_html(handle: str, retries: int = 4) -> str:
    url = f"https://{SHOPIFY_STORE_HOST}/products/{handle}"
    last_error: Exception | None = None
    for attempt in range(retries):
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        try:
            return urllib.request.urlopen(req, timeout=90).read().decode(
                "utf-8",
                errors="replace",
            )
        except Exception as exc:
            last_error = exc
            if attempt + 1 < retries:
                time.sleep(2.5 * (attempt + 1))
    raise last_error or RuntimeError(f"Fetch failed: {url}")


def write_product_main(handle: str, html: str) -> Path:
    soup = BeautifulSoup(html, "html.parser")
    main = soup.find("main", id="MainContent")
    if not main:
        raise ValueError("MainContent not found")

    inner = "".join(str(child) for child in main.children)
    inner = re.sub(r'\sdata-cursor-ref="[^"]*"', "", inner)
    inner = re.sub(r'\bsrc="//', 'src="https://', inner)
    inner = re.sub(r'\bhref="//', 'href="https://', inner)
    inner = re.sub(r'srcset="//', 'srcset="https://', inner)
    inner = re.sub(
        r'<script[^>]+src="[^"]+"[^>]*>\s*</script>\s*',
        "",
        inner,
    )

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{handle}-main.html"
    path.write_text(inner, encoding="utf-8")
    if APPLY_CATALOG.is_file():
        subprocess.run(
            [sys.executable, str(APPLY_CATALOG), str(path)],
            cwd=ROOT,
            check=False,
        )
    return path


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("handle", help="Product handle, e.g. shirt-1")
    args = parser.parse_args()
    try:
        html = fetch_product_html(args.handle)
        path = write_product_main(args.handle, html)
        print(f"Wrote {path} ({path.stat().st_size:,} bytes)", file=sys.stderr)
    except ValueError as exc:
        print(f"Parse failed ({args.handle}): {exc}", file=sys.stderr)
        raise SystemExit(1) from exc
    except Exception as exc:
        print(f"Fetch failed ({args.handle}): {exc}", file=sys.stderr)
        raise SystemExit(1) from exc


if __name__ == "__main__":
    main()