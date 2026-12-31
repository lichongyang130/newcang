#!/usr/bin/env python3
"""Validate Meadow Grove raw images, game PNGs, manifest and preview page."""
import json
import re
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
CANVAS = 512


def main() -> int:
    errors = []

    def check(condition, message):
        if not condition:
            errors.append(message)

    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    assets = manifest["assets"]
    ids = [asset["id"] for asset in assets]
    id_set = set(ids)
    check(len(ids) == len(id_set), "manifest contains duplicate IDs")

    raw_paths = list((ROOT / "raw").glob("*.png")) + list((ROOT / "raw").glob("*.webp"))
    raw_ids = [path.stem for path in raw_paths]
    check(len(raw_ids) == len(set(raw_ids)), "raw contains duplicate IDs across PNG/WebP")
    check(set(raw_ids) == id_set, "raw and manifest IDs do not match")

    png_ids = {path.stem for path in (ROOT / "png").glob("*.png")}
    check(png_ids == id_set, "processed PNG and manifest IDs do not match")

    for path in raw_paths:
        with Image.open(path) as image:
            check(image.size == (1024, 1024), f"raw size is not 1024x1024: {path.name}")

    for asset in assets:
        asset_id = asset["id"]
        expected_anchor = [256, 256] if asset_id.startswith("ui_") else [256, 471]
        check(asset["anchor"] == expected_anchor, f"wrong anchor: {asset_id}")
        check(asset["category"] != "other", f"uncategorized asset: {asset_id}")
        path = ROOT / asset["file"]
        with Image.open(path) as image:
            check(image.size == (CANVAS, CANVAS), f"wrong canvas: {asset_id}")
            check(image.mode == "RGBA", f"not RGBA: {asset_id}")
            if image.mode == "RGBA":
                check(image.getchannel("A").getbbox() is not None, f"empty alpha: {asset_id}")
                corners = [(0, 0), (511, 0), (0, 511), (511, 511)]
                check(all(image.getpixel(point)[3] == 0 for point in corners),
                      f"opaque canvas corner: {asset_id}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    page_ids = re.findall(r'\{ id: "([^"]+)"', html)
    check(len(page_ids) == len(set(page_ids)), "preview page contains duplicate IDs")
    check(set(page_ids) == id_set, "preview page and manifest IDs do not match")
    check(f"共 {len(ids)} 件" in html, "preview page asset count is stale")
    check((ROOT / "preview.png").is_file(), "preview.png is missing")

    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        return 1

    print(f"OK: {len(ids)} assets validated")
    print("Categories:", dict(Counter(asset["category"] for asset in assets)))
    return 0


if __name__ == "__main__":
    sys.exit(main())
