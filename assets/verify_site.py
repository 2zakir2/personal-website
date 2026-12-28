"""স্ট্যাটিক সাইট যাচাই: সব পেজের লিংক/মিডিয়া, দ্বিভাষিক অ্যাট্রিবিউট ও স্ট্রে টেক্সট।

চালানো: python assets/verify_site.py
"""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
pages = sorted(
    f.relative_to(ROOT).as_posix()
    for f in ROOT.rglob("*.html")
    if ".git" not in f.parts and "assets" not in f.parts
)
missing, unpaired = [], []
for rel in pages:
    text = (ROOT / rel).read_text(encoding="utf-8")
    base = ROOT / rel
    for attr, val in re.findall(r'(href|src)="([^"]+)"', text):
        if val.startswith(("http", "mailto:", "#", "data:")):
            continue
        clean = val.split("#")[0].split("?")[0]
        if not clean:
            continue
        target = (base.parent / clean).resolve()
        if not target.exists():
            missing.append((rel, val))
    bn = re.findall(r'data-bn="([^"]*)"', text)
    en = re.findall(r'data-en="([^"]*)"', text)
    if len(bn) != len(en):
        unpaired.append((rel, len(bn), len(en)))
    if re.search(r'>[^<]*data-bn=', text):
        unpaired.append((rel, "stray attribute text"))
    if re.search(r'data-en="[^"]*">[^<]*>\s*</', text):
        unpaired.append((rel, "stray > in bilingual text"))

imgs = list((ROOT / "assets/img").glob("*.jpg")) + list((ROOT / "gallery/img").glob("*.jpg"))
vids = list((ROOT / "assets/video").glob("*.mp4"))
print(f"Pages: {len(pages)} | Missing links: {missing} | Unpaired i18n: {unpaired}")
print(f"Demo photos: {len(imgs)} | Demo videos: {len(vids)}")
assert not missing and not unpaired, "Verification failed"
