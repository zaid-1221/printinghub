#!/usr/bin/env python3
"""Create product mirror HTML from collection cards (no Shopify HTTP)."""

from __future__ import annotations

import html
import json
import re
import sys
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
REFERENCE = ROOT / "reference" / "shopify"
COLLECTIONS = REFERENCE / "collections"
PRODUCTS = REFERENCE / "products"
MAP_PATH = ROOT / "src" / "data" / "catalog-image-map.json"
HANDLE_IMAGES_PATH = ROOT / "src" / "data" / "product-handle-images.json"
PUBLIC = ROOT / "public"

SHOPIFY_BASENAME_RE = re.compile(
    r"(?:https?:)?//printinghub\.pk/cdn/shop/(?:files|collections)/"
    r"([^\"'\s?&]+)",
    re.IGNORECASE,
)

STUB_MARKER = "<!-- ip-product-stub -->"
CARD_PAYLOAD_PATTERNS = [
    re.compile(
        r"view-event-payload='\{\"product\":\{\"id\":\d+,\"title\":\"([^\"]+)\",\"handle\":\"([^\"]+)\""
    ),
    re.compile(
        r'view-event-payload="\{&quot;product&quot;:\{&quot;id&quot;:\d+,&quot;title&quot;:&quot;([^&]+)&quot;,&quot;handle&quot;:&quot;([^&]+)&quot;'
    ),
]
IMG_RE = re.compile(
    r"product-card__image--main[\s\S]*?\bsrc=\"([^\"]+)\"",
    re.DOTALL,
)
HANDLE_RE = re.compile(r'(?:href|data-product-url)="/products/([^"?#]+)"')


def humanize(handle: str) -> str:
    return " ".join(w.capitalize() for w in handle.split("-"))


def load_map() -> dict[str, str]:
    if not MAP_PATH.is_file():
        return {}
    return json.loads(MAP_PATH.read_text(encoding="utf-8"))


def load_handle_images() -> dict[str, str]:
    if not HANDLE_IMAGES_PATH.is_file():
        return {}
    return json.loads(HANDLE_IMAGES_PATH.read_text(encoding="utf-8"))


def lookup_local(map_: dict[str, str], filename: str) -> str | None:
    decoded = unquote(filename)
    return (
        map_.get(filename)
        or map_.get(filename.lower())
        or map_.get(decoded)
        or map_.get(decoded.lower())
    )


def local_exists(public_path: str) -> bool:
    if not public_path or not public_path.startswith("/"):
        return False
    return (PUBLIC / public_path.lstrip("/")).is_file()


def normalize_image(url: str, map_: dict[str, str]) -> str:
    url = (
        html.unescape(url).replace("//", "https://", 1)
        if url.startswith("//")
        else html.unescape(url)
    )
    match = SHOPIFY_BASENAME_RE.search(url)
    if match:
        local = lookup_local(map_, match.group(1))
        if local and local_exists(local):
            return local
        return ""
    return url


def scan_cards(
    map_: dict[str, str], handle_images: dict[str, str]
) -> dict[str, tuple[str, str]]:
    cards: dict[str, tuple[str, str]] = {}
    paths = [REFERENCE / "main.html", *COLLECTIONS.glob("*-main.html")]
    for path in paths:
        if not path.is_file():
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        for pattern in CARD_PAYLOAD_PATTERNS:
            for match in pattern.finditer(text):
                title, handle = match.group(1), match.group(2)
                chunk = text[match.start() : match.start() + 5000]
                img_m = IMG_RE.search(chunk)
                image = normalize_image(img_m.group(1), map_) if img_m else ""
                if not image:
                    fallback = handle_images.get(handle, "")
                    if fallback and local_exists(fallback):
                        image = fallback
                prev = cards.get(handle)
                if prev is None or (image and not prev[1]):
                    cards[handle] = (title, image)
    return cards


