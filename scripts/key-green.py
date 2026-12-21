"""Turns a picture on a flat green background into a transparent WebP, cropped tight.

Usage: python3 scripts/key-green.py in.jpg out.webp [max_width]
Needs Pillow and numpy. The green is removed softly, and leftover green on the edges is toned down.
"""
import sys

import numpy as np
from PIL import Image


def key(src, dst, max_w=1200):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # how much greener than the other two colours a pixel is
    green = g - np.maximum(r, b)
    alpha = 1.0 - np.clip((green - 30.0) / 90.0, 0.0, 1.0)
    # tone down green spill on semi-transparent edges and anything slightly green
    limit = np.maximum(r, b) + 6.0
    spill = (alpha < 0.999) | (green > 8)
    g2 = np.where(spill, np.minimum(g, limit), g)
    out = np.dstack([r, g2, b, alpha * 255.0]).clip(0, 255).astype(np.uint8)
    img = Image.fromarray(out, "RGBA")
    box = img.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox()
    pad = 6
    box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, img.width), min(box[3] + pad, img.height))
    img = img.crop(box)
    if img.width > max_w:
        img = img.resize((max_w, round(img.height * max_w / img.width)), Image.LANCZOS)
    img.save(dst, "WEBP", quality=88, alpha_quality=92, method=6)
    print(dst, img.size)


if __name__ == "__main__":
    key(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 1200)
