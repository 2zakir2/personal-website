"""PWA আইকন ও সোশ্যাল শেয়ার (OG) কভার তৈরি — সম্পূর্ণ লোকাল, ফ্রি টুলসে।

চালানো: python assets/make_brand_assets.py
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
IMG = ROOT / "assets" / "img"
FONT = Path(r"C:\Windows\Fonts\Vrinda.ttf")


def gradient(size, c1=(15, 118, 110), c2=(217, 119, 6)):
    w, h = size
    img = Image.new("RGB", size)
    px = img.load()
    for y in range(h):
        for x in range(w):
            t = (x / max(w - 1, 1) + y / max(h - 1, 1)) / 2
            px[x, y] = tuple(int(c1[i] * (1 - t) + c2[i] * t) for i in range(3))
    return img


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=255)
    return m


# PWA আইকন (192, 512) + Apple touch icon
for sz in (192, 512):
    icon = gradient((sz, sz))
    d = ImageDraw.Draw(icon)
    font = ImageFont.truetype(str(FONT), int(sz * 0.56))
    box = d.textbbox((0, 0), "জ", font=font)
    d.text(((sz - (box[2] - box[0])) / 2 - box[0], (sz - (box[3] - box[1])) / 2 - box[1] - sz * 0.04),
           "জ", font=font, fill="white")
    icon.putalpha(rounded_mask((sz, sz), int(sz * 0.22)))
    icon.save(IMG / f"icon-{sz}.png", "PNG", optimize=True)
    print(f"icon-{sz}.png: {(IMG / f'icon-{sz}.png').stat().st_size:,} bytes")

apple = Image.open(IMG / "icon-192.png").convert("RGBA")
apple.save(IMG / "apple-touch-icon.png", "PNG", optimize=True)

# OG কভার (1200x630) — ফ্রি স্টক ছবি + ডার্ক ওভারলে + বাংলা শিরোনাম
cover = Image.open(IMG / "stock-hero.jpg").convert("RGB").resize((1200, 630))
cover = ImageEnhance.Color(cover).enhance(0.75)
cover = ImageEnhance.Brightness(cover).enhance(0.48)
overlay = Image.new("RGBA", cover.size, (0, 0, 0, 0))
od = ImageDraw.Draw(overlay)
for x in range(1200):
    alpha = int(215 - 110 * (x / 1200))
    od.line((x, 0, x, 630), fill=(8, 20, 38, alpha))
cover = Image.alpha_composite(cover.convert("RGBA"), overlay)
d = ImageDraw.Draw(cover)
f_big = ImageFont.truetype(str(FONT), 74)
f_sub = ImageFont.truetype(str(FONT), 34)
f_small = ImageFont.truetype(str(FONT), 24)
d.rounded_rectangle((70, 70, 470, 126), radius=28, fill=(15, 118, 110, 235))
d.text((96, 80), "আস-সালামু আলাইকুম", font=f_small, fill="white")
d.text((70, 195), "জাকির", font=f_big, fill="white")
d.text((70, 300), "ব্যক্তিগত পোর্টফোলিও", font=f_sub, fill=(204, 251, 241, 255))
d.text((70, 370), "বাংলা · ইংরেজি · কুরআন · প্রজেক্ট · গ্যালারি", font=f_small, fill=(226, 232, 240, 255))
d.rounded_rectangle((70, 470, 330, 528), radius=18, fill=(217, 119, 6, 235))
d.text((96, 482), "github.com/2zakir2", font=f_small, fill="white")
cover.convert("RGB").save(IMG / "og-cover.jpg", "JPEG", quality=86, optimize=True)
print(f"og-cover.jpg: {(IMG / 'og-cover.jpg').stat().st_size:,} bytes")
