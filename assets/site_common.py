"""জাকিরের পোর্টফোলিও — শেয়ার্ড হেডার/ফুটার/মেটা বিল্ডার।

সব পেজে একই ডিজাইন, নেভিগেশন, সার্চ মোডাল, PWA ও SEO মেটা নিশ্চিত করে।
`prefix` = "" (রুট পেজ) বা "../" (সাবফোল্ডারের পেজ)।
"""
from html import escape

ROOT_NAV = [
    ("index.html", "home", "হোম", "Home"),
    ("quran/index.html", "quran", "কুরআন", "Quran"),
    ("gallery/index.html", "gallery", "গ্যালারি", "Gallery"),
    ("blog/index.html", "blog", "ব্লগ", "Blog"),
    ("projects.html", "projects", "প্রজেক্ট", "Projects"),
    ("about.html", "about", "সম্পর্কে", "About"),
    ("faq.html", "faq", "এফএকিউ", "FAQ"),
    ("contact.html", "contact", "যোগাযোগ", "Contact"),
]

DRAWER_NAV = ROOT_NAV[:5] + [
    ("about.html", "about", "সম্পর্কে", "About"),
    ("skills.html", "skills", "স্কিলস", "Skills"),
    ("testimonials.html", "testimonials", "প্রশংসা", "Reviews"),
    ("faq.html", "faq", "এফএকিউ", "FAQ"),
    ("contact.html", "contact", "যোগাযোগ", "Contact"),
]


def t(bn, en):
    """বাংলা/ইংরেজি দ্বিভাষিক টেক্সট হেল্পার।"""
    return f'data-bn="{escape(bn, quote=True)}" data-en="{escape(en, quote=True)}">{escape(bn)}'


def span(bn, en):
    """ট্যাগের ভেতরে ইনলাইন দ্বিভাষিক টেক্সট।"""
    return f"<span {t(bn, en)}</span>"


def ph(bn, en):
    """placeholder + দ্বিভাষিক অ্যাট্রিবিউট।"""
    return (f'placeholder="{escape(bn, quote=True)}" '
            f'data-bn-ph="{escape(bn, quote=True)}" data-en-ph="{escape(en, quote=True)}"')


