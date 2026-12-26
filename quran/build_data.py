#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
build_data.py — কুরআন সেকশনের ডেটা জেনারেটর (one-time).
Fetches free APIs (api.alquran.cloud, api.quran.com) and builds:
  - data/surahs.json      : 114 surah metadata (bn+en merged, ~30 KB)
  - data/bn-translit.json : approximate Bengali phonetic per ayah (key = global ayah number)

Run: python quran/build_data.py
No paid APIs, no keys. Outputs are committed as static assets.
"""
from __future__ import annotations

import json
import os
import re
import ssl
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
DATA.mkdir(parents=True, exist_ok=True)

# Optional local raw-API cache (useful when re-running offline)
CACHE = Path(os.environ.get("QURAN_CACHE", ""))


def _decode(raw: bytes) -> str:
    # api.quran.com sends UTF-8 BOM; strip it safely.
    return raw.decode("utf-8-sig")


def fetch_json(url: str, cache_name: str = ""):
    if cache_name and CACHE:
        c = CACHE / cache_name
        if c.exists():
            print(f"  cache: {c}")
            return json.loads(c.read_bytes().decode("utf-8-sig"))

    print(f"  fetch: {url}")
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; JakirQuranBuilder/1.0)",
        "Accept": "application/json",
    })
    try:
        with urllib.request.urlopen(req, context=ctx, timeout=90) as r:
            return json.loads(_decode(r.read()))
    except (ssl.SSLCertVerificationError, urllib.error.URLError) as e:
        if isinstance(e, urllib.error.HTTPError):
            raise
        print(f"  default SSL failed ({e}); retrying with unverified context")
        unverified = ssl._create_unverified_context()
        with urllib.request.urlopen(req, context=unverified, timeout=90) as r:
            return json.loads(_decode(r.read()))


# ---------------- Bengali phonetic transliteration (approximate) ----------------
# Deterministic rule-based approximation for readability. NOT a tajweed standard.
# The UI shows an honesty note: «বাংলা উচ্চারণ আনুমানিক ফোনেটিক; নিখুঁত তিলাওয়াতের জন্য অডিও শুনুন».

DIACRITICS = set(
    "\u0610\u0611\u0612\u0613\u0614\u0615\u0616\u0617\u0618\u0619\u061A"
    "\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0653\u0654\u0655"
    "\u0656\u0657\u0658\u0659\u065A\u065B\u065C\u065D\u065E\u0670"
    "\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC\u06DF\u06E0\u06E1\u06E2\u06E3"
    "\u06E4\u06E5\u06E6\u06E7\u06E8\u06EA\u06EB\u06EC\u06ED"
)

FATHA = "\u064E"
DAMMA = "\u064F"
KASRA = "\u0650"
SUKUN = "\u0652"
SHADDA = "\u0651"
FATHATAN = "\u064B"
DAMMATAN = "\u064C"
KASRATAN = "\u064D"
SUP_ALIF = "\u0670"

LETTER = {
    "\u0622": "আ",  # آ
    "\u0621": "'",   # ء
    "\u0623": "আ",  # أ
    "\u0625": "ই",  # إ
    "\u0624": "উ",  # ؤ
    "\u0626": "ই",  # ئ
    "\u0628": "ব",  # ب
    "\u062A": "ত",  # ت
    "\u062B": "স",  # ث
    "\u062C": "জ",  # ج
    "\u062D": "হ",  # ح
    "\u062E": "খ",  # خ
    "\u062F": "দ",  # د
    "\u0630": "জ",  # ذ
    "\u0631": "র",  # ر
    "\u0632": "জ",  # ز
    "\u0633": "স",  # س
    "\u0634": "শ",  # ش
    "\u0635": "স",  # ص
    "\u0636": "দ",  # ض
    "\u0637": "ত",  # ط
    "\u0638": "জ",  # ظ
    "\u0639": "আ",  # ع (vowel carrier)
    "\u063A": "গ",  # غ
    "\u0641": "ফ",  # ف
    "\u0642": "ক",  # ق
    "\u0643": "ক",  # ك
    "\u0644": "ল",  # ل
    "\u0645": "ম",  # م
    "\u0646": "ন",  # ن
    "\u0647": "হ",  # ه
    "\u0648": "ও",  # و
    "\u0649": "ই",  # ى
    "\u064A": "ই",  # ي
    "\u0629": "হ",  # ة
}

SUN = set("تثدذرزسشصضطظلن")
VOWEL_END = set("ািুূীেোৈৌًٌٌ")


def transliterate(text: str) -> str:
    # Normalize lam-alif ligatures, strip tatweel, remove Quran annotations
    text = text.replace("\uFEF5", "لا").replace("\uFEF6", "لا")
    text = text.replace("\uFEF7", "لا").replace("\uFEF8", "لا")
    text = text.replace("\uFEFB", "لا").replace("\uFEFC", "لا")
    text = text.replace("\u0640", "")
    text = "".join(ch for ch in text if ch not in "\u06D6\u06D7\u06D8\u06D9\u06DA\u06DB\u06DC\u06DF\u06E0\u06E1\u06E2\u06E3\u06E4\u06E7\u06E8\u06EA\u06EB\u06EC\u06ED")

    # Build (base, diacritics) tokens
    chars = []
    i = 0
    while i < len(text):
        ch = text[i]
        if ch in DIACRITICS:
            i += 1
            continue
        d = set()
        j = i + 1
        while j < len(text) and text[j] in DIACRITICS:
            d.add(text[j])
            j += 1
        chars.append((ch, d))
        i = j

    out = []
    n = len(chars)
    idx = 0
    word_start = True

    def push(s):
        out.append(s)

    def add_tanween(d):
        if FATHATAN in d or KASRATAN in d or DAMMATAN in d:
            push("ন")

    while idx < n:
        c, d = chars[idx]

        if c.isspace() or c in "،؛؟:.,!()-":
            push(c)
            word_start = True
            idx += 1
            continue
        if c in "0123456789٠١٢٣٤٥٦٧٨٩۞۩﴿﴾":
            idx += 1
            continue

        # Definite article ال / ٱل at word start
        if word_start and c in ("\u0627", "\u0671", "\u0623") and idx + 1 < n and chars[idx + 1][0] == "\u0644":
            if idx + 2 < n and chars[idx + 2][0] in SUN:
                push("আ" + LETTER[chars[idx + 2][0]])  # assimilation: আস-সমাদ
                idx += 2  # process sun letter next
                word_start = False
                continue
            push("আল")
            idx += 2
            word_start = False
            continue

        # Alif / madda / alif-wasla
        if c in ("\u0627", "\u0671"):
            if word_start:
                if KASRA in d or KASRATAN in d:
                    push("ই")
                elif DAMMA in d or DAMMATAN in d:
                    push("উ")
                else:
                    push("আ")
                add_tanween(d)
            else:
                push("া")
            idx += 1
            word_start = False
            continue

        if c == "\u0622":  # آ
            push("আ" if word_start else "আ")
            idx += 1
            word_start = False
            continue

        # Hamza forms
        if c == "\u0621":
            push("'")
            idx += 1
            word_start = False
            continue
        if c == "\u0623":  # أ
            if word_start:
                if KASRA in d:
                    push("ই")
                elif DAMMA in d:
                    push("উ")
                else:
                    push("আ")
            else:
                if FATHA in d:
                    push("া")
                elif KASRA in d:
                    push("ই")
                elif DAMMA in d:
                    push("ু")
                elif SUKUN in d:
                    push("'")
                else:
                    push("া")
            add_tanween(d)
            idx += 1
            word_start = False
            continue
        if c == "\u0625":  # إ
            push("ই")
            idx += 1
            word_start = False
            continue

        # Waw (و)
        if c == "\u0648":
            if word_start:
                if DAMMA in d:
                    push("ও")
                elif KASRA in d:
                    push("ইও")
                elif FATHA in d:
                    push("ওয়া")
                else:
                    push("ও")
            elif not d or d.issubset({SUKUN, SHADDA, SUP_ALIF}):
                # long vowel u/oo or consonantal waw
                prev = "".join(out[-1:]) if out else ""
                if FATHA in d:
                    push("ওয়া")
                elif prev.endswith("ু") or prev.endswith("ূ"):
                    push("ূ" if prev.endswith("ু") else "")
                elif prev and prev[-1] in VOWEL_END:
                    push("ও")
                else:
                    push("ূ")
            else:
                if FATHA in d:
                    push("ওয়া")
                elif KASRA in d:
                    push("ই")
                elif DAMMA in d:
                    push("ু")
                else:
                    push("ও")
            if SHADDA in d:
                push("ও")
            add_tanween(d)
            idx += 1
            word_start = False
            continue

        # Ya (ي / ى / ئ)
        if c in ("\u064A", "\u0649", "\u0626"):
            if word_start:
                if FATHA in d or FATHATAN in d:
                    push("ইয়া" if FATHATAN not in d else "ইয়ান")
                elif DAMMA in d:
                    push("ইউ")
                else:
                    push("ই")
                if FATHATAN in d and not out[-1].endswith("ন"):
                    push("ন")
                elif KASRATAN in d or DAMMATAN in d:
                    push("ন")
                idx += 1
                word_start = False
                continue
            if not d or d.issubset({SUKUN, SHADDA, SUP_ALIF}):
                prev = "".join(out[-1:]) if out else ""
                if prev.endswith("ি") or prev.endswith("ী"):
                    push("ী" if prev.endswith("ি") else "")
                elif prev and prev[-1] in VOWEL_END:
                    push("য়")
                else:
                    push("ী")
            else:
                if FATHA in d:
                    push("য়া")
                elif KASRA in d:
                    push("ি")
                elif DAMMA in d:
                    push("িউ")
                else:
                    push("য়")
            if SHADDA in d:
                push("য়")
            add_tanween(d)
            idx += 1
            word_start = False
            continue

        # Ta marbuta (ة)
        if c == "\u0629":
            # construct (followed by another word) -> ত, pause -> হ
            base = "ত" if (idx + 1 < n and not chars[idx + 1][0].isspace()) else "হ"
        else:
            base = LETTER.get(c, "")
            if not base:
                idx += 1
                word_start = False
                continue

        # Ain (ع) as vowel carrier: short fatha/damma/kasra
        if c == "\u0639" and not word_start:
            if FATHA in d or FATHATAN in d:
                push("আ")
            elif KASRA in d or KASRATAN in d:
                push("ই")
            elif DAMMA in d or DAMMATAN in d:
                push("উ")
            elif SHADDA in d:
                push("আআ")
            else:
                push("আ")
            add_tanween(d)
            if SUP_ALIF in d:
                push("া")
            idx += 1
            word_start = False
            continue

        if SHADDA in d:
            base = base + base

        if word_start:
            if FATHATAN in d:
                push(base + "ান")
            elif KASRATAN in d:
                push(base + "িন")
            elif DAMMATAN in d:
                push(base + "ুন")
            elif FATHA in d:
                push(base + "া")
            elif KASRA in d:
                push(base + "ি")
            elif DAMMA in d:
                push(base + "ু")
            else:
                push(base)
        else:
            if FATHATAN in d:
                push(base + "ান")
            elif KASRATAN in d:
                push(base + "িন")
            elif DAMMATAN in d:
                push(base + "ুন")
            elif FATHA in d:
                push(base + "া")
            elif KASRA in d:
                push(base + "ি")
            elif DAMMA in d:
                push(base + "ু")
            elif SUKUN in d:
                push(base)
            else:
                # Unvocalized Uthmani rasm: assume inherent 'অ' rarely; keep consonant
                push(base)

        if SUP_ALIF in d:
            push("া")

        idx += 1
        word_start = False

    s = "".join(out)
    s = " ".join(s.split())
    # Common Bengali Quranic orthography normalizations (approximate phonetic)
    s = s.replace("আলললাহি", "আল্লাহি").replace("আলললাহ", "আল্লাহ")
    s = s.replace("লিললাহি", "লিল্লাহি").replace("লিললাহ", "লিল্লাহ")
    s = s.replace("আরররাহ", "আর-রাহ").replace("আররাহ", "আর-রাহ")
    s = s.replace("আসসসিরা", "আস-সিরা").replace("আসসিরা", "আস-সিরা")
    s = s.replace("আসসমাদ", "আস-সমাদ")
    s = s.replace("আতততা", "আত-তা").replace("আততা", "আত-তা")
    s = s.replace("আদদি", "আদ-দি")
    s = s.replace("মমিন", "মিন")
    s = s.replace("মমিম", "মিম")
    s = s.replace("ওয়াাল", "ওয়াল")
    s = s.replace("ীমি", "ীম")
    # Collapse excessive consonant tripling (shadda + article) to at most 2
    s = re.sub(r"(.)\1\1+", r"\1\1", s)
    # Trim double long vowels
    s = re.sub(r"া{2,}", "া", s)
    s = re.sub(r"ী{2,}", "ী", s)
    s = re.sub(r"ূ{2,}", "ূ", s)
    return s.strip()


def build_surahs():
    surah_list = fetch_json(
        "https://api.alquran.cloud/v1/surah",
        "surah-list.json" if os.environ.get("QURAN_CACHE") else "",
    )
    chapters_bn = fetch_json(
        "https://api.quran.com/api/v4/chapters?language=bn",
        "chapters-bn.json" if os.environ.get("QURAN_CACHE") else "",
    )

    bn_map = {}
    for ch in chapters_bn.get("chapters", []):
        bn_map[int(ch["id"])] = {
            "bnName": ch.get("name_simple", ""),
            "bnMeaning": (ch.get("translated_name") or {}).get("name", ""),
        }

    items = []
    for s in surah_list["data"]:
        num = int(s["number"])
        bn = bn_map.get(num, {})
        items.append({
            "number": num,
            "name": s["name"],
            "englishName": s["englishName"],
            "englishNameTranslation": s["englishNameTranslation"],
            "bnName": bn.get("bnName", s["englishName"]),
            "bnMeaning": bn.get("bnMeaning", ""),
            "ayahs": int(s["numberOfAyahs"]),
            "revelationType": s["revelationType"],
        })
    out = DATA / "surahs.json"
    out.write_text(json.dumps(items, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {out} ({out.stat().st_size} bytes, {len(items)} surahs)")
    return items


def build_translit():
    q = fetch_json(
        "https://api.alquran.cloud/v1/quran/quran-uthmani",
        "quran-uthmani.json" if os.environ.get("QURAN_CACHE") else "",
    )
    surahs = q["data"]["surahs"]
    mapping = {}
    total = 0
    for surah in surahs:
        for ayah in surah.get("ayahs", []):
            num = int(ayah["number"])
            mapping[str(num)] = transliterate(ayah.get("text", ""))
            total += 1
    out = DATA / "bn-translit.json"
    out.write_text(json.dumps(mapping, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = out.stat().st_size
    print(f"wrote {out} ({size} bytes, {total} ayahs)")
    return total, size


def main():
    print("Building surah metadata...")
    items = build_surahs()
    print("Building Bengali phonetic transliteration...")
    total, size = build_translit()
    assert len(items) == 114, "Expected 114 surahs"
    assert total == 6236, f"Expected 6236 ayahs, got {total}"
    print(f"DONE. surahs=114 ayahs={total} translit_size={size/1024:.1f} KB")


if __name__ == "__main__":
    main()
