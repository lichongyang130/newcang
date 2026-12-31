#!/usr/bin/env python3
"""Turn chroma-keyed raw renders into game-ready transparent PNGs + manifest.

Usage: .venv/bin/python farm-assets/tools/process_assets.py
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "raw"
OUT = ROOT / "png"
OUT.mkdir(parents=True, exist_ok=True)

# Canonical game sprite canvas. Objects sit centered with their base near the
# bottom, so they can be placed directly on an isometric tile grid.
CANVAS = 512
CONTENT_MAX = 460
BOTTOM_MARGIN = 0.08  # fraction of canvas height below the object's base

# Magenta key tolerances: pixels with (min(R,B) - G) above HIGH are fully
# transparent; below LOW are fully opaque; between they get soft alpha.
KEY_LOW = 95
KEY_HIGH = 205


def chroma_key(rgb: np.ndarray) -> np.ndarray:
    r, g, b = rgb[:, :, 0].astype(np.int16), rgb[:, :, 1].astype(np.int16), rgb[:, :, 2].astype(np.int16)
    m = np.minimum(r, b) - g
    alpha = np.clip((KEY_HIGH - m) / (KEY_HIGH - KEY_LOW), 0.0, 1.0)
    # Remove magenta fringe on partially transparent edge pixels.
    out = rgb.astype(np.float32).copy()
    soft = (alpha > 0) & (alpha < 1)
    if soft.any():
        magenta_floor = np.minimum(out[:, :, 0], out[:, :, 2])
        spill = np.clip(magenta_floor - out[:, :, 1], 0, None)
        out[:, :, 0] -= spill * 0.85
        out[:, :, 2] -= spill * 0.85
    out = np.clip(out, 0, 255).astype(np.uint8)
    rgba = np.dstack([out, np.round(alpha * 255).astype(np.uint8)])
    return rgba


def main():
    manifest = {"style": "original isometric 2.5D cozy farm", "canvas": CANVAS, "assets": []}
    raw_paths = {}
    for pattern in ("*.png", "*.webp"):
        for raw_path in RAW.glob(pattern):
            if raw_path.stem in raw_paths:
                raise SystemExit(f"Duplicate raw asset: {raw_path.stem}")
            raw_paths[raw_path.stem] = raw_path

    for name, raw_path in sorted(raw_paths.items()):
        src = Image.open(raw_path).convert("RGB")
        rgba = chroma_key(np.array(src))
        img = Image.fromarray(rgba, "RGBA")

        bbox = img.getchannel("A").getbbox()
        if not bbox:
            print(f"SKIP {name}: fully transparent")
            continue
        img = img.crop(bbox)
        w, h = img.size
        scale = min(CONTENT_MAX / w, CONTENT_MAX / h)
        nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
        img = img.resize((nw, nh), Image.Resampling.LANCZOS)

        is_ui = name.startswith("ui_")
        canvas = Image.new("RGBA", (CANVAS, CANVAS), (0, 0, 0, 0))
        x = (CANVAS - nw) // 2
        y = (CANVAS - nh) // 2 if is_ui else round(CANVAS * (1 - BOTTOM_MARGIN) - nh)
        canvas.paste(img, (x, y), img)
        dest = OUT / f"{name}.png"
        canvas.save(dest, optimize=True)

        categories = {
            "buildings": {"barn", "farmhouse", "windmill", "silo", "chicken_coop", "well",
                          "market_stall", "greenhouse", "stable", "outdoor_oven", "farm_shed",
                          "smokehouse", "windpump", "farm_office", "root_cellar"},
            "crops": {"crop_wheat", "crop_carrots", "crop_pumpkins", "crop_berries",
                      "crop_wheat_sprout", "crop_carrot_sprout", "crop_pumpkin_sprout", "crop_berry_sprout",
                      "crop_corn", "crop_tomato", "crop_corn_sprout", "crop_tomato_sprout",
                      "crop_potato", "crop_potato_sprout", "crop_onion", "crop_onion_sprout",
                      "crop_lettuce", "crop_lettuce_sprout", "crop_pepper", "crop_pepper_sprout",
                      "crop_cabbage", "crop_cabbage_sprout"},
            "tiles": {"grass_tile", "tilled_tile", "stone_path", "grass_autumn", "grass_snow",
                      "dirt_tile", "water_tile", "gravel_tile", "flower_tile", "mud_tile", "sand_tile",
                      "reed_tile", "clover_tile", "moss_tile", "mulch_tile"},
            "animals": {"cow", "chicken", "sheep", "pig", "duck", "goat", "rabbit", "horse",
                        "goose", "turkey", "calf", "donkey", "frog", "ox", "squirrel", "peacock", "hedgehog",
                        "lamb", "duckling", "rooster", "mole", "turtle", "koi"},
            "decor": {"oak_tree", "apple_tree", "fence", "hay_crate", "flower_bed", "pond",
                      "signpost", "scarecrow", "beehive", "streetlamp", "bench", "laundry_line",
                      "water_trough", "farm_cart", "garden_arch", "wooden_bridge", "mailbox", "birdbath",
                      "water_wheel", "stone_wall", "compost_bin", "wood_pile", "picnic_table", "wheelbarrow",
                      "garden_gnome", "birdhouse", "farm_flag", "weather_vane"},
        }
        category = "ui" if is_ui else next((k for k, v in categories.items() if name in v), "other")
        anchor = [round(x + nw / 2), round(y + nh) if not is_ui else CANVAS // 2]

        manifest["assets"].append({
            "id": name,
            "file": f"png/{name}.png",
            "size": [CANVAS, CANVAS],
            "anchor": anchor,
            "category": category,
        })
        print(f"OK {name}: {src.size} -> {CANVAS}x{CANVAS}, anchor={manifest['assets'][-1]['anchor']}")

    (ROOT / "manifest.json").write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(manifest['assets'])} assets to {OUT}")


if __name__ == "__main__":
    main()
