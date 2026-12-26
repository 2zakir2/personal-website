"""আস-সালামু আলাইকুম! জাকিরের ডেমো গ্যালারির ফ্রি স্টক ছবি ডাউনলোডার।

picsum.photos (Unsplash লাইসেন্স) থেকে ৩০টি আলাদা র‍্যান্ডম ছবি লোকালে সংরক্ষণ করে।
কোনো পেইড API বা কী লাগে না — সম্পূর্ণ ফ্রি, অফলাইন-রেডি।

চালানো: python gallery/fetch_gallery.py
"""
from __future__ import annotations

import io
import sys
import time
import urllib.request
from pathlib import Path

from PIL import Image

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

OUT_DIR = Path(__file__).resolve().parent / "img"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# ম্যাসনরি গ্রিডে প্রাকৃতিক বৈচিত্র্য আনতে বিভিন্ন আকার/অ্যাসপেক্ট রেশিও
SIZE_PATTERN = [
    (800, 600),
    (600, 800),
    (800, 800),
    (900, 600),
    (600, 800),
    (800, 600),
    (900, 600),
    (800, 800),
]
SIZES = [SIZE_PATTERN[i % len(SIZE_PATTERN)] for i in range(30)]

MAX_BYTES = 3_500_000  # মোট ৩.৫ MB-এর নিচে রাখতে হবে
PER_IMAGE_TARGET = 135_000  # প্রতি ছবি ~135 KB, নইলে হালকা রিসাইজ
USER_AGENT = "Mozilla/5.0 (Jakir Portfolio Demo Gallery; free picsum.photos fetcher)"


def fetch_one(index: int, width: int, height: int) -> Path:
    """একটি ছবি ডাউনলোড করে কমপ্রেস করে gal-XX.jpg হিসেবে সংরক্ষণ করে।"""
    seed = f"jakir-gal-{index}"
    url = f"https://picsum.photos/seed/{seed}/{width}/{height}.jpg"
    req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})

    raw = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(req, timeout=30) as resp:
                raw = resp.read()
            break
        except Exception as exc:  # নেটওয়ার্ক ভুল হলে একটু অপেক্ষা করে আবার চেষ্টা
            print(f"  [{seed}] চেষ্টা {attempt + 1}/3 ব্যর্থ: {exc}")
            if attempt == 2:
                raise
            time.sleep(1.5 * (attempt + 1))

    img = Image.open(io.BytesIO(raw)).convert("RGB")

    def encoded_bytes(image: Image.Image, quality: int) -> bytes:
        buf = io.BytesIO()
        image.save(buf, format="JPEG", quality=quality, optimize=True, progressive=True)
        return buf.getvalue()

    data = encoded_bytes(img, 82)
    # আকার বড় হলে ধীরে ধীরে স্কেল ও কোয়ালিটি কমিয়ে লাইটওয়েট রাখি
    scale = 1.0
    quality = 82
    while len(data) > PER_IMAGE_TARGET and scale > 0.55:
        scale *= 0.88
        smaller = img.resize(
            (max(1, round(width * scale)), max(1, round(height * scale))),
            Image.Resampling.LANCZOS,
        )
        quality = max(70, quality - 2)
        data = encoded_bytes(smaller, quality)

    dest = OUT_DIR / f"gal-{index:02d}.jpg"
    dest.write_bytes(data)
    print(f"  {dest.name}: {width}x{height} → {len(data):,} bytes (q={quality})")
    return dest


def main() -> None:
    print("আস-সালামু আলাইকুম! ৩০টি ফ্রি স্টক ছবি ডাউনলোড শুরু হচ্ছে...")
    files = []
    for i, (w, h) in enumerate(SIZES, start=1):
        files.append(fetch_one(i, w, h))

    total = sum(f.stat().st_size for f in files)
    # সর্বশেষ নিরাপত্তা: মোট আকার ৩.৫ MB ছাড়ালে সব ছবি একটু কমিয়ে দিই
    if total > MAX_BYTES:
        print(f"মোট আকার {total:,} bytes > {MAX_BYTES:,}; একটু কমানো হচ্ছে...")
        for f in files:
            with Image.open(f) as img:
                rgb = img.convert("RGB")
                smaller = rgb.resize(
                    (round(rgb.width * 0.85), round(rgb.height * 0.85)),
                    Image.Resampling.LANCZOS,
                )
                smaller.save(f, format="JPEG", quality=76, optimize=True, progressive=True)
        total = sum(f.stat().st_size for f in files)

    print(f"সম্পন্ন! {len(files)}টি ছবি, মোট {total:,} bytes ({total / 1_048_576:.2f} MB)")


if __name__ == "__main__":
    main()
