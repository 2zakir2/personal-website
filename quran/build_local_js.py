"""Generate <script>-loadable local Quran data bundles.

These work on both file:// (opening index.html directly) and HTTP(S)
without fetch() CORS restrictions. Source of truth stays the JSON files.
"""
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent / "data"

surahs = json.loads((DATA / "surahs.json").read_text(encoding="utf-8"))
translit = json.loads((DATA / "bn-translit.json").read_text(encoding="utf-8"))

(DATA / "surahs-data.js").write_text(
    "/* স্বয়ংক্রিয়ভাবে তৈরি: build_local_js.py — সরাসরি ফাইল/file:// মোডে কাজ করে */\n"
    "window.QURAN_SURAH_META = " + json.dumps(surahs, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)

(DATA / "bn-translit.js").write_text(
    "/* স্বয়ংক্রিয়ভাবে তৈরি: build_local_js.py — বাংলা উচ্চারণ (আনুমানিক) file:// ফলব্যাক */\n"
    "window.QURAN_BN_TRANSLIT = " + json.dumps(translit, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)

print("Wrote surahs-data.js and bn-translit.js")
