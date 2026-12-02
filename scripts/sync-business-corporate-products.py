#!/usr/bin/env python3
"""Rebuild product grid in business-corporate-main.html from Shopify products JSON."""

from __future__ import annotations

import html
import json
import re
import subprocess
import sys
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parents[1]
MAIN = ROOT / "reference" / "shopify" / "collections" / "business-corporate-main.html"
PRODUCTS_JSON = ROOT / "reference" / "shopify" / "collections" / "business-corporate.products.json"
MAP_PATH = ROOT / "src" / "data" / "catalog-image-map.json"
PUBLIC = ROOT / "public"

COLLECTION_ID = "319752372423"
SECTION = "template--28733762044103__product-grid"
WIDTHS = (70, 140, 165, 355, 450, 535, 710, 900, 1070, 1080)
SIZES = (
    "(max-width: 767px) calc((100vw - 38px) / 2),\n"
    "(max-width: 1023px) calc((100vw - 90px) / 3),\n"
    "(max-width: 1279px) calc((100vw - 120px) / 4),425px"
)

PROMO_IMAGE = "/catalog/corporate-boxes/01.jpg"

PROMO_TILE = f"""<div class="f-column image-column ip-bc-promo-tile"><a aria-label="Business Corporate" class="card-media--link focus-inset" href="/collections/business-corporate"><div class="card-media card-media--auto-height card-media--content-bottom-button card-media--extra-small relative overflow-hidden hover-wrapper color-scheme-inverse blocks-radius">
<div class="card-media__media-wrapper relative overflow-hidden block w-full h-full">
<picture class="card-media__media media-wrapper h-full" style="--aspect-ratio: 1/1;"><img alt="Business Corporate" class="motion-reduce absolute inset-0 w-full h-full hover-scale-up object-cover" decoding="async" loading="lazy" src="{PROMO_IMAGE}" srcset="{PROMO_IMAGE} 732w"/>
<div class="bg-overlay" style="--color-overlay-alpha: 10;"></div>
</picture>
</div><div class="card-media__content card-media__content--left content-overlay content-overlay--bottom-button">
<div class="card-media__content-wrapper rich-text rich-text--tight text-left md:text-left flex-1 flex flex-col items-start md:items-start"><span class="rich-text__subheading text-subheading"><span class="inline-flex">Business Corporate</span></span><div class="card-media__heading rich-text__heading h3">Business Corporate</div>
<div class="card-media__button rich-text__button flex-1 flex items-end"><span class="btn btn--primary"><span class="btn__text">Shop now</span></span></div>
</div>
</div></div></a>
</div>"""


def load_map() -> dict[str, str]:
    if not MAP_PATH.is_file():
        return {}
    return json.loads(MAP_PATH.read_text(encoding="utf-8"))


def lookup(map_: dict[str, str], filename: str) -> str | None:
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


def basename_from_cdn_url(url: str) -> str:
    path = urlparse(url.split("?", 1)[0]).path
    for marker in ("/files/", "/collections/"):
        if marker in path:
            return unquote(path.rsplit(marker, 1)[-1])
    return ""


def resolve_local_image(map_: dict[str, str], url: str) -> str:
    if url.startswith("/catalog/") and exists_public(url):
        return url
    name = basename_from_cdn_url(url)
    if not name:
        return ""
    local = lookup(map_, name)
    if local and exists_public(local):
        return local
    return ""


def local_srcset(public_path: str) -> str:
    if not public_path:
        return ""
    return ", ".join(f"{public_path} {w}w" for w in WIDTHS)


