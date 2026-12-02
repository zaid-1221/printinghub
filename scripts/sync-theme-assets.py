#!/usr/bin/env python3
"""Mirror Shopify theme CSS/JS (not product photos) into public/cdn/shop/..."""

from __future__ import annotations

import re
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STYLES = ROOT / "reference" / "shopify" / "styles.html"
SCRIPTS = ROOT / "reference" / "shopify" / "scripts.txt"
PUBLIC_CDN = ROOT / "public" / "cdn" / "shop"

URL_RE = re.compile(
    r"https?://printinghub\.pk(/cdn/shop/[^\s\"'>?]+)(?:\?[^\s\"'>]*)?",
    re.IGNORECASE,
)
PROTO_REL_RE = re.compile(
    r"//printinghub\.pk(/cdn/shop/[^\s\"'>?]+)(?:\?[^\s\"'>]*)?",
    re.IGNORECASE,
)

CDN_HOST = "printinghub.pk"


def local_path_from_cdn(cdn_path: str) -> Path:
    # /cdn/shop/t/23/assets/foo.css → public/cdn/shop/t/23/assets/foo.css
    rel = cdn_path.lstrip("/")
    if rel.startswith("cdn/shop/"):
        rel = rel[len("cdn/shop/") :]
    return PUBLIC_CDN / rel


def public_url(cdn_path: str) -> str:
    return cdn_path.split("?")[0]


def download_asset(cdn_path: str) -> bool:
    dest = local_path_from_cdn(cdn_path)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.is_file() and dest.stat().st_size > 0:
        return True
    url = f"https://{CDN_HOST}{cdn_path.split('?')[0]}"
    req = urllib.request.Request(url, headers={"User-Agent": "PrintingHub-ThemeSync/1.0"})
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = resp.read()
    except (urllib.error.URLError, TimeoutError) as exc:
        print(f"  FAIL {url} ({exc})")
        return False
    if dest.suffix.lower() == ".css":
        text = data.decode("utf-8", errors="replace")
        text = re.sub(
            r"https?://printinghub\.pk(/cdn/)",
            r"\1",
            text,
            flags=re.IGNORECASE,
        )
        text = re.sub(
            r"//printinghub\.pk(/cdn/)",
            r"\1",
            text,
            flags=re.IGNORECASE,
        )
        dest.write_text(text, encoding="utf-8")
    else:
        dest.write_bytes(data)
    return True


def collect_urls(text: str) -> list[str]:
    paths: list[str] = []
    for pattern in (URL_RE, PROTO_REL_RE):
        for match in pattern.finditer(text):
            path = match.group(1).split("?")[0]
            if path not in paths:
                paths.append(path)
    return paths


def rewrite_refs(text: str) -> str:
    def repl_absolute(match: re.Match[str]) -> str:
        return public_url(match.group(1))

    def repl_proto(match: re.Match[str]) -> str:
        return public_url(match.group(1))

    text = URL_RE.sub(repl_absolute, text)
    text = PROTO_REL_RE.sub(repl_proto, text)
    return text


def main() -> None:
    styles_text = STYLES.read_text(encoding="utf-8")
    scripts_text = SCRIPTS.read_text(encoding="utf-8")
    urls = collect_urls(styles_text) + collect_urls(scripts_text)
    urls = list(dict.fromkeys(urls))
    print(f"Theme assets to sync: {len(urls)}")
    ok = 0
    for cdn_path in urls:
        if download_asset(cdn_path):
            ok += 1
            print(f"  OK {cdn_path}")
    STYLES.write_text(rewrite_refs(styles_text), encoding="utf-8")
    SCRIPTS.write_text(rewrite_refs(scripts_text), encoding="utf-8")
    print(f"Synced {ok}/{len(urls)} files under {PUBLIC_CDN.relative_to(ROOT)}")
    print("Updated styles.html and scripts.txt to same-origin /cdn/shop/...")


if __name__ == "__main__":
    main()