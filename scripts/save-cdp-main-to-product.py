#!/usr/bin/env python3
"""Extract MainContent HTML from a browser CDP Runtime.evaluate JSON dump."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

OUT = Path(__file__).resolve().parents[1] / "reference" / "shopify" / "products"


def sanitize(html: str) -> str:
    html = re.sub(r"\sdata-cursor-ref=\"[^\"]*\"", "", html)
    html = re.sub(r"\bsrc=\"//", 'src="https://', html)
    html = re.sub(r"\bhref=\"//", 'href="https://', html)
    html = re.sub(r"srcset=\"//", 'srcset="https://', html)
    html = re.sub(
        r'<script[^>]+src="[^"]+"[^>]*>\s*</script>\s*',
        "",
        html,
    )
    return html


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("handle", help="Product handle, e.g. cap")
    parser.add_argument("cdp_json", help="Path to CDP Runtime.evaluate JSON file")
    args = parser.parse_args()

    data = json.loads(Path(args.cdp_json).read_text(encoding="utf-8"))
    html = data.get("result", {}).get("value")
    if not isinstance(html, str):
        raise SystemExit("No string result.value in CDP JSON")

    html = sanitize(html)
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f"{args.handle}-main.html"
    path.write_text(html, encoding="utf-8")
    print(f"Wrote {path} ({len(html):,} bytes)", file=sys.stderr)


if __name__ == "__main__":
    main()