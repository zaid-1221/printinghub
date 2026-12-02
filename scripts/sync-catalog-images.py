#!/usr/bin/env python3
"""Copy catalog images into public/ with short names and build CDN → local URL map."""

from __future__ import annotations

import csv
import json
import os
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_SRC = Path.home() / "Downloads" / "images"
SRC = Path(os.environ.get("CATALOG_IMAGE_SRC", str(DEFAULT_SRC)))
DEST = ROOT / "public" / "catalog"
MAP_OUT = ROOT / "src" / "data" / "catalog-image-map.json"

IMAGE_SUFFIXES = {".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"}

# Shopify icon filename → source path under Downloads/images (long name on disk there)
CATEGORY_ICON_SOURCES: dict[str, str] = {
    "pen.jpg": "pens/19_877c3e.jpg",
    "calendar.png": "calendars/1_9cc28954-0e21-442d-871c-edc0fbcc5d6e_a92850.jpg",
    "notebook.jpg": "notebooks/19_a1f05ac2-fc2d-4b9a-a65c-fe91031a35ad_9f202f.jpg",
    "brochure.jpg": "booklets/19_320d948b-b7dc-4864-ac61-51175b13f497_161d8f.jpg",
    "wallet.jpg": "wallets-and-card-holders/Wallet-01_1c5183.jpg",
    "usb.png": "usb-drives/USB-01_7e9f60.jpg",
    "tumbler.jpg": "bottles/19_efbb643f-b149-4df6-a090-2e6438c989eb_68bc9d.jpg",
    "cap_b26d842d-b937-45c7-8946-4d6ae58aba6d.jpg": "caps/19_92e20bc0-967f-4df7-8cdd-3ac1fa414619_7a42f8.jpg",
    "magnet_box.jpg": "magnet-boxes/1_9d6c6b5f-4fd2-44b7-890c-fc1805da3846_d79a9e.jpg",
    "shopping_bag.jpg": "shopping-bags/1_07a1acca-e9ba-4927-9245-8ac57f25e14a_be5d2a.jpg",
    "labels_2.jpg": "labels/1_b5bec4e9-1b11-410f-9309-946de8f07453_777b42.jpg",
    "flyers_b90d3a12-9df8-45e0-ab6f-43e92ddc603a.jpg": "flyers/1_5f4d1aab-7ab0-44f9-aa56-9a7d5589d759_fd64b3.jpg",
    "business-corporate.webp": "corporate-boxes/4_58ddfb90-5829-430d-914e-392911d743ab_6b04c6.jpg",
    "Envelopes.jpg": "envelopes/Envelopes_1_f2bd95.jpg",
    "printing-hub-logo.png": "__logo__",
}

HOME_BANNERS_SRC = ROOT / "assets" / "home-banners"

# Homepage hero cards (Shopify mirror filenames)
HOME_BANNER_ALIASES: dict[str, str] = {
    "Banner_7ea12c64-497e-4598-8418-fdd15dd4e125.jpg": "hero.jpg",
    "mobile_banner.jpg": "hero.jpg",
    "Banner_3_6cc1c6c5-5ab4-4d4c-a4c1-6245ebb7fc8b.jpg": "drinkware.jpg",
    "Banner_1_7b1f6e39-eb2a-4487-aa11-3b5ea7cbcff3.jpg": "merch.jpg",
    "Banner_2_4e69bd67-100e-41cb-9782-b595c1238b73.jpg": "business.jpg",
}

# Home sidebar “Top Categories” icons (Shopify file basenames → catalog path under public/)
HOME_SIDEBAR_CATEGORY_ICONS: dict[str, str] = {
    "13_f066cfef-3f4a-4fdf-b0d6-92de1661fb3f.jpg": "business-cards/04.jpg",
    "2_892bd508-71fa-4121-add3-2ab10831e114.jpg": "luxury-envelopes/01.jpg",
    "WhatsApp_Image_2025-09-02_at_2.38.22_PM.jpg": "stickers/01.jpg",
    "4_80c31bfa-e262-450f-aa35-0af907b695ca.jpg": "magnet-boxes/01.jpg",
    "5_023b2ce2-403c-466a-9d79-cd12ca258b75.jpg": "acrylic-wedding-cards/01.jpg",
    "16_c7cf5dd0-8de8-4636-a01f-de1e6b127148.jpg": "bid-boxes/07.jpg",
    "6_946472ac-680c-4c9c-a60a-c6b90a1b3819.jpg": "mugs/01.jpg",
    "8_3bac0704-3a63-4fd7-9ab0-4b576f50951c.jpg": "polaroid/01.jpg",
}


