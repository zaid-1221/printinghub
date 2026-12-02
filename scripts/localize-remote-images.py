#!/usr/bin/env python3
"""Rewrite mirrors to ``public/catalog`` images only.

By default does **not** download Shopify product files remotely; use your
``sync-catalog-images.py`` map and ``apply-local-catalog-to-mirror.py``.
Pass ``--download-missing`` to fetch unmapped basenames into ``catalog/shopify-files/``.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import mimetypes
import os
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MAP_PATH = ROOT / "src" / "data" / "catalog-image-map.json"
SHOPIFY_MIRROR_DIR = ROOT / "public" / "catalog" / "shopify-files"
CONTENT_IMG_DIR = ROOT / "public" / "content"
CONTENT_DIR = ROOT / "src" / "content"
SCAN_DIRS = [
    ROOT / "reference" / "shopify" / "products",
    ROOT / "reference" / "shopify" / "collections",
    CONTENT_DIR,
]

SHOPIFY_FILE_RE = re.compile(
    r"(?:https?:)?//printinghub\.pk/cdn/shop/(?:files|collections)/"
    r"([^\"'\s?&]+)",
    re.IGNORECASE,
)
CDN_SHOPIFY_RE = re.compile(
    r"https://cdn\.shopify\.com/s/files/[^/]+/files/([^\"'\s?&]+)",
    re.IGNORECASE,
)
HTTP_URL_RE = re.compile(r"https://[^\s\"')]+", re.IGNORECASE)

CDN_HOST = os.environ.get("SHOPIFY_MIRROR_HOST", "printinghub.pk").strip()

# Stitch marketing pages: use existing catalog icons where they match business-corporate CDN names.
KNOWN_SHOPIFY_ALIASES: dict[str, str] = {
    "1_db4abb21-dbbd-4227-a47a-2e737ad1cebf.jpg": "/catalog/business-cards/04.jpg",
    "3_1b8306bf-f147-4bd1-b285-33a4d13668c7.jpg": "/catalog/luxury-envelopes/01.jpg",
    "6_946472ac-680c-4c9c-a60a-c6b90a1b3819.jpg": "/catalog/mugs/01.jpg",
    "7_1c76549f-2c67-4dc9-aab5-876ec888af69.jpg": "/catalog/keychains/01.jpg",
    "1_44d8114e-7be5-40ac-b276-d56089d7ab26.jpg": "/catalog/paper-bags/01.jpg",
    "WhatsApp_Image_2025-09-02_at_2.38.22_PM.jpg": "/catalog/stickers/01.jpg",
    "bottle_banner_34af1b55-db04-4f1e-ad59-770c214b91b7.jpg": "/catalog/bottles/01.jpg",
    "keychains_9e5612ec-aeb0-485c-8b32-87d4aad45249.webp": "/catalog/keychains/01.jpg",
}


def load_map() -> dict[str, str]:
    if MAP_PATH.is_file():
        return json.loads(MAP_PATH.read_text(encoding="utf-8"))
    return {}


def save_map(mapping: dict[str, str]) -> None:
    MAP_PATH.write_text(
        json.dumps(dict(sorted(mapping.items())), indent=2) + "\n",
        encoding="utf-8",
    )


def safe_name(filename: str) -> str:
    return re.sub(r"[^a-zA-Z0-9._-]", "_", filename)


def download(url: str, dest: Path) -> bool:
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file() and dest.stat().st_size > 0:
        return True
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "PrintingHub-ImageSync/1.0"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()
            ctype = resp.headers.get("Content-Type", "")
    except (urllib.error.URLError, TimeoutError) as exc:
        print(f"  FAIL {url[:80]}... ({exc})")
        return False
    if not data:
        print(f"  EMPTY {url[:80]}...")
        return False
    suffix = dest.suffix.lower()
    if not suffix or suffix == ".":
        ext = mimetypes.guess_extension(ctype.split(";")[0].strip()) or ".jpg"
        dest = dest.with_suffix(ext)
    dest.write_bytes(data)
    return True


def shopify_url(filename: str) -> str:
    quoted = urllib.request.quote(filename, safe="")
    return f"https://{CDN_HOST}/cdn/shop/files/{quoted}"


def collect_shopify_basenames() -> set[str]:
    names: set[str] = set()
    for base in SCAN_DIRS:
        if not base.is_dir():
            continue
        for path in base.rglob("*.html"):
            text = path.read_text(encoding="utf-8", errors="replace")
            for pattern in (SHOPIFY_FILE_RE, CDN_SHOPIFY_RE):
                for match in pattern.finditer(text):
                    names.add(match.group(1))
    return names


def collect_content_http_urls() -> set[str]:
    urls: set[str] = set()
    if not CONTENT_DIR.is_dir():
        return urls
    for path in CONTENT_DIR.glob("*.html"):
        text = path.read_text(encoding="utf-8", errors="replace")
        for match in HTTP_URL_RE.finditer(text):
            url = match.group(0).rstrip("\\")
            if "googleusercontent.com" in url or "printinghub.pk" in url:
                urls.add(url)
    return urls


def url_slug(url: str) -> str:
    digest = hashlib.sha256(url.encode()).hexdigest()[:20]
    path_part = url.split("?")[0]
    if "." in path_part.rsplit("/", 1)[-1]:
        ext = "." + path_part.rsplit(".", 1)[-1].lower()[:5]
        if ext not in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"}:
            ext = ".jpg"
    else:
        ext = ".jpg"
    return f"{digest}{ext}"


def ensure_shopify_local(filename: str, mapping: dict[str, str]) -> str | None:
    key = filename
    lower = filename.lower()
    if mapping.get(key) or mapping.get(lower):
        return mapping.get(key) or mapping.get(lower)
    if key in KNOWN_SHOPIFY_ALIASES:
        public = KNOWN_SHOPIFY_ALIASES[key]
        mapping[key] = public
        mapping[lower] = public
        return public

    dest = SHOPIFY_MIRROR_DIR / safe_name(filename)
    public = f"/catalog/shopify-files/{dest.name}"
    if download(shopify_url(filename), dest):
        mapping[key] = public
        mapping[lower] = public
        return public
    return None


def localize_content_html(url_to_local: dict[str, str]) -> int:
    changed_files = 0
    for path in CONTENT_DIR.glob("*.html"):
        text = path.read_text(encoding="utf-8")
        new = text
        for remote, local in sorted(url_to_local.items(), key=lambda x: -len(x[0])):
            new = new.replace(remote, local)
            amp = remote.replace("&", "&amp;")
            if amp != remote:
                new = new.replace(amp, local)
        if new != text:
            path.write_text(new, encoding="utf-8")
            changed_files += 1
    return changed_files


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--download-missing",
        action="store_true",
        help="Download unmapped Shopify basenames into public/catalog/shopify-files/",
    )
    args = parser.parse_args()

    mapping = load_map()
    shopify_names = collect_shopify_basenames()
    unmapped = [
        n
        for n in sorted(shopify_names)
        if not (mapping.get(n) or mapping.get(n.lower()) or n in KNOWN_SHOPIFY_ALIASES)
    ]
    print(f"Shopify basenames in mirror: {len(shopify_names)} ({len(unmapped)} not in map)")

    if args.download_missing:
        downloaded = 0
        for name in unmapped:
            if ensure_shopify_local(name, mapping):
                downloaded += 1
                print(f"  downloaded: {name}")
        print(f"Downloaded {downloaded} file(s)")

    for name, public in KNOWN_SHOPIFY_ALIASES.items():
        if name in shopify_names:
            mapping[name] = public
            mapping[name.lower()] = public

    save_map(mapping)
    print(f"Catalog map keys: {len(mapping)}")

    apply_script = ROOT / "scripts" / "apply-local-catalog-to-mirror.py"
    if apply_script.is_file():
        subprocess.run([sys.executable, str(apply_script)], cwd=ROOT, check=False)

    content_urls = collect_content_http_urls()
    # Remaining legacy Shopify URLs in content resolve via map; fetch Google Stitch assets locally.
    url_to_local: dict[str, str] = {}
    for url in sorted(content_urls):
        if "printinghub.pk" in url:
            m = SHOPIFY_FILE_RE.search(url) or CDN_SHOPIFY_RE.search(url)
            if m:
                local = mapping.get(m.group(1)) or mapping.get(m.group(1).lower())
                if local:
                    url_to_local[url] = local
            continue
        if "googleusercontent.com" not in url:
            continue
        slug = url_slug(url)
        dest = CONTENT_IMG_DIR / slug
        public = f"/content/{slug}"
        if download(url, dest):
            url_to_local[url] = public
            print(f"  content: {slug}")

    files = localize_content_html(url_to_local)
    print(f"Rewrote {files} content HTML file(s), {len(url_to_local)} URL replacements")


if __name__ == "__main__":
    main()