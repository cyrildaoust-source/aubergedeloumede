"""Génère les photos WebP du site (640 px et 1600 px de large au plus) et le manifeste de leurs dimensions.
Usage : python3 build/images.py   (nécessite Pillow)"""
import json
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets/photos"
OUT = ROOT / "assets/img"
WIDTHS = {"640": (640, 74), "1600": (1600, 80)}

manifest, written = {}, 0
for f in sorted(p for p in SRC.rglob("*") if p.suffix in (".jpg", ".jpeg", ".png")):
    photo = ImageOps.exif_transpose(Image.open(f)).convert("RGB")
    manifest[str(f.relative_to(ROOT))] = [photo.width, photo.height]
    for suffix, (width, quality) in WIDTHS.items():
        out = OUT / f"{f.relative_to(SRC).with_suffix('')}-{suffix}.webp"
        if out.exists() and out.stat().st_mtime > f.stat().st_mtime:
            continue
        out.parent.mkdir(parents=True, exist_ok=True)
        height = round(photo.height * width / photo.width)
        im = photo.resize((width, height), Image.LANCZOS) if photo.width > width else photo
        im.save(out, "WEBP", quality=quality, method=6)
        written += 1
(OUT / "manifest.json").write_text(json.dumps(manifest, indent=0))
print(f"{written} photos générées")
