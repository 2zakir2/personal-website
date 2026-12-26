"""ব্লগ পোস্ট ও প্রজেক্ট ডিটেইল পেজ তৈরি (সাবফোল্ডারে)।

চালানো: python assets/build_extras.py
"""
import sys
from html import escape
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from site_common import chrome, t, span, page_hero, cta_band

ROOT = Path(__file__).resolve().parent.parent
P = "../"    # blog/index.html, projects/*.html (এক লেভেল গভীর)
P2 = "../../"  # blog/posts/*.html (দুই লেভেল গভীর)

BLOG_POSTS = [
    {
        "slug": "free-local-ai-setup",
        "date": "২৬ ডিসেম্বর ২০২৬", "date_en": "26 Dec 2026",
        "read": "৫ মিনিট", "read_en": "5 min",
        "img": "assets/img/stock-gallery-2.jpg",
        "tag": "লোকাল AI", "tag_en": "Local AI",
        "bn_title": "ফ্রি লোকাল AI: Ollama দিয়ে খরচমুক্ত কোডিং",
        "en_title": "Free Local AI: Zero-cost Coding with Ollama",
        "bn_ex": "API কী বা মাসিক বিল ছাড়াই নিজের কম্পিউটারে qwen2.5-coder চালিয়ে ওয়েবসাইট বানানোর অভিজ্ঞতা।",
        "en_ex": "How I built a website using qwen2.5-coder on my own machine — no API key, no monthly bill.",
        "sections": [
            ("কেন লোকাল AI?", "Why Local AI?",
             "প্রতিটি প্রম্পটে টোকেনের টাকা দিতে না হওয়ায় লোকাল মডেল দীর্ঘমেয়াদে সম্পূর্ণ ফ্রি। ইন্টারনেট না থাকলেও কাজ চলে, এবং নিজের ফাইল নিজের ডিস্কেই থাকে।",
             "No per-token charges make local models free in the long run. They work offline, and your files stay on your own disk."),
            ("সেটআপের ধাপ", "Setup Steps",
             "Ollama ইনস্টল করুন, মডেলগুলো বড় ড্রাইভে রাখতে `OLLAMA_MODELS=E:\\Ollama\\models` সেট করুন, তারপর `ollama pull qwen2.5-coder:3b` চালিয়ে `ollama serve` শুরু করুন।",
             "Install Ollama, set `OLLAMA_MODELS=E:\\Ollama\\models` to keep large files off C:, run `ollama pull qwen2.5-coder:3b`, then start `ollama serve`."),
            ("ফলাফল", "Result",
             "`qwen2.5-coder:3b` (১.৯ GB) দৈনন্দিন কোডিংয়ের জন্য দ্রুত, আর জটিল কাজে `qwen3:4b` (২.৫ GB) ব্যবহার করি। সব মডেল E: ড্রাইভে, C: ড্রাইভে ০ MB অবশিষ্ট।",
             "`qwen2.5-coder:3b` (1.9 GB) is fast for daily coding; `qwen3:4b` (2.5 GB) handles harder tasks. All models live on E:, leaving 0 MB leftovers on C:."),
        ],
    },
    {
        "slug": "bilingual-portfolio",
        "date": "২৫ ডিসেম্বর ২০২৬", "date_en": "25 Dec 2026",
        "read": "৪ মিনিট", "read_en": "4 min",
        "img": "assets/img/stock-project-1.jpg",
        "tag": "ওয়েব ডিজাইন", "tag_en": "Web Design",
        "bn_title": "দ্বিভাষিক মাল্টি-পেজ পোর্টফোলিও বানানোর গল্প",
        "en_title": "Building a Bilingual Multi-page Portfolio",
        "bn_ex": "একই কোডে বাংলা ও ইংরেজি, ডার্ক মোড, ফ্রি স্টক ছবি ও লোকাল ভিডিও — সবকিছু এক পেজে নয়, সুবিন্যস্ত  পেজে।",
        "en_ex": "One codebase for Bengali and English, dark mode, free stock photos, and a locally made video — organized into proper pages.",
        "sections": [
            ("এক পেজ থেকে মাল্টি-পেজ", "From One Page to Many",
             "প্রথমে সব ফিচার এক পেজে ছিল। পাঠকের সুবিধার্থে হোম, সম্পর্কে, স্কিলস, প্রজেক্ট, প্রশংসা, এফএকিউ ও যোগাযোগ — ৭টি পেজে ভাগ করে একই শেয়ার্ড হেডার/ফুটার ব্যবহার করি।",
             "Everything started on one page. For readability I split it into 7 pages with a shared header/footer built from one Python script."),
            ("ভাষা ও থিম", "Language & Theme",
             "`data-bn` / `data-en` অ্যাট্রিবিউট ও `data-lang-block` দিয়ে পুরো সাইট এক ক্লিকে বাংলা↔ইংরেজি হয়; পছন্দ `localStorage`-এ থাকে। ডার্ক মোডের জন্য CSS ভ্যারিয়েবল ব্যবহার করেছি।",
             "`data-bn`/`data-en` attributes and `data-lang-block` switch the whole site instantly; preferences persist in `localStorage`. CSS variables power dark mode."),
            ("ডেমো মিডিয়া", "Demo Media",
             "ফ্রি `picsum.photos` ছবি লোকালে নামিয়ে রাখা হয়েছে, আর `imageio-ffmpeg` দিয়ে ৮ সেকেন্ডের MP4 বানানো হয়েছে — অফলাইনেও সাইট পূর্ণাঙ্গ দেখায়।",
             "Free `picsum.photos` images are downloaded locally and an 8-second MP4 was made with `imageio-ffmpeg`, so the site looks complete offline."),
        ],
    },
    {
        "slug": "udvash-branch-maps",
        "date": "২০ ডিসেম্বর ২০২৬", "date_en": "20 Dec 2026",
        "read": "৩ মিনিট", "read_en": "3 min",
        "img": "assets/img/stock-project-3.jpg",
        "tag": "পাইথন ও ডেটা", "tag_en": "Python & Data",
        "bn_title": "১৩৮টি উদবাশ শাখার ম্যাপ লিংক কীভাবে তৈরি করলাম",
        "en_title": "Generating 138 Udvash Branch Map Links",
        "bn_ex": "শাখার নাম থেকে সরাসরি গুগল ম্যাপ সার্চ লিংক বানানোর ছোট্ট পাইথন স্ক্রিপ্ট ও CSV আউটপুট।",
        "en_ex": "A small Python script that turns branch names into direct Google Maps search links plus a CSV export.",
        "sections": [
            ("সমস্যা", "The Problem",
             "উদবাশ ওয়েবসাইটে শাখার ম্যাপ দেখা যাচ্ছিল না («Map Not Found»)। শিক্ষার্থীদের জন্য সব শাখার ঠিকানা এক জায়গায় চাই ছিল।",
             "The Udvash website showed «Map Not Found», so students needed all branch addresses collected in one place."),
            ("সমাধান", "The Solution",
             "শাখার তালিকা সংগ্রহ করে নামটি URL-এনকোড করে `https://www.google.com/maps/search/?api=1&query=...` ফরম্যাটে ১৩৮টি লিংক তৈরি করি।",
             "I collected the branch names, URL-encoded each, and built 138 links in the `https://www.google.com/maps/search/?api=1&query=...` format."),
            ("আউটপুট", "Output",
             "`udvash-branch-maps.html` (খোঁজার সুবিধাসহ তালিকা) এবং `udvash-branch-maps.csv` (স্প্রেডশিটে ব্যবহারযোগ্য) — দুটোই এই রেপোতে আছে।",
             "`udvash-branch-maps.html` (searchable list) and `udvash-branch-maps.csv` (spreadsheet-ready) — both are in this repo."),
        ],
    },
    {
        "slug": "quran-api-portfolio",
        "date": "২৬ ডিসেম্বর ২০২৬", "date_en": "26 Dec 2026",
        "read": "৫ মিনিট", "read_en": "5 min",
        "img": "assets/img/stock-about.jpg",
        "tag": "ফ্রি API", "tag_en": "Free API",
        "bn_title": "ফ্রি কুরআন API দিয়ে ১১৪ সুরা যোগ করার অভিজ্ঞতা",
        "en_title": "Adding All 114 Surahs with a Free Quran API",
        "bn_ex": "আরবি উসমানী লেখা, বাংলা অনুবাদ, ফোনেটিক উচ্চারণ ও তিলাওয়াতের অডিও — কোনো খরচ ছাড়াই।",
        "en_ex": "Uthmani Arabic, Bengali translation, phonetic pronunciation, and recitation audio — at zero cost.",
        "sections": [
            ("উৎস নির্বাচন", "Choosing the Source",
             "`api.alquran.cloud` সম্পূর্ণ ফ্রি, CORS খোলা এবং কোনো API কী লাগে না। একই কলে `quran-uthmani`, `en.transliteration`, `bn.bengali` (মুহিউদ্দীন খান) ও `ar.alafasy` আয়াতভিত্তিক অডিও পাওয়া যায়।",
             "`api.alquran.cloud` is free, CORS-enabled, and needs no key. One call returns `quran-uthmani`, `en.transliteration`, `bn.bengali` (Muhiuddin Khan), and `ar.alafasy` per-ayah audio."),
            ("বাংলা উচ্চারণ", "Bengali Pronunciation",
             "আরবি উসমানী লেখা থেকে একটি ছোট পাইথন ম্যাপিং দিয়ে সব ৬২৩৬ আয়াতের আনুমানিক বাংলা ফোনেটিক উচ্চারণ তৈরি করা হয়েছে। নিখুঁত তিলাওয়াতের জন্য অডিওই নির্ভরযোগ্য — সাইটে এটি স্পষ্টভাবে উল্লেখ আছে।",
             "A small Python mapping generates approximate Bengali phonetic pronunciation for all 6,236 ayahs from Uthmani text. The UI clearly notes that audio is authoritative for precise recitation."),
            ("অডিও ও অফলাইন", "Audio & Offline",
             "পুরো সুরার MP3 (Quran Central CDN) এবং আয়াতভিত্তিক প্লে বাটন আছে; কারি বদলানো যায়। দেখা সুরাগুলো লোকাল ক্যাশে ও PWA সার্ভিস ওয়ার্কারে সংরক্ষিত হয়।",
             "Full-surah MP3 (Quran Central CDN) and per-ayah play buttons are included, with reciter selection. Visited surahs are cached locally via the PWA service worker."),
        ],
    },
]

