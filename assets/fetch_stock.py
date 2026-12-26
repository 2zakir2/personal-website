"""ফ্রি র‍্যান্ডম স্টক ডেমো ছবি ডাউনলোড (picsum.photos, Unsplash লাইসেন্স)।

একবার চালালেই ছবিগুলো লোকালে সংরক্ষিত হয়; সাইট চালাতে ইন্টারনেট লাগে না।
চালানো: python assets/fetch_stock.py
"""
from pathlib import Path
import urllib.request

IMG = Path(__file__).resolve().parent / "img"
IMG.mkdir(exist_ok=True)

SOURCES = {
    "stock-hero.jpg": ("jakir-studio-21", 1280, 800),
    "stock-about.jpg": ("jakir-workspace-42", 900, 900),
    "stock-project-1.jpg": ("jakir-code-11", 1200, 750),
    "stock-project-2.jpg": ("jakir-design-33", 1200, 750),
    "stock-project-3.jpg": ("jakir-map-57", 1200, 750),
    "stock-project-4.jpg": ("jakir-form-64", 1200, 750),
    "stock-gallery-1.jpg": ("jakir-team-18", 900, 650),
    "stock-gallery-2.jpg": ("jakir-desk-88", 900, 650),
}

for name, (seed, w, h) in SOURCES.items():
    url = f"https://picsum.photos/seed/{seed}/{w}/{h}.jpg"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as res:
        data = res.read()
    (IMG / name).write_bytes(data)
    print(f"{name}: {len(data):,} bytes")
