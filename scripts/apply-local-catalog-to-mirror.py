#!/usr/bin/env python3
"""Rewrite mirrored HTML/CSS to local catalog images and /cdn/ theme assets."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "src" / "data" / "catalog-image-map.json"
PUBLIC = ROOT / "public"
MIRROR_ROOT = ROOT / "reference" / "shopify"
REPORT_PATH = ROOT / "reference" / "missing-catalog-images.json"

SHOPIFY_FILE_RE = re.compile(
    r"(?:https?:)?//printinghub\.pk/cdn/shop/(?:files|collections)/"
    r"([^\"'\s?&]+)(?:\?[^\"'\s]*)?",
    re.IGNORECASE,
)
LOCAL_CDN_SHOPIFY_FILE_RE = re.compile(
    r"/cdn/shop/(?:files|collections)/([^\"'\s?&]+)(?:\?[^\"'\s]*)?",
    re.IGNORECASE,
)
CDN_SHOPIFY_RE = re.compile(
    r"https://cdn\.shopify\.com/s/files/[^/]+/files/([^\"'\s?&]+)(?:\?[^\"'\s]*)?",
    re.IGNORECASE,
)
ORPHAN_SHOPIFY_IMG_RE = re.compile(r'\s(?:src|srcset)="\?[^"]*"', re.IGNORECASE)
JSON_SHOPIFY_FILE_RE = re.compile(
    r"https:\\/\\/printinghub\\.pk\\/cdn\\/shop\\/(?:files|collections)\\/"
    r"([^\\/?\"]+)(?:\\?[^\"]*)?",
    re.IGNORECASE,
)
CATALOG_QUERY_RE = re.compile(
    r"(/catalog/[a-z0-9./_-]+\.(?:jpe?g|png|gif|webp|svg))(\?[^\"'\s,]*)?",
    re.IGNORECASE,
)
REMOTE_CDN_RE = re.compile(
    r"(?:https?:)?/+/?printinghub\.pk/cdn/",
    re.IGNORECASE,
)


def load_map() -> dict[str, str]:
    if not MAP_PATH.is_file():
        return {}
    return json.loads(MAP_PATH.read_text(encoding="utf-8"))


def lookup(map_: dict[str, str], filename: str) -> str | None:
    from urllib.parse import unquote

    decoded = unquote(filename)
    return (
        map_.get(filename)
        or map_.get(filename.lower())
        or map_.get(decoded)
        or map_.get(decoded.lower())
    )


def exists_public(public_path: str) -> bool:
    if not public_path or not public_path.startswith("/"):
        return False
    return (PUBLIC / public_path.lstrip("/")).is_file()


def resolve_filename(map_: dict[str, str], filename: str) -> str:
    local = lookup(map_, filename)
    if local and exists_public(local):
        return local
    return ""


def repair_broken_json_ld_images(text: str) -> str:
    """Fix JSON-LD image/logo fields left broken by an older escaped-URL rewriter."""
    if (
        '"image":"\\u0026width' not in text
        and '"image":"\u0026width' not in text
        and '"logo": "\\u0026width' not in text
        and '"logo": "\u0026width' not in text
    ):
        return text
    if '"logo": "\\u0026width' in text or '"logo": "\u0026width' in text:
        text = re.sub(r'"logo": "[^"]*"', '"logo": "/printing-hub-logo.png"', text, count=1)
    if '"image":"\\u0026width' not in text and '"image":"\u0026width' not in text:
        return text
    hero = re.search(r'data-src="(/catalog/[^"]+)"', text)
    if not hero:
        hero = re.search(
            r'product__media-item-container[\s\S]*?<img src="(/catalog/[^"]+)"',
            text,
        )
    if not hero:
        return text
    local = hero.group(1)
    return re.sub(r'"image":"[^"]*"', f'"image":"{local}"', text, count=1)


def rewrite_text(text: str, map_: dict[str, str], missing: set[str]) -> str:
    def sub_shopify(match: re.Match[str]) -> str:
        filename = match.group(1)
        local = resolve_filename(map_, filename)
        if not local:
            missing.add(filename)
        return local

    out = SHOPIFY_FILE_RE.sub(sub_shopify, text)
    out = LOCAL_CDN_SHOPIFY_FILE_RE.sub(sub_shopify, out)
    out = CDN_SHOPIFY_RE.sub(sub_shopify, out)
    out = JSON_SHOPIFY_FILE_RE.sub(sub_shopify, out)
    out = ORPHAN_SHOPIFY_IMG_RE.sub("", out)
    out = CATALOG_QUERY_RE.sub(r"\1", out)
    out = REMOTE_CDN_RE.sub("/cdn/", out)
    return repair_broken_json_ld_images(out)


def collect_mirror_paths() -> list[Path]:
    if not MIRROR_ROOT.is_dir():
        return []
    content_dir = ROOT / "src" / "content"
    paths = sorted(MIRROR_ROOT.rglob("*.html"))
    css = MIRROR_ROOT / "color-schemes.css"
    if css.is_file():
        paths.append(css)
    if content_dir.is_dir():
        paths.extend(sorted(content_dir.glob("*.html")))
    return paths


def rewrite_path(path: Path, map_: dict[str, str], missing: set[str]) -> bool:
    original = path.read_text(encoding="utf-8", errors="replace")
    updated = rewrite_text(original, map_, missing)
    if updated != original:
        path.write_text(updated, encoding="utf-8")
        return True
    return False


def main() -> None:
    map_ = load_map()
    missing: set[str] = set()
    changed = 0

    if len(sys.argv) > 1:
        paths = [Path(p).resolve() for p in sys.argv[1:]]
    else:
        paths = collect_mirror_paths()

    for path in paths:
        if rewrite_path(path, map_, missing):
            changed += 1

    report = {
        "missing_shopify_basenames": sorted(missing),
        "count": len(missing),
    }
    REPORT_PATH.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(f"Updated {changed} mirror file(s)", file=sys.stderr)
    print(f"Missing catalog images: {len(missing)} (see {REPORT_PATH.relative_to(ROOT)})", file=sys.stderr)


if __name__ == "__main__":
    main()