PROJECT_DETAILS = [
    {
        "slug": "portfolio", "title_bn": "মাল্টি-পেজ পোর্টফোলিও", "title_en": "Multi-page Portfolio",
        "img": "assets/img/stock-project-1.jpg", "cat": "ওয়েবসাইট", "cat_en": "Website",
        "href": "index.html", "tech": "HTML5 · CSS3 · JavaScript · Python",
        "problem_bn": "এক পেজে সব ফিচার রাখলে নেভিগেশন কঠিন হয় এবং সার্চ ইঞ্জিনে পেজ র‍্যাঙ্কিং কমে।",
        "problem_en": "Putting every feature on one page makes navigation hard and hurts discoverability.",
        "solution_bn": "৭টি স্ট্যাটিক পেজ + শেয়ার্ড কম্পনেন্ট বিল্ডার, দ্বিভাষিক সাপোর্ট, ডার্ক মোড, সার্চ, PWA ও SEO।",
        "solution_en": "7 static pages generated from a shared component builder, with bilingual support, dark mode, search, PWA, and SEO.",
        "outcome_bn": "সম্পূর্ণ অফলাইন-রেডি, ০ টাকা খরচ, GitHub Pages-এ সরাসরি হোস্টযোগ্য।",
        "outcome_en": "Fully offline-ready, zero cost, and directly hostable on GitHub Pages.",
        "points": [
            ("একই বিল্ডার থেকে সব পেজ", "All pages from one builder"),
            ("সার্চ ইনডেক্স (Ctrl+K)", "Offline search index (Ctrl+K)"),
            ("প্রিন্ট-ফ্রেন্ডলি CSS", "Print-friendly CSS"),
        ],
    },
    {
        "slug": "udvash-branch-maps", "title_bn": "উদবাশ শাখা ম্যাপ (১৩৮)", "title_en": "Udvash Branch Maps (138)",
        "img": "assets/img/stock-project-3.jpg", "cat": "টুল", "cat_en": "Tool",
        "href": "udvash-branch-maps.html", "tech": "Python · HTML · CSV · Google Maps",
        "problem_bn": "অফিশিয়াল সাইটে শাখার ম্যাপ লোড হচ্ছিল না («Map Not Found»), ফলে শিক্ষার্থীদের সঠিক ঠিকানা খুঁজতে অসুবিধা হতো।",
        "problem_en": "The official site showed «Map Not Found», making it difficult for students to locate branches.",
        "solution_bn": "১৩৮টি শাখার তালিকা থেকে সরাসরি গুগল ম্যাপ সার্চ লিংক ও CSV জেনারেটর তৈরি করেছি।",
        "solution_en": "Built a generator producing direct Google Maps search links and a CSV for all 138 branches.",
        "outcome_bn": "এক পেজে খোঁজাযোগ্য তালিকা + ডাউনলোডযোগ্য CSV; কোনো লগইন বা পেইড সার্ভিস লাগে না।",
        "outcome_en": "A searchable one-page list plus downloadable CSV; no login or paid service needed.",
        "points": [("১৩৮টি ম্যাপ লিংক", "138 map links"), ("CSV এক্সপোর্ট", "CSV export"), ("অফলাইন HTML", "Offline HTML")],
    },
    {
        "slug": "cag-demo-form", "title_bn": "CAG আবেদন ফর্ম ডেমো", "title_en": "CAG Application Form Demo",
        "img": "assets/img/stock-project-4.jpg", "cat": "ডেমো", "cat_en": "Demo",
        "href": "cag-demo-form.html", "tech": "HTML5 · CSS3 · JavaScript",
        "problem_bn": "সরকারি ফর্মের ফিল্ড ও লেআউট বুঝতে আসল সাইটে তথ্য দিয়ে ক্লিক করা ঝুঁকিপূর্ণ।",
        "problem_en": "Testing a live government form with real data is risky and can cause accidental submission.",
        "solution_bn": "আসল ডিজাইন অনুসরণ করে সম্পূর্ণ অফলাইন, ডেমো-ডেটা-only HTML ফর্ম তৈরি করা হয়েছে। ক্যাপচা ও জমা বাটন ইচ্ছে করেই নিষ্ক্রিয়।",
        "solution_en": "Recreated the layout as a fully offline, demo-data-only HTML form. Captcha and submission are intentionally disabled.",
        "outcome_bn": "নিরাপদভাবে ইন্টারফেস পড়া ও বোঝা যায়; কোনো তথ্য সার্ভারে পাঠানো হয়নি বা জমা দেওয়া হয়নি।",
        "outcome_en": "The interface can be studied safely; nothing was ever sent or submitted.",
        "points": [("কোনো জমা নেই", "Never submitted"), ("ক্যাপচা ফাঁকা", "Captcha left blank"), ("অফলাইন ফাইল", "Offline file")],
    },
    {
        "slug": "demo-video", "title_bn": "ডেমো ভিডিও শোকেস", "title_en": "Demo Video Showcase",
        "img": "assets/img/demo-project-2.jpg", "cat": "মিডিয়া", "cat_en": "Media",
        "href": "assets/video/demo-showcase.mp4", "tech": "Python · Pillow · imageio-ffmpeg",
        "problem_bn": "পেইড ভিডিও/ইমেজ API ছাড়া পোর্টফোলিওতে আকর্ষণীয় ভিডিও যোগ করা কঠিন মনে হয়।",
        "problem_en": "Adding an attractive showcase video without paid media APIs seems difficult.",
        "solution_bn": "ফ্রি স্টক ও AI ডেমো ছবি ক্রপ/গ্রেডিং করে Pillow + ffmpeg দিয়ে Ken Burns ও ক্রসফেডসহ ৮ সেকেন্ডের MP4 তৈরি করেছি।",
        "solution_en": "Cropped and graded free stock + AI demo images into an 8-second MP4 with Ken Burns motion and crossfades using Pillow + ffmpeg.",
        "outcome_bn": "৯৬০×৫৪০, ২৪ fps, ~৪০০ KB MP4 — হোম পেজে অটোপ্লে, সম্পূর্ণ লোকালে পুনরায় তৈরিযোগ্য।",
        "outcome_en": "960×540, 24 fps, ~400 KB MP4 — autoplays on the home page and is fully reproducible locally.",
        "points": [("৮ সেকেন্ড MP4", "8-second MP4"), ("পুনরায় তৈরিযোগ্য স্ক্রিপ্ট", "Reproducible script"), ("০ টাকা খরচ", "Zero cost")],
    },
    {
        "slug": "animation-generator", "title_bn": "অ্যানিমেশন জেনারেটর", "title_en": "Animation Generator",
        "img": "assets/img/demo-project-3.jpg", "cat": "টুল", "cat_en": "Tool",
        "href": "make_demo_anim.py", "tech": "Python · Pillow",
        "problem_bn": "ছোট ডেমো GIF বানাতে বারবার ম্যানুয়াল ফ্রেম আঁকতে হতো।",
        "problem_en": "Creating small demo GIFs manually frame by frame was repetitive.",
        "solution_bn": "Pillow দিয়ে গ্রেডিয়েন্ট, টেক্সট ও সরল জ্যামিতি অ্যানিমেট করে GIF রেন্ডার করার স্ক্রিপ্ট।",
        "solution_en": "A Pillow script that animates gradients, text, and simple geometry into a GIF.",
        "outcome_bn": "`demo_anim.gif` তৈরি হয়েছে; কয়েক লাইন কোড বদলে নতুন অ্যানিমেশন বানানো যায়।",
        "outcome_en": "Produced `demo_anim.gif`; a few lines of code produce new variations.",
        "points": [("Pillow GIF", "Pillow GIF"), ("কাস্টমাইজযোগ্য", "Customizable"), ("ফ্রি লাইব্রেরি", "Free library")],
    },
    {
        "slug": "demo-media", "title_bn": "ডেমো মিডিয়া সেট", "title_en": "Demo Media Set",
        "img": "assets/img/demo-project-4.jpg", "cat": "ডেমো", "cat_en": "Demo",
        "href": "gallery/index.html", "tech": "picsum.photos · Pillow · Python",
        "problem_bn": "ফটো ছাড়া পোর্টফোলিও কাঁচা লাগে, কিন্তু স্টক ফটোর জন্য টাকা দিতে চাই না।",
        "problem_en": "A portfolio without photos looks bare, but paid stock photos are unnecessary.",
        "solution_bn": "ফ্রি র‍্যান্ডম স্টক (`picsum.photos`, Unsplash লাইসেন্স) ডাউনলোড করে লোকালে রেখে ক্রপ/গ্রেডিং করা হয়েছে।",
        "solution_en": "Downloaded free random stock (`picsum.photos`, Unsplash license) locally and applied crop/grading.",
        "outcome_bn": "১৮+৮ = ২৬টি লোকাল ডেমো ছবি + ৩০টির গ্যালারি; ইন্টারনেট ছাড়াও সব দেখা যায়।",
        "outcome_en": "18 site photos + a 30-photo gallery, all local and viewable offline.",
        "points": [("ফ্রি স্টক লাইসেন্স", "Free stock license"), ("লোকালে সংরক্ষিত", "Saved locally"), ("গ্যালারি + লাইটবক্স", "Gallery + lightbox")],
    },
]