def chrome(page_id, title, desc, body, prefix="", extra_css="", extra_js="", active_href=None):
    p = prefix
    active_href = active_href or next((u for u, pid, _, _ in ROOT_NAV if pid == page_id), "")

    def nav_items(items):
        out = []
        for url, pid, bn, en in items:
            cls = ' class="active"' if url == active_href else ""
            out.append(f'<li><a href="{p}{url}"{cls} {t(bn, en)}</a></li>')
        return "\n            ".join(out)

    return f'''<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{escape(title)}</title>
    <meta name="description" content="{escape(desc)}">
    <meta name="theme-color" content="#0f766e">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{escape(title)}">
    <meta property="og:description" content="{escape(desc)}">
    <meta property="og:image" content="https://2zakir2.github.io/personal-website/assets/img/og-cover.jpg">
    <meta property="og:locale" content="bn_BD">
    <link rel="icon" type="image/svg+xml" href="{p}assets/img/favicon.svg">
    <link rel="apple-touch-icon" href="{p}assets/img/apple-touch-icon.png">
    <link rel="manifest" href="{p}manifest.json">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Noto+Naskh+Arabic:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="{p}assets/css/main.css?v=3">
    {extra_css.replace('{p}', p)}
</head>
<body data-page="{page_id}" data-root="{p}">
<div class="scroll-progress" id="scrollProgress"></div>

<header class="site-header">
    <div class="container nav-bar">
        <a href="{p}index.html" class="brand-mark">
            <span class="brand-icon">জ</span>
            <span><span {t("জাকির", "Jakir")}</span><small class="brand-sub" {t("ব্যক্তিগত পোর্টফোলিও", "Personal Portfolio")}</small></span>
        </a>
        <ul class="nav-links">
            {nav_items(ROOT_NAV)}
        </ul>
        <div class="nav-actions">
            <button class="icon-btn" data-search-open title="সার্চ (Ctrl+K)" aria-label="সার্চ">🔍</button>
            <button class="icon-btn" data-theme-toggle title="থিম (Ctrl+D)" aria-label="থিম পরিবর্তন"><span data-theme-icon>🌙</span></button>
            <button class="icon-btn" data-lang-toggle title="ভাষা পরিবর্তন" aria-label="ভাষা পরিবর্তন">EN</button>
            <a href="{p}contact.html" class="btn btn-primary btn-sm" {t("যোগাযোগ", "Contact")}</a>
            <button class="icon-btn burger" data-menu-open aria-label="মেনু">☰</button>
        </div>
    </div>
</header>

<div class="drawer-backdrop" id="drawerBackdrop"></div>
<aside class="mobile-drawer" id="mobileDrawer">
    <div class="drawer-head">
        <span class="brand-mark"><span class="brand-icon">জ</span> <span {t("জাকির", "Jakir")}</span></span>
        <button class="icon-btn" data-menu-close aria-label="বন্ধ">✕</button>
    </div>
    <ul class="drawer-links">
        {nav_items(DRAWER_NAV)}
    </ul>
    <div style="display:flex;gap:10px;margin-top:auto;">
        <button class="icon-btn" data-search-open aria-label="সার্চ">🔍</button>
        <button class="icon-btn" data-theme-toggle aria-label="থিম"><span data-theme-icon>🌙</span></button>
        <button class="icon-btn" data-lang-toggle aria-label="ভাষা">EN</button>
        <a href="{p}contact.html" class="btn btn-primary" style="flex:1;" {t("যোগাযোগ", "Contact")}</a>
    </div>
</aside>

<div class="search-modal" id="siteSearch" hidden>
    <div class="search-backdrop" data-search-close></div>
    <div class="search-panel" role="dialog" aria-modal="true" aria-label="সাইট সার্চ">
        <div class="search-field">
            <span>🔍</span>
            <input type="search" id="siteSearchInput" autocomplete="off"
                {ph("সব পেজ, প্রজেক্ট, প্রশ্ন ও লেখা খুঁজুন...", "Search all pages, projects, FAQs & posts...")}
                aria-label="সার্চ">
            <button class="icon-btn" data-search-close aria-label="বন্ধ" style="width:32px;height:32px;">✕</button>
        </div>
        <div class="search-results" id="siteSearchResults">
            <p class="search-hint" {t("টাইপ করুন অথবা Ctrl+K চাপুন। সব কিছু অফলাইনেই খোঁজা যায়।", "Start typing or press Ctrl+K. Everything is searchable offline.")}</p>
        </div>
        <div class="search-foot"><span {t("আস-সালামু আলাইকুম", "Assalamu Alaikum")}</span><span>Esc: {span("বন্ধ", "Close")}</span></div>
    </div>
</div>

<main>
{body}
</main>

<footer class="site-footer">
    <div class="container">
        <div class="footer-grid">
            <div>
                <a href="{p}index.html" class="brand-mark"><span class="brand-icon">জ</span> <span {t("জাকির ওয়েবসাইট", "Jakir Website")}</span></a>
                <p style="margin-top:14px;" {t("বাংলা ও ইংরেজিতে তৈরি প্রফেশনাল ব্যক্তিগত পোর্টফোলিও। সম্পূর্ণ ফ্রি টুলসে নির্মিত।", "A professional bilingual personal portfolio, built entirely with free tools.")}</p>
            </div>
            <div>
                <h4 {t("পেজসমূহ", "Pages")}</h4>
                <ul>
                    <li><a href="{p}about.html" {t("আমার সম্পর্কে", "About Me")}</a></li>
                    <li><a href="{p}skills.html" {t("স্কিলস", "Skills")}</a></li>
                    <li><a href="{p}testimonials.html" {t("প্রশংসা", "Reviews")}</a></li>
                    <li><a href="{p}faq.html" {t("সাধারণ প্রশ্ন", "FAQ")}</a></li>
                </ul>
            </div>
            <div>
                <h4 {t("নতুন ফিচার", "Features")}</h4>
                <ul>
                    <li><a href="{p}quran/index.html" {t("আল-কুরআন (১১৪ সুরা)", "Al-Quran (114 Surahs)")}</a></li>
                    <li><a href="{p}gallery/index.html" {t("ফটো গ্যালারি", "Photo Gallery")}</a></li>
                    <li><a href="{p}blog/index.html" {t("ব্লগ / লেখা", "Blog / Writings")}</a></li>
                    <li><a href="{p}projects.html" {t("প্রজেক্ট", "Projects")}</a></li>
                </ul>
            </div>
            <div>
                <h4 {t("যোগাযোগ ও ডেমো", "Contact & Demos")}</h4>
                <ul>
                    <li><a href="{p}udvash-branch-maps.html" {t("উদবাশ শাখা ম্যাপ", "Udvash Branch Maps")}</a></li>
                    <li><a href="{p}cag-demo-form.html" {t("CAG ফর্ম ডেমো", "CAG Form Demo")}</a></li>
                    <li><a href="{p}cv-jakir.txt" {t("সিভি ডাউনলোড", "Download CV")}</a></li>
                    <li><a href="https://github.com/2zakir2" target="_blank" rel="noopener">GitHub / 2zakir2</a></li>
                    <li><a href="mailto:zakir@example.com">zakir@example.com</a></li>
                </ul>
            </div>
        </div>
        <div class="footer-bottom">
            <p {t("© 2026 জাকির। সব অধিকার সংরক্ষিত।", "© 2026 Jakir. All rights reserved.")}</p>
            <p class="footer-salam">আস-সালামু আলাইকুম ও রহমাতুল্লাহি ও বরকাতুহু</p>
        </div>
    </div>
</footer>

<div class="cookie-banner" id="cookieBanner">
    <p {t("আপনার অভিজ্ঞতা উন্নত করতে লোকাল স্টোরেজ (থিম, ভাষা) ব্যবহার করা হয়। অস্বীকার করলে কোনো তথ্য সংরক্ষণ হবে না।", "We use local storage (theme, language) to improve your experience. No data is stored if you decline.")}</p>
    <div class="cookie-actions">
        <button class="btn btn-primary btn-sm" data-cookie-choice="accepted" {t("গ্রহণ করুন", "Accept")}</button>
        <button class="btn btn-outline btn-sm" data-cookie-choice="rejected" {t("প্রত্যাখ্যান করুন", "Decline")}</button>
    </div>
</div>
<button class="back-to-top" id="backToTop" aria-label="উপরে যান">↑</button>

<script src="{p}assets/js/main.js"></script>
<script src="{p}assets/js/search.js"></script>
{extra_js.replace('{p}', p)}
</body>
</html>
'''


