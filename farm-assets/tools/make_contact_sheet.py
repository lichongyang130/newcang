#!/usr/bin/env python3
"""Build a static contact sheet for quick visual review of the asset pack."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PNG = ROOT / "png"
OUT = ROOT / "preview.png"

COLS, CELL = 5, 300
files = sorted(PNG.glob("*.png"))
rows = (len(files) + COLS - 1) // COLS
HEADER = 92
sheet = Image.new("RGBA", (COLS * CELL, HEADER + rows * CELL + 24), "#f4efe1")
draw = ImageDraw.Draw(sheet)

try:
    font_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 26)
    font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 15)
except OSError:
    font_title = font = ImageFont.load_default()

draw.text((24, 24), "Meadow Grove - Original Isometric 2.5D Farm Asset Pack", fill="#3d3522", font=font_title)
draw.text((24, 60), "10 transparent PNG sprites, 512x512 each", fill="#7a6d52", font=font)

for i, path in enumerate(files):
    r, c = divmod(i, COLS)
    x0, y0 = c * CELL, HEADER + r * CELL
    # subtle checkerboard to show transparency
    for cy in range(0, CELL - 40, 20):
        for cx in range(0, CELL, 20):
            if ((cx // 20) + (cy // 20)) % 2 == 0:
                draw.rectangle([x0 + cx, y0 + cy, x0 + cx + 19, y0 + cy + 19], fill="#eae2ce")
    sprite = Image.open(path).convert("RGBA").resize((240, 240), Image.Resampling.LANCZOS)
    sheet.alpha_composite(sprite, (x0 + 30, y0 + 12))
    draw.rectangle([x0, y0 + CELL - 40, x0 + CELL, y0 + CELL], fill="#fffaf0")
    draw.text((x0 + 16, y0 + CELL - 29), path.stem, fill="#3d3522", font=font)

sheet.convert("RGB").save(OUT, optimize=True)
print(f"Wrote {OUT} ({sheet.size[0]}x{sheet.size[1]})")
