#!/usr/bin/env python3
"""Generate PWA icons, shortcut icons and store screenshots for the app.
Run: python3 scripts/gen_icons.py
Produces brand-coloured icons with a white blood-drop glyph (no external assets).
"""
import math, os
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.join(os.path.dirname(__file__), "..", "icons")
os.makedirs(OUT, exist_ok=True)

ROSE = (225, 29, 72)
ROSE_DARK = (159, 18, 57)
VIOLET = (124, 58, 237)
WHITE = (255, 255, 255)


def vgrad(size, top, bottom):
    img = Image.new("RGB", (size, size), top)
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / max(1, size - 1)
        c = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3))
        d.line([(0, y), (size, y)], fill=c)
    return img


def rounded(img, radius):
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, img.size[0], img.size[1]], radius=radius, fill=255)
    out = Image.new("RGBA", img.size, (0, 0, 0, 0))
    out.paste(img, (0, 0), mask)
    return out


def draw_drop(draw, cx, cy, s, fill=WHITE):
    """Blood drop: circle body + triangular tip."""
    r = s / 2
    draw.ellipse([cx - r, cy - r + s * 0.18, cx + r, cy + r + s * 0.18], fill=fill)
    tip = s * 0.95
    draw.polygon([(cx, cy - tip), (cx - r * 0.92, cy + s * 0.05), (cx + r * 0.92, cy + s * 0.05)], fill=fill)
    # highlight
    hl = s * 0.16
    draw.ellipse([cx - r * 0.45 - hl, cy - hl, cx - r * 0.45 + hl, cy + hl], fill=(255, 255, 255, 230))


def icon(size, maskable=False):
    bg = vgrad(size, ROSE, ROSE_DARK).convert("RGBA")
    d = ImageDraw.Draw(bg)
    scale = 0.42 if maskable else 0.52  # maskable needs safe padding
    drop = size * scale
    draw_drop(d, size / 2, size * (0.54 if not maskable else 0.55), drop)
    if maskable:
        return bg  # full-bleed background for maskable
    return rounded(bg, int(size * 0.22))


def shortcut(name, glyph_fn):
    size = 96
    bg = vgrad(size, ROSE, VIOLET).convert("RGBA")
    d = ImageDraw.Draw(bg)
    glyph_fn(d, size)
    rounded(bg, int(size * 0.24)).save(os.path.join(OUT, name))


def g_drop(d, s):
    draw_drop(d, s / 2, s * 0.55, s * 0.5)


def g_search(d, s):
    cx, cy, r = s * 0.43, s * 0.43, s * 0.22
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=WHITE, width=int(s * 0.07))
    d.line([(cx + r * 0.8, cy + r * 0.8), (s * 0.78, s * 0.78)], fill=WHITE, width=int(s * 0.09))


def g_donor(d, s):
    cx = s / 2
    d.ellipse([cx - s * 0.16, s * 0.18, cx + s * 0.16, s * 0.5], fill=WHITE)
    d.pieslice([cx - s * 0.28, s * 0.5, cx + s * 0.28, s * 1.05], 180, 360, fill=WHITE)


def g_heart(d, s):
    cx, cy, r = s / 2, s * 0.46, s * 0.16
    d.ellipse([cx - r * 2, cy - r, cx, cy + r], fill=WHITE)
    d.ellipse([cx, cy - r, cx + r * 2, cy + r], fill=WHITE)
    d.polygon([(cx - r * 1.95, cy + r * 0.3), (cx + r * 1.95, cy + r * 0.3), (cx, cy + r * 2.4)], fill=WHITE)


# --- main icons ---
icon(192).save(os.path.join(OUT, "icon-192.png"))
icon(512).save(os.path.join(OUT, "icon-512.png"))
icon(192, maskable=True).save(os.path.join(OUT, "maskable-192.png"))
icon(512, maskable=True).save(os.path.join(OUT, "maskable-512.png"))

# --- shortcut icons ---
shortcut("sc-emergency.png", g_drop)
shortcut("sc-search.png", g_search)
shortcut("sc-donor.png", g_donor)
shortcut("sc-heart.png", g_heart)


def screenshot(w, h, name):
    img = vgrad(max(w, h), ROSE, ROSE_DARK).resize((w, h)).convert("RGBA")
    d = ImageDraw.Draw(img)
    draw_drop(d, w / 2, h * 0.34, min(w, h) * 0.18)
    try:
        f1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", int(min(w, h) * 0.06))
        f2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", int(min(w, h) * 0.035))
    except Exception:
        f1 = f2 = ImageFont.load_default()
    def center(text, y, font):
        bb = d.textbbox((0, 0), text, font=font)
        d.text(((w - (bb[2] - bb[0])) / 2, y), text, font=font, fill=WHITE)
    center("Gaibandha Blood Bank", h * 0.52, f1)
    center("Every Drop Saves a Life", h * 0.6, f2)
    img.convert("RGB").save(os.path.join(OUT, name))


screenshot(1280, 720, "screenshot-wide.png")
screenshot(720, 1280, "screenshot-narrow.png")

print("Generated icons:", sorted(os.listdir(OUT)))