def page_hero(bn_label, en_label, bn_title, en_title, bn_desc, en_desc, crumb,
              prefix="", active_href=None):
    p = prefix
    crumb_url = active_href or ""
    crumb_link = f'<a href="{p}{crumb_url}" {t(crumb[0], crumb[1])}</a><span>/</span>' if crumb_url else ""
    return f'''<section class="page-hero">
    <div class="container">
        <div class="breadcrumb"><a href="{p}index.html" {t("হোম", "Home")}</a><span>/</span>{crumb_link}<span {t(crumb[0], crumb[1])}</span></div>
        <span class="eyebrow" {t(bn_label, en_label)}</span>
        <h1 {t(bn_title, en_title)}</h1>
        <p {t(bn_desc, en_desc)}</p>
    </div>
</section>'''


def cta_band(prefix=""):
    p = prefix
    return f'''<section class="section">
    <div class="container">
        <div class="cta-band reveal">
            <h2 {t("একসাথে কিছু তৈরি করি?", "Let's build something together?")}</h2>
            <p {t("নতুন প্রজেক্ট, ওয়েবসাইট বা সহযোগিতার জন্য যোগাযোগ করুন। আস-সালামু আলাইকুম!", "Get in touch for a new project, website, or collaboration. Assalamu Alaikum!")}</p>
            <a href="{p}contact.html" class="btn btn-primary" {t("যোগাযোগ করুন →", "Get in Touch →")}</a>
        </div>
    </div>
</section>'''