FileRegistry = dict[tuple[str, str], str]


def folder_key_from_csv(folder: str) -> str:
    return folder.strip().lower().replace("_", "-")


def shopify_basename(url: str) -> str:
    path = url.split("?")[0]
    if "/files/" not in path:
        return ""
    return path.rsplit("/files/", 1)[-1]


def short_filename(index: int, suffix: str) -> str:
    return f"{index:02d}{suffix.lower()}"


def copy_catalog_with_short_names() -> tuple[int, FileRegistry]:
    if not SRC.is_dir():
        raise SystemExit(f"Source images not found: {SRC}")

    if DEST.exists():
        shutil.rmtree(DEST)
    DEST.mkdir(parents=True)

    registry: FileRegistry = {}
    copied = 0

    for entry in sorted(SRC.iterdir()):
        if entry.name == "index.csv" or not entry.is_dir():
            continue

        folder = entry.name
        files = sorted(
            p
            for p in entry.iterdir()
            if p.is_file() and p.suffix.lower() in IMAGE_SUFFIXES
        )

        (DEST / folder).mkdir(parents=True, exist_ok=True)
        for index, src in enumerate(files, start=1):
            short = short_filename(index, src.suffix)
            dest = DEST / folder / short
            shutil.copy2(src, dest)
            registry[(folder, src.name)] = f"/catalog/{folder}/{short}"
            copied += 1

    return copied, registry


def lookup_registry(
    registry: FileRegistry, folder: str, filename: str
) -> str | None:
    direct = registry.get((folder, filename))
    if direct:
        return direct
    for (_dir_name, name), url in registry.items():
        if name == filename:
            return url
    return None


def install_home_banners() -> None:
    dest = DEST / "home"
    dest.mkdir(parents=True, exist_ok=True)
    if not HOME_BANNERS_SRC.is_dir():
        return
    for src in HOME_BANNERS_SRC.iterdir():
        if src.is_file() and src.suffix.lower() in IMAGE_SUFFIXES:
            shutil.copy2(src, dest / src.name)


def build_map(registry: FileRegistry) -> dict[str, str]:
    mapping: dict[str, str] = {}
    index_csv = SRC / "index.csv"

    if index_csv.is_file():
        with index_csv.open(newline="", encoding="utf-8") as f:
            reader = csv.DictReader(f)
            for row in reader:
                remote = shopify_basename(row.get("Image URL", ""))
                local_file = row.get("Image File", "").strip()
                folder = folder_key_from_csv(row.get("Folder", ""))
                if not remote or not local_file:
                    continue
                public = lookup_registry(registry, folder, local_file)
                if not public:
                    continue
                mapping[remote] = public
                mapping[remote.lower()] = public

    for alias, src_rel in CATEGORY_ICON_SOURCES.items():
        if src_rel == "__logo__":
            mapping[alias] = "/printing-hub-logo.png"
            mapping[alias.lower()] = "/printing-hub-logo.png"
            continue
        folder, name = src_rel.split("/", 1)
        public = registry.get((folder, name))
        if public:
            mapping[alias] = public
            mapping[alias.lower()] = public

    for remote, filename in HOME_BANNER_ALIASES.items():
        if filename.startswith("../"):
            rel = filename.removeprefix("../")
            if (DEST / rel).is_file():
                public = f"/catalog/{rel}"
                mapping[remote] = public
                mapping[remote.lower()] = public
            continue
        if (DEST / "home" / filename).is_file():
            public = f"/catalog/home/{filename}"
            mapping[remote] = public
            mapping[remote.lower()] = public

    for remote, rel in HOME_SIDEBAR_CATEGORY_ICONS.items():
        if (DEST / rel).is_file():
            public = f"/catalog/{rel}"
            mapping[remote] = public
            mapping[remote.lower()] = public

    return dict(sorted(mapping.items()))


def main() -> None:
    count, registry = copy_catalog_with_short_names()
    install_home_banners()
    mapping = build_map(registry)
    MAP_OUT.parent.mkdir(parents=True, exist_ok=True)
    MAP_OUT.write_text(json.dumps(mapping, indent=2) + "\n", encoding="utf-8")
    print(f"Synced {count} files (short names) to {DEST.relative_to(ROOT)}")
    print(f"Wrote {len(mapping)} URL keys to {MAP_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()