def codeify(s):
    """ব্যাকটিক-ঘেরা অংশকে <code> ট্যাগে রূপান্তর।"""
    import re
    return re.sub(r'`([^`]+)`', r'<code>\1</code>', s)


def bilingual_block(bn, en, tag="p"):
    return (f'<{tag} data-lang-block="bn">{codeify(bn)}</{tag}>\n'
            f'<{tag} data-lang-block="en" hidden>{codeify(en)}</{tag}>')


def build_blog_index():
    cards = []
    for p in BLOG_POSTS:
        cards.append(f'''<article class="project-card blog-card reveal">
    <div class="project-media"><img src="{P}{p['img']}" alt="{escape(p['bn_title'])}" loading="lazy">
        <div class="tag-row"><span class="tag" {t(p['tag'], p['tag_en'])}</span></div></div>
    <div class="project-body">
        <div class="blog-meta"><span>📅 {p['date']} / {p['date_en']}</span><span>⏱ {p['read']} / {p['read_en']}</span></div>
        <h3 {t(p['bn_title'], p['en_title'])}</h3>
        <p {t(p['bn_ex'], p['en_ex'])}</p>
        <div class="project-foot"><a href="posts/{p['slug']}.html" {t("পড়ুন →", "Read →")}</a><small>📝 Blog</small></div>
    </div>
</article>''')
    body = (page_hero("লেখা", "Writings", "ব্লগ ও গাইড", "Blog & Guides",
                      "আস-সালামু আলাইকুম! ফ্রি টুলস, লোকাল AI ও ওয়েব ডেভেলপমেন্ট নিয়ে ছোট ছোট লেখা।",
                      "Assalamu Alaikum! Short write-ups on free tools, local AI, and web development.",
                      ("ব্লগ", "Blog"), prefix=P, active_href="blog/index.html")
            + f'''\n<section class="section">
    <div class="container">
        <div class="grid-2">{"".join(cards)}</div>
    </div>
</section>\n''' + cta_band(P))
    (ROOT / "blog").mkdir(parents=True, exist_ok=True)
    (ROOT / "blog" / "index.html").write_text(
        chrome("blog", "ব্লগ | জাকির", "ফ্রি টুলস, লোকাল AI ও ওয়েব নিয়ে জাকিরের লেখা", body,
               prefix=P, active_href="blog/index.html"), encoding="utf-8")
    print("Wrote blog/index.html")


