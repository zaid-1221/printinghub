#!/usr/bin/env python3
"""Resize and recompress files under public/catalog; optional WebP siblings for faster delivery."""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "public" / "catalog"

RASTER_SUFFIXES = {".jpg", ".jpeg", ".png", ".webp"}


@dataclass
class Stats:
    scanned: int = 0
    skipped: int = 0
    updated: int = 0
    webp_written: int = 0
    bytes_before: int = 0
    bytes_after: int = 0


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--max-dimension",
        type=int,
        default=int(__import__("os").environ.get("CATALOG_OPTIMIZE_MAX_DIM", "1600")),
        help="Longest edge in pixels (default 1600)",
    )
    parser.add_argument("--jpeg-quality", type=int, default=82)
    parser.add_argument("--webp-quality", type=int, default=80)
    parser.add_argument(
        "--min-kb",
        type=int,
        default=12,
        help="Skip files smaller than this (already tiny)",
    )
    parser.add_argument(
        "--no-webp",
        action="store_true",
        help="Do not write .webp siblings",
    )
    parser.add_argument("--dry-run", action="store_true")
    return parser.parse_args()


def resized_dims(w: int, h: int, max_dim: int) -> tuple[int, int] | None:
    longest = max(w, h)
    if longest <= max_dim:
        return None
    scale = max_dim / longest
    return max(1, int(w * scale + 0.5)), max(1, int(h * scale + 0.5))


def save_jpeg(im: Image.Image, path: Path, quality: int) -> None:
    rgb = im.convert("RGB")
    rgb.save(
        path,
        format="JPEG",
        quality=quality,
        optimize=True,
        progressive=True,
    )


def save_png(im: Image.Image, path: Path) -> None:
    im.save(path, format="PNG", optimize=True)


def save_webp(im: Image.Image, path: Path, quality: int) -> int:
    if im.mode not in ("RGB", "RGBA"):
        im = im.convert("RGBA" if "A" in im.getbands() else "RGB")
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, format="WEBP", quality=quality, method=6)
    return path.stat().st_size


def process_file(
    path: Path,
    *,
    max_dim: int,
    jpeg_quality: int,
    webp_quality: int,
    min_bytes: int,
    write_webp: bool,
    dry_run: bool,
    stats: Stats,
) -> None:
    if path.suffix.lower() not in RASTER_SUFFIXES or path.suffix.lower() == ".webp":
        return

    stats.scanned += 1
    before = path.stat().st_size
    if before < min_bytes:
        stats.skipped += 1
        stats.bytes_before += before
        stats.bytes_after += before
        return

    stats.bytes_before += before

    try:
        with Image.open(path) as im:
            im.load()
            new_dims = resized_dims(im.width, im.height, max_dim)
            work = im
            if new_dims:
                work = im.resize(new_dims, Image.Resampling.LANCZOS)

            suffix = path.suffix.lower()
            if suffix in {".jpg", ".jpeg"}:
                if dry_run:
                    after = before
                else:
                    save_jpeg(work, path, jpeg_quality)
                    after = path.stat().st_size
            elif suffix == ".png":
                if dry_run:
                    after = before
                else:
                    save_png(work, path)
                    after = path.stat().st_size
            else:
                after = before

            stats.bytes_after += after
            if not dry_run and (after < before or new_dims):
                stats.updated += 1

            if write_webp and not dry_run:
                webp_path = path.with_suffix(".webp")
                webp_size = save_webp(work, webp_path, webp_quality)
                if webp_size < after * 0.95:
                    stats.webp_written += 1
                elif webp_path.exists():
                    webp_path.unlink()
    except OSError as err:
        print(f"skip {path.relative_to(CATALOG)}: {err}", file=sys.stderr)
        stats.skipped += 1
        stats.bytes_after += before


def main() -> int:
    args = parse_args()
    if not CATALOG.is_dir():
        print(f"Missing {CATALOG}", file=sys.stderr)
        return 1

    stats = Stats()
    min_bytes = args.min_kb * 1024
    files = sorted(
        p
        for p in CATALOG.rglob("*")
        if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png"}
    )

    for path in files:
        process_file(
            path,
            max_dim=args.max_dimension,
            jpeg_quality=args.jpeg_quality,
            webp_quality=args.webp_quality,
            min_bytes=min_bytes,
            write_webp=not args.no_webp,
            dry_run=args.dry_run,
            stats=stats,
        )

    saved = stats.bytes_before - stats.bytes_after
    pct = (saved / stats.bytes_before * 100) if stats.bytes_before else 0
    mode = "dry-run" if args.dry_run else "done"
    print(
        f"[{mode}] scanned={stats.scanned} updated={stats.updated} "
        f"webp={stats.webp_written} skipped={stats.skipped} "
        f"saved={saved / 1_048_576:.1f} MiB ({pct:.1f}%)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())