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
                          "smokehouse", "windpump", "farm_office", "root_cellar", "water_mill", "ice_house",
                          "farmhouse_autumn", "barn_snow", "chicken_tractor", "outdoor_pottery_kiln",
                          "woodshed", "outdoor_wash_station", "outdoor_bread_oven", "outdoor_potting_shed", "cold_frame",
                          "charcoal_kiln", "compost_shed"},
            "crops": {"crop_wheat", "crop_carrots", "crop_pumpkins", "crop_berries",
                      "crop_wheat_sprout", "crop_carrot_sprout", "crop_pumpkin_sprout", "crop_berry_sprout",
                      "crop_corn", "crop_tomato", "crop_corn_sprout", "crop_tomato_sprout",
                      "crop_potato", "crop_potato_sprout", "crop_onion", "crop_onion_sprout",
                      "crop_lettuce", "crop_lettuce_sprout", "crop_pepper", "crop_pepper_sprout",
                      "crop_cabbage", "crop_cabbage_sprout", "crop_rice", "crop_rice_sprout",
                      "crop_sunflower", "crop_sunflower_sprout", "crop_eggplant", "crop_eggplant_sprout",
                      "crop_grape", "crop_grape_sprout", "crop_cauliflower", "crop_cauliflower_sprout",
                      "crop_asparagus", "crop_asparagus_sprout", "crop_zucchini", "crop_zucchini_sprout",
                      "crop_blueberry", "crop_blueberry_sprout", "crop_radish", "crop_radish_sprout",
                      "crop_bean", "crop_bean_sprout", "crop_pea", "crop_pea_sprout",
                      "crop_melon", "crop_melon_sprout", "crop_watermelon", "crop_watermelon_sprout",
                      "crop_leek", "crop_leek_sprout", "crop_turnip", "crop_turnip_sprout",
                      "crop_spinach", "crop_spinach_sprout", "crop_cucumber", "crop_cucumber_sprout",
                      "crop_squash", "crop_squash_sprout", "crop_kale", "crop_kale_sprout",
                      "crop_broccoli", "crop_broccoli_sprout", "crop_celery", "crop_celery_sprout",
                      "crop_parsnip", "crop_parsnip_sprout", "crop_rhubarb", "crop_rhubarb_sprout",
                      "crop_artichoke", "crop_artichoke_sprout", "crop_okra", "crop_okra_sprout",
                      "crop_cardoon", "crop_cardoon_sprout", "crop_fennel", "crop_fennel_sprout"},
            "tiles": {"grass_tile", "tilled_tile", "stone_path", "grass_autumn", "grass_snow",
                      "dirt_tile", "water_tile", "gravel_tile", "flower_tile", "mud_tile", "sand_tile",
                      "reed_tile", "clover_tile", "moss_tile", "mulch_tile", "puddle_tile", "hay_tile",
                      "ice_tile", "leaf_tile", "cobblestone_tile", "wood_floor_tile", "slate_tile", "marble_tile",
                      "clay_tile", "chalk_tile", "sandstone_tile", "pebble_tile", "basalt_tile", "limestone_tile",
                      "terracotta_tile", "granite_tile", "cinder_tile"},
            "animals": {"cow", "chicken", "sheep", "pig", "duck", "goat", "rabbit", "horse",
                        "goose", "turkey", "calf", "donkey", "frog", "ox", "squirrel", "peacock", "hedgehog",
                        "lamb", "duckling", "rooster", "mole", "turtle", "koi", "cat", "dog", "crab", "snail",
                        "mule", "parrot", "bear", "deer", "fox", "owl", "swan", "pheasant", "chick", "badger", "raccoon",
                        "hamster", "guinea_pig", "beaver", "otter", "piglet", "kitten", "quail", "guinea_fowl",
                        "foal", "gosling", "pigeon", "sparrow", "puppy", "fawn", "heron", "crane", "axolotl", "newt",
                        "chameleon", "gecko", "sable", "ferret", "wolverine"},
            "decor": {"oak_tree", "apple_tree", "fence", "hay_crate", "flower_bed", "pond",
                      "signpost", "scarecrow", "beehive", "streetlamp", "bench", "laundry_line",
                      "water_trough", "farm_cart", "garden_arch", "wooden_bridge", "mailbox", "birdbath",
                      "water_wheel", "stone_wall", "compost_bin", "wood_pile", "picnic_table", "wheelbarrow",
                      "garden_gnome", "birdhouse", "farm_flag", "weather_vane", "garden_sundial", "bird_feeder",
                      "wind_chime", "garden_swings", "outdoor_firepit", "tool_rack", "garden_lantern", "bird_cage",
                      "bee_hotel", "garden_fountain", "rain_barrel", "outdoor_chair", "garden_planter", "picnic_blanket",
                      "garden_table", "garden_urn", "outdoor_rug", "garden_gate", "garden_pergola",
                      "wooden_palisade", "farm_statue"},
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
