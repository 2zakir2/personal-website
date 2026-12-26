"""ডেমো ফটো ও MP4 ডেমো ভিডিও তৈরি (সম্পূর্ণ লোকাল, ফ্রি টুলস)।

চালানো: python assets/make_media.py
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageOps
import numpy as np
import subprocess
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parent
IMG = ROOT / "img"
VID = ROOT / "video"
VID.mkdir(exist_ok=True)


def grade(im, contrast=1.08, color=1.10, brightness=1.0, size=(1024, 576), crop_ratio=None):
    im = ImageOps.exif_transpose(im).convert("RGB")
    if crop_ratio:
        w, h = im.size
        target = crop_ratio
        if w / h > target:
            nw = int(h * target)
            im = im.crop(((w - nw) // 2, 0, (w + nw) // 2, h))
        else:
            nh = int(w / target)
            im = im.crop((0, (h - nh) // 2, w, (h + nh) // 2))
    im = im.resize(size, Image.Resampling.LANCZOS)
    im = ImageEnhance.Contrast(im).enhance(contrast)
    im = ImageEnhance.Color(im).enhance(color)
    im = ImageEnhance.Brightness(im).enhance(brightness)
    return im


# র‍্যান্ডম স্টক ছবি (picsum) + আগের AI ডেমো ছবি — সব মিলিয়ে প্রফেশনাল মিডিয়া সেট
hero_src = IMG / "stock-hero.jpg" if (IMG / "stock-hero.jpg").exists() else IMG / "demo-hero.jpg"
work_src = IMG / "stock-gallery-1.jpg" if (IMG / "stock-gallery-1.jpg").exists() else IMG / "demo-workshop.jpg"
src1 = Image.open(hero_src)
src2 = Image.open(work_src)

# ডেমো ফটো ভ্যারিয়েন্ট (ক্রপ + হালকা কালার গ্রেডিং)
variants = [
    ("showcase-poster.jpg", src1, (1.10, 1.08, 0.90), (960, 540), 16 / 9),
    ("showcase-frame-2.jpg", src2, (1.10, 1.06, 0.92), (960, 540), 16 / 9),
]
for name, src, (c, col, b), size, ratio in variants:
    grade(src, c, col, b, size, ratio).save(IMG / name, "JPEG", quality=86, optimize=True)

# ------------------------------------------------------------------
# ৮ সেকেন্ডের MP4 ডেমো ভিডিও: দুইটি ছবিতে স্মুথ কেন-বার্নস + ক্রসফেড
# ------------------------------------------------------------------
W, H, FPS, SECONDS = 960, 540, 24, 8
total = FPS * SECONDS
frames = []
base_a = grade(src1, 1.12, 1.12, 0.92, (1120, 630))
base_b = grade(src2, 1.12, 1.12, 0.96, (1120, 630))


def ken_burns(im, progress, zoom_from=1.0, zoom_to=1.12, dx=18):
    w, h = im.size
    z = zoom_from + (zoom_to - zoom_from) * progress
    cw, ch = int(w / z), int(h / z)
    x = int((w - cw) / 2 + dx * (progress - 0.5))
    y = int((h - ch) / 2)
    return im.crop((x, y, x + cw, y + ch)).resize((W, H), Image.Resampling.BILINEAR)


# নিচের দিকে হালকা গ্রেডিয়েন্ট (একবার প্রিকম্পিউট)
gradient = (1.0 - (np.linspace(0, 0.30, H, dtype=np.float32) ** 1.4))[:, None, None]

out = VID / "demo-showcase.mp4"
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
cmd = [
    ffmpeg, "-y", "-loglevel", "error",
    "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
    "-an", "-c:v", "libx264", "-preset", "fast", "-crf", "26",
    "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out),
]
proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
assert proc.stdin is not None

for i in range(total):
    t = i / total
    a = ken_burns(base_a, min(t * 1.6, 1.0), 1.0, 1.12, 24)
    b = ken_burns(base_b, min(max((t - 0.35) * 1.6, 0.0), 1.0), 1.12, 1.02, -24)
    # মাঝামাঝি ~১ সেকেন্ডে স্মুথ ক্রসফেড
    fade = max(0.0, min(1.0, (t - 0.42) / 0.14))
    frame = Image.blend(a, b, fade)
    arr = np.asarray(frame, dtype=np.float32) * gradient
    proc.stdin.write(np.clip(arr, 0, 255).astype(np.uint8).tobytes())

proc.stdin.close()
if proc.wait() != 0:
    raise RuntimeError("ffmpeg ভিডিও তৈরি করতে পারেনি")

print("Generated:")
for p in sorted(IMG.glob("*.jpg")) + [out]:
    print(f"  {p.relative_to(ROOT)}  {p.stat().st_size:,} bytes")
