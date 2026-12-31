#!/usr/bin/env python3
"""Export selected Meadow Grove PNGs to a grid atlas and JSON metadata.

Example:
    .venv/bin/python farm-assets/tools/export_atlas.py
    .venv/bin/python farm-assets/tools/export_atlas.py --ids barn ui_coin --cell-size 128
"""
import argparse
import json
import math
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ids", nargs="+", help="Asset IDs to export; defaults to all")
    parser.add_argument("--output-dir", type=Path, default=ROOT / "atlas")
    parser.add_argument("--cell-size", type=int, default=512)
    parser.add_argument("--columns", type=int, default=8)
    parser.add_argument("--padding", type=int, default=4)
    args = parser.parse_args()

    if args.cell_size <= 0 or args.columns <= 0 or args.padding < 0:
        parser.error("cell-size and columns must be positive; padding cannot be negative")

    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))
    by_id = {asset["id"]: asset for asset in manifest["assets"]}
    if args.ids:
        unknown = [asset_id for asset_id in args.ids if asset_id not in by_id]
        if unknown:
            parser.error(f"unknown asset IDs: {', '.join(unknown)}")
        selected = [by_id[asset_id] for asset_id in args.ids]
    else:
        selected = manifest["assets"]
    if not selected:
        parser.error("no assets selected")

    columns = min(args.columns, len(selected))
    rows = math.ceil(len(selected) / columns)
    cell = args.cell_size
    padding = args.padding
    width = columns * cell + (columns - 1) * padding
    height = rows * cell + (rows - 1) * padding
    atlas = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    entries = []

    for index, asset in enumerate(selected):
        with Image.open(ROOT / asset["file"]) as source:
            image = source.convert("RGBA")
        scale = cell / image.width
        if image.size != (cell, cell):
            image = image.resize((cell, cell), Image.Resampling.LANCZOS)
        x = (index % columns) * (cell + padding)
        y = (index // columns) * (cell + padding)
        atlas.paste(image, (x, y))
        local_anchor = [round(value * scale) for value in asset["anchor"]]
        entries.append({
            "id": asset["id"],
            "category": asset["category"],
            "rect": [x, y, cell, cell],
            "anchor": [x + local_anchor[0], y + local_anchor[1]],
            "pivot": [local_anchor[0] / cell, local_anchor[1] / cell],
        })

    args.output_dir.mkdir(parents=True, exist_ok=True)
    image_path = args.output_dir / "atlas.png"
    json_path = args.output_dir / "atlas.json"
    atlas.save(image_path, optimize=True)
    metadata = {
        "image": image_path.name,
        "cellSize": cell,
        "columns": columns,
        "rows": rows,
        "padding": padding,
        "anchorSpace": "top-left pixels",
        "assets": entries,
    }
    json_path.write_text(json.dumps(metadata, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(entries)} assets to {image_path}")
    print(f"Wrote metadata to {json_path}")


if __name__ == "__main__":
    main()