def card_for_product(product: dict, index: int, map_: dict[str, str]) -> str:
    pid = product["id"]
    title = html.escape(product["title"])
    raw_title = product["title"].replace("\\", "\\\\").replace('"', '\\"')
    handle = product["handle"]
    grid_id = f"{pid}-{SECTION}-{index}"
    images = product.get("images") or []
    if not images:
        return ""
    main = images[0]
    main_local = resolve_local_image(map_, main.get("src", ""))
    if not main_local:
        return ""

    main_set = html.escape(local_srcset(main_local), quote=True)
    main_src = html.escape(main_local, quote=True)
    eager = "eager" if index <= 4 else "lazy"
    fp = "high" if index <= 2 else "low"
    main_w = main.get("width", 1080)
    main_h = main.get("height", 1080)

    second_block = ""
    if len(images) > 1:
        second_local = resolve_local_image(map_, images[1].get("src", ""))
        if second_local:
            second_set = html.escape(local_srcset(second_local), quote=True)
            second_src = html.escape(second_local, quote=True)
            second_block = (
                f'<div class="media-wrapper product-card__image product-card__image--second inset-full hidden md:block" '
                f'style="--aspect-ratio: 1/1"><img alt="{title}" class="motion-reduce" height="{images[1].get("height", 1080)}" '
                f'is="image-lazy" loading="lazy" sizes="{SIZES}" src="{second_src}" srcset="{second_set}" '
                f'width="{images[1].get("width", 1080)}"/>\n</div>'
            )

    return f"""<div class="f-column product-column"><div class="product-card product-card-style-card color-scheme-2">
<div class="product-card__wrapper h-full">
<storefront-view-event aria-hidden="true" view-event-payload='{{"product":{{"id":{pid},"title":"{raw_title}","handle":"{handle}","selectedVariant":null}},"context":"collection","selectedOptions":[]}}' view-event-trigger="intersect"></storefront-view-event>
<div class="product-card__image-wrapper color-scheme-2 bg-none">
<a aria-hidden="true" aria-labelledby="CardLink-{grid_id}" href="/products/{handle}" tabindex="-1">
<motion-element class="block" data-motion="zoom-out-sm"><div class="media-wrapper product-card__image product-card__image--main" style="--aspect-ratio: 1/1"><img alt="{title}" class="motion-reduce" fetchpriority="{fp}" height="{main_h}" is="image-lazy" loading="{eager}" sizes="{SIZES}" src="{main_src}" srcset="{main_set}" width="{main_w}"/>
</div>{second_block}</motion-element>
</a><div class="product-card__badge"></div><compare-checkbox class="product-card__compare hidden">
<label class="flex items-center justify-center cursor-pointer" data-tooltip="left" for="CompareCheckbox-{SECTION}--{pid}">
<input class="js-compare-checkbox" data-product-id="{pid}" data-product-url="/products/{handle}" id="CompareCheckbox-{SECTION}--{pid}" name="product-compare" type="checkbox"/>
<span class="tooltip pointer-events-none">Compare</span>
</label>
</compare-checkbox></div>
<div class="product-card__info text-left"><h3 class="product-card__title text-pcard-title">
<a class="reversed-link block text-limit-2-lines" href="/products/{handle}" id="CardLink-{grid_id}">
<span class="reversed-link__text">{title}</span>
</a>
</h3></div>
<div class="product-card__list-actions hidden gap-3 flex-col"><a aria-labelledby="ViewDetails-{grid_id} CardLink-{grid_id}" class="btn btn--secondary" href="/products/{handle}" id="ViewDetails-{grid_id}">
<span class="btn__text flex gap-1 items-center">View details</span>
</a>
</div>
</div>
<quick-view-modal class="quick-view drawer--loading modal drawer" data-product-url="/products/{handle}" hidden="" id="QuickView-{pid}-{SECTION}">
<div aria-controls="QuickView-{pid}-{SECTION}" class="fixed-overlay"></div>
<div class="drawer__inner flex flex-col color-scheme-2">
<div class="drawer__header-title md:hidden">
<h3>Choose your option</h3>
</div>
<button aria-controls="QuickView-{pid}-{SECTION}" aria-label="Close" class="drawer__close-btn z-2" type="button">
<svg aria-hidden="true" class="icon icon-close icon--large icon--thick" fill="none" focusable="false" viewbox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
<path d="M18.75 5.13496L5.25 18.8544" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path>
<path d="M18.75 18.8544L5.25 5.13496" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"></path>
</svg>
</button>
<div class="loading__spinner drawer__loading-spinner">
<svg aria-hidden="true" class="spinner icon icon--extra-medium" focusable="false" viewbox="0 0 66 66" xmlns="http://www.w3.org/2000/svg">
<circle class="path" cx="33" cy="33" fill="none" r="30" stroke-width="4"></circle>
</svg>
</div>
<div class="drawer__body v-scrollable h-full quick-view__content"></div>
</div>
</quick-view-modal>
</div>
</div>"""


def patch_main(text: str, cards: str, count: int) -> str:
    text = text.replace("319478792391", COLLECTION_ID)
    text = re.sub(r'"productsCount":\d+', f'"productsCount":{count}', text)
    text = re.sub(r'data-products-count="\d+"', f'data-products-count="{count}"', text)
    text = re.sub(
        r'(<span class="reversed-link__text">Out of stock</span>\s*<span class="count">)\d+(</span>)',
        rf"\g<1>{count}\g<2>",
        text,
        count=1,
    )

    pattern = re.compile(
        r'(<div data-products-count="\d+" id="ProductGridContainer">'
        r'<div class="grid-list products-list[^"]*"[^>]* id="ProductsList"[^>]*>)'
        r".*?"
        r"(</div></div></div>\n</div>\n</div></div>)",
        re.DOTALL,
    )
    match = pattern.search(text)
    if not match:
        raise SystemExit("Product grid region not found")
    return pattern.sub(rf"\1{cards}\2", text, count=1)


def main() -> None:
    map_ = load_map()
    data = json.loads(PRODUCTS_JSON.read_text(encoding="utf-8"))
    products = data["products"]
    cards = PROMO_TILE + "".join(
        card_for_product(p, i, map_) for i, p in enumerate(products, start=1)
    )
    html_text = MAIN.read_text(encoding="utf-8")
    MAIN.write_text(patch_main(html_text, cards, len(products)), encoding="utf-8")

    apply_script = ROOT / "scripts" / "apply-local-catalog-to-mirror.py"
    subprocess.run(
        [sys.executable, str(apply_script), str(MAIN)],
        cwd=ROOT,
        check=False,
    )
    print(f"Patched {MAIN.name} with {len(products)} products (catalog images only)", flush=True)


if __name__ == "__main__":
    main()