def build_blog_posts():
    for i, p in enumerate(BLOG_POSTS):
        secs = []
        for bn_h, en_h, bn_p, en_p in p["sections"]:
            secs.append(bilingual_block(bn_h, en_h, "h2"))
            secs.append(bilingual_block(bn_p, en_p, "p"))
        prev_link = (f'<a class="btn btn-outline" href="{BLOG_POSTS[i-1]["slug"]}.html" {t("← আগের লেখা", "← Previous")}</a>'
                     if i > 0 else "")
        next_link = (f'<a class="btn btn-primary" href="{BLOG_POSTS[i+1]["slug"]}.html" {t("পরের লেখা →", "Next →")}</a>'
                     if i < len(BLOG_POSTS) - 1 else "")
        body = (page_hero(p["tag"], p["tag_en"], p["bn_title"], p["en_title"],
                          f"{p['date']} · {p['read']} | {p['date_en']} · {p['read_en']}",
                          f"{p['date_en']} · {p['read_en']}",
                          ("ব্লগ", "Blog"), prefix=P2, active_href="blog/index.html")
                + f'''\n<section class="section">
    <div class="container article">
        <div class="blog-meta" style="margin-bottom:24px;">
            <span>📅 {p['date']} / {p['date_en']}</span>
            <span>⏱ {p['read']} / {p['read_en']}</span>
            <span>🏷 <span {t(p['tag'], p['tag_en'])}</span></span>
        </div>
        <img src="{P2}{p['img']}" alt="{escape(p['bn_title'])}" class="detail-hero-img">
        <div class="article-body reveal" style="margin-top:32px;">
            {bilingual_block("আস-সালামু আলাইকুম! আজকের লেখায় বিষয়টি সহজভাবে তুলে ধরছি।", "Assalamu Alaikum! Here is a simple walkthrough of today's topic.")}
            {"".join(secs)}
            {bilingual_block("আলহামদুলিল্লাহ। কোনো প্রশ্ন বা মতামত থাকলে যোগাযোগ পেজে লিখুন।", "Alhamdulillah. Feel free to share questions or feedback on the contact page.")}
        </div>
        <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:42px;padding-top:24px;border-top:1px solid var(--line);">
            <a class="btn btn-outline" href="{P2}blog/index.html" {t("← সব লেখা", "← All Posts")}</a>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">{prev_link}{next_link}</div>
        </div>
    </div>
</section>\n''' + cta_band(P2))
        (ROOT / "blog" / "posts").mkdir(parents=True, exist_ok=True)
        out = ROOT / "blog" / "posts" / f"{p['slug']}.html"
        out.write_text(chrome("blog-post", f"{p['bn_title']} | জাকির", p["bn_ex"], body,
                              prefix=P2, active_href="blog/index.html"), encoding="utf-8")
        print(f"Wrote blog/posts/{p['slug']}.html")


