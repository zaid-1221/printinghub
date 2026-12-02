#!/usr/bin/env python3
"""Import missing product mirrors referenced in reference/shopify HTML."""

from __future__ import annotations

import argparse
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "reference" / "shopify"
PRODUCTS_DIR = REFERENCE / "products"
IMPORT_ONE = Path(__file__).resolve().parent / "import-shopify-product.py"

HANDLE_RE = re.compile(r'(?:href|data-product-url)="/products/([^"?#]+)"')


def collect_handles() -> list[str]:
    handles: set[str] = set()
    for path in REFERENCE.rglob("*.html"):
        handles.update(
            HANDLE_RE.findall(path.read_text(encoding="utf-8", errors="replace"))
        )
    return sorted(handles)


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--delay",
        type=float,
        default=1.2,
        help="Seconds between HTTP requests (rate-limit friendly)",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=0,
        help="Max products to import this run (0 = all missing)",
    )
    parser.add_argument(
        "--force",
        action="store_true",
        help="Re-download even if mirror file already exists",
    )
    args = parser.parse_args()

    handles = collect_handles()
    missing = [
        h
        for h in handles
        if args.force or not (PRODUCTS_DIR / f"{h}-main.html").is_file()
    ]
    if args.limit > 0:
        missing = missing[: args.limit]

    print(
        f"Handles referenced: {len(handles)} | to import: {len(missing)}",
        file=sys.stderr,
    )

    ok = 0
    failed: list[str] = []
    for i, handle in enumerate(missing, start=1):
        print(f"[{i}/{len(missing)}] {handle} …", file=sys.stderr, flush=True)
        result = subprocess.run(
            [sys.executable, str(IMPORT_ONE), handle],
            capture_output=True,
            text=True,
        )
        if result.returncode == 0:
            detail = (result.stderr or result.stdout).strip().splitlines()
            if detail:
                print(f"  {detail[-1]}", file=sys.stderr)
            ok += 1
        else:
            msg = (result.stderr or result.stdout).strip().splitlines()
            print(f"  FAIL: {msg[-1] if msg else result.returncode}", file=sys.stderr)
            failed.append(handle)
        if i < len(missing) and args.delay > 0:
            time.sleep(args.delay)

    print(f"Done: {ok} imported, {len(failed)} failed", file=sys.stderr)
    if failed:
        print("Failed handles:", ", ".join(failed[:20]), file=sys.stderr)
        if len(failed) > 20:
            print(f"… and {len(failed) - 20} more", file=sys.stderr)
        raise SystemExit(1)


if __name__ == "__main__":
    main()