def render_stub(handle: str, title: str, image: str) -> str:
    safe_title = html.escape(title)
    safe_handle = html.escape(handle)
    safe_image = html.escape(image)
    description = html.escape(
        f"Custom {title} from Printing Hub — premium print quality, file review before production, "
        "and delivery across Pakistan. Share your design on WhatsApp for pricing, MOQ, and lead time."
    )
    ship = html.escape(
        "We offer fast, eco-friendly shipping on all orders. Returns accepted within 14 days in "
        "original condition. Customer satisfaction is our priority—contact us for hassle-free support."
    )
    return f"""{STUB_MARKER}
<div id="shopify-section-stub-breadcrumbs" class="shopify-section">
<div class="section-breadcrumb page-width page-width--fixed section--padding" style="--section-padding-top: 20px;--section-padding-bottom: 20px;">
<nav class="breadcrumbs flex items-center justify-start" role="navigation" aria-label="breadcrumbs">
<a href="/" title="Home" class="reversed-link">Home</a><span aria-hidden="true" class="breadcrumbs--sep"></span>
<a href="/collections/all" class="reversed-link">Shop All</a><span aria-hidden="true" class="breadcrumbs--sep breadcrumbs--sep-last"></span>
<span class="breadcrumbs--last text-subtext">{safe_title}</span>
</nav>
</div>
</div>
<div id="shopify-section-stub-main" class="shopify-section">
<product-info id="MainProduct-stub" data-product-handle="{safe_handle}" data-product-title="{safe_title}" data-url="/products/{safe_handle}" class="section block section-main-product page-width section--padding use-color-scheme-in-container">
<div class="product flex flex-wrap product--large product--vertical-carousel product--media-has-1 theme-radius color-scheme-2">
<div class="product__media-wrapper block w-full relative">
<media-gallery class="product__media-gallery block relative" data-media-layout="vertical-carousel">
<div class="product__media-gallery-viewer blocks-radius">
<div class="product__media-item swiper-slide">
<div class="product__media-item-container relative flex overflow-hidden blocks-radius media-type-image" style="--aspect-ratio: 1.0;">
<div class="block product__media media-wrapper">
<img src="{safe_image}" alt="{safe_title}" width="1200" height="1200" loading="eager" class="product-card__image--main">
</div>
</div>
</div>
</div>
</media-gallery>
</div>
<div class="product__info-wrapper block w-full">
<div class="product__info-container sticky-element">
<div class="product__blocks accordion-parent">
<div class="product__block product__block--title" data-block-id="title"><h1 class="product__title h1">{safe_title}</h1></div>
<div class="product__block product__block--collapsible_tab" data-block-id="collapsible-row-1">
<details class="accordion-details" is="accordion-group">
<summary class="accordion-details__summary flex items-center justify-between"><h2 class="h4 inline-richtext">Product Description</h2></summary>
<div class="accordion-details__content rte text-subtext"><p>{description}</p></div>
</details>
</div>
<div class="product__block product__block--collapsible_tab" data-block-id="collapsible-row-3">
<details class="accordion-details" is="accordion-group">
<summary class="accordion-details__summary flex items-center justify-between"><h2 class="h4 inline-richtext">Shipping &amp; Return</h2></summary>
<div class="accordion-details__content rte text-subtext"><p>{ship}</p></div>
</details>
</div>
</div>
</div>
</div>
</div>
</product-info>
</div>
"""


def main() -> None:
    map_ = load_map()
    cards = scan_cards(map_, load_handle_images())
    referenced: set[str] = set()
    for path in REFERENCE.rglob("*.html"):
        referenced.update(
            HANDLE_RE.findall(path.read_text(encoding="utf-8", errors="replace"))
        )
    referenced.update(cards.keys())

    PRODUCTS.mkdir(parents=True, exist_ok=True)
    default_img = ""
    written = 0
    skipped = 0

    for handle in sorted(referenced):
        if not re.fullmatch(r"[a-z0-9][a-z0-9-]*", handle):
            continue
        out = PRODUCTS / f"{handle}-main.html"
        if out.is_file():
            head = out.read_text(encoding="utf-8", errors="replace")[:80]
            if STUB_MARKER not in head:
                skipped += 1
                continue
        meta = cards.get(handle)
        title = meta[0] if meta else humanize(handle)
        image = meta[1] if meta and meta[1] else default_img
        out.write_text(render_stub(handle, title, image), encoding="utf-8")
        written += 1

    print(f"Stubs written: {written}, full mirrors kept: {skipped}", file=sys.stderr)


if __name__ == "__main__":
    main()