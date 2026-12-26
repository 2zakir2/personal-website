"""স্ট্যাটিক সাইট যাচাই: সব লিংক/মিডিয়া আছে কি না, দ্বিভাষিক অ্যাট্রিবিউট জোড়া কি না।"""
import re
from pathlib import Path

root = Path(__file__).resolve().parent.parent
pages = ["index.html", "about.html", "skills.html", "projects.html",
         "testimonials.html", "faq.html", "contact.html"]
missing, unpaired = [], []
for p in pages:
    text = (root / p).read_text(encoding="utf-8")
    for attr, val in re.findall(r'(href|src)="([^"]+)"', text):
        if val.startswith(("http", "mailto:", "#")):
            continue
        if not (root / val.split("#")[0]).exists():
            missing.append((p, val))
    bn = re.findall(r'data-bn="([^"]*)"', text)
    en = re.findall(r'data-en="([^"]*)"', text)
    if len(bn) != len(en):
        unpaired.append((p, len(bn), len(en)))
    if re.search(r'>[^<]*data-bn=', text):
        unpaired.append((p, "stray attribute text"))

imgs = list((root / "assets/img").glob("*.jpg"))
vids = list((root / "assets/video").glob("*.mp4"))
print(f"Pages: {len(pages)} | Missing links: {missing} | Unpaired i18n: {unpaired}")
print(f"Demo photos: {len(imgs)} | Demo videos: {len(vids)}")
assert not missing and not unpaired, "Verification failed"
