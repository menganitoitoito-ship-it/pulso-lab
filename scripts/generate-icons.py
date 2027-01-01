"""Regenera los iconos de Pulso Lab. Requiere Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

output = Path(__file__).resolve().parents[1] / "public" / "icons"
output.mkdir(parents=True, exist_ok=True)
size = 2048
image = Image.new("RGB", (size, size), "#c8f568")
draw = ImageDraw.Draw(image)
scale = size / 40
points = [(7, 22), (14, 22), (17, 12), (22, 29), (26, 18), (29, 22), (33, 22)]
points = [(round(x * scale), round(y * scale)) for x, y in points]
stroke = round(3.3 * scale)
draw.line(points, fill="#1b2724", width=stroke, joint="curve")
radius = stroke / 2
for x, y in points:
    draw.ellipse((x-radius, y-radius, x+radius, y+radius), fill="#1b2724")
for name, dimension in [
    ("icon-192.png", 192), ("icon-512.png", 512),
    ("maskable-512.png", 512), ("apple-touch-icon.png", 180)
]:
    image.resize((dimension, dimension), Image.Resampling.LANCZOS).save(output / name, optimize=True)