def build_project_details():
    for p in PROJECT_DETAILS:
        pts = "".join(f'<li><span {t(bn, en)}</span></li>' for bn, en in p["points"])
        body = (page_hero(p["cat"], p["cat_en"], p["title_bn"], p["title_en"],
                          "আস-সালামু আলাইকুম! প্রজেক্টটির লক্ষ্য, সমাধান ও ফলাফল সংক্ষেপে।",
                          "Assalamu Alaikum! A short case study of the goal, solution, and outcome.",
                          ("প্রজেক্ট", "Projects"), prefix=P, active_href="projects.html")
                + f'''\n<section class="section">
    <div class="container article">
        <img src="{P}{p['img']}" alt="{escape(p['title_bn'])}" class="detail-hero-img">
        <div class="info-grid">
            <div class="info-box reveal"><strong {t("সমস্যা / লক্ষ্য", "Problem / Goal")}</strong>{bilingual_block(p['problem_bn'], p['problem_en'])}</div>
            <div class="info-box reveal"><strong {t("সমাধান", "Solution")}</strong>{bilingual_block(p['solution_bn'], p['solution_en'])}</div>
            <div class="info-box reveal"><strong {t("ফলাফল", "Outcome")}</strong>{bilingual_block(p['outcome_bn'], p['outcome_en'])}</div>
            <div class="info-box reveal"><strong {t("প্রযুক্তি", "Tech Stack")}</strong><p>{p['tech']}</p></div>
        </div>
        <div class="card reveal" style="padding:26px;">
            <h3 style="margin-bottom:12px;" {t("মূল বৈশিষ্ট্য", "Highlights")}</h3>
            <ul style="margin-left:20px;color:var(--muted);">{pts}</ul>
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:22px;">
                <a class="btn btn-primary" href="{P}{p['href']}" target="_blank" rel="noopener" {t("লাইভ ডেমো / ফাইল খুলুন →", "Open Demo / File →")}</a>
                <a class="btn btn-outline" href="{P}projects.html" {t("← সব প্রজেক্ট", "← All Projects")}</a>
            </div>
        </div>
    </div>
</section>\n''' + cta_band(P))
        (ROOT / "projects").mkdir(parents=True, exist_ok=True)
        out = ROOT / "projects" / f"{p['slug']}.html"
        out.write_text(chrome("project-detail", f"{p['title_bn']} | জাকির", p["problem_bn"], body,
                              prefix=P, active_href="projects.html"), encoding="utf-8")
        print(f"Wrote projects/{p['slug']}.html")


if __name__ == "__main__":
    build_blog_index()
    build_blog_posts()
    build_project_details()
