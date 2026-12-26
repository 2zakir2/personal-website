"""জাকিরের মাল্টি-পেজ পোর্টফোলিও বিল্ডার।

চালানো: python assets/build_pages.py
একই হেডার/ফুটার ও ডিজাইন থেকে ৭টি স্ট্যাটিক HTML পেজ তৈরি করে।
"""
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PAGES = [
    ("index.html", "home", "হোম", "Home", "জাকির | ব্যক্তিগত পোর্টফোলিও",
     "জাকিরের প্রফেশনাল বাংলা ও ইংরেজি ব্যক্তিগত পোর্টফোলিও ওয়েবসাইট"),
    ("about.html", "about", "সম্পর্কে", "About", "সম্পর্কে | জাকির", "জাকিরের পরিচয়, অভিজ্ঞতা ও মূল্যবোধ"),
    ("skills.html", "skills", "স্কিলস", "Skills", "স্কিলস | জাকির", "ওয়েব ডেভেলপমেন্ট, Python ও লোকাল AI স্কিলস"),
    ("projects.html", "projects", "প্রজেক্ট", "Projects", "প্রজেক্ট | জাকির", "জাকিরের প্রজেক্ট, টুল ও ডেমো"),
    ("testimonials.html", "testimonials", "প্রশংসা", "Reviews", "প্রশংসা | জাকির", "ক্লায়েন্ট ও সহকর্মীদের মতামত"),
    ("faq.html", "faq", "এফএকিউ", "FAQ", "সাধারণ প্রশ্ন | জাকির", "ওয়েবসাইট ও প্রজেক্ট সম্পর্কে সাধারণ প্রশ্ন"),
    ("contact.html", "contact", "যোগাযোগ", "Contact", "যোগাযোগ | জাকির", "জাকিরের সাথে যোগাযোগ করুন"),
]


def t(bn, en):
    """বাংলা/ইংরেজি দ্বিভাষিক টেক্সট হেল্পার।"""
    return f'data-bn="{escape(bn, quote=True)}" data-en="{escape(en, quote=True)}">{escape(bn)}'


def span(bn, en):
    """ট্যাগের ভেতরে ইনলাইন দ্বিভাষিক টেক্সট।"""
    return f"<span {t(bn, en)}></span>"


def ph(bn, en):
    """placeholder + দ্বিভাষিক অ্যাট্রিবিউট।"""
    return f'placeholder="{escape(bn, quote=True)}" data-bn-ph="{escape(bn, quote=True)}" data-en-ph="{escape(en, quote=True)}"'


def nav_item(page, bn, en, active):
    cls = ' class="active"' if active else ''
    return f'<li><a href="{page}"{cls} {t(bn, en)}</a></li>'


def chrome(page_id, title, desc, body):
    nav_html = "\n".join(nav_item(p, bn, en, pid == page_id) for p, pid, bn, en, _, _ in PAGES)
    drawer_html = "\n".join(
        f'<li><a href="{p}"{" class=\"active\"" if pid == page_id else ""} {t(bn, en)}</a></li>'
        for p, pid, bn, en, _, _ in PAGES
    )
    return f'''<!DOCTYPE html>
<html lang="bn">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{escape(title)}</title>
    <meta name="description" content="{escape(desc)}">
    <link rel="icon" type="image/svg+xml" href="assets/img/favicon.svg">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Bengali:wght@400;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="assets/css/main.css">
</head>
<body data-page="{page_id}">
<div class="scroll-progress" id="scrollProgress"></div>

<header class="site-header">
    <div class="container nav-bar">
        <a href="index.html" class="brand-mark">
            <span class="brand-icon">জ</span>
            <span><span {t("জাকির", "Jakir")}></span><small class="brand-sub" {t("ব্যক্তিগত পোর্টফোলিও", "Personal Portfolio")}></small></span>
        </a>
        <ul class="nav-links">
            {nav_html}
        </ul>
        <div class="nav-actions">
            <button class="icon-btn" data-theme-toggle title="থিম (Ctrl+D)" aria-label="থিম পরিবর্তন"><span data-theme-icon>🌙</span></button>
            <button class="icon-btn" data-lang-toggle title="ভাষা পরিবর্তন" aria-label="ভাষা পরিবর্তন">EN</button>
            <a href="contact.html" class="btn btn-primary btn-sm" {t("যোগাযোগ", "Contact")}</a>
            <button class="icon-btn burger" data-menu-open aria-label="মেনু">☰</button>
        </div>
    </div>
</header>

<div class="drawer-backdrop" id="drawerBackdrop"></div>
<aside class="mobile-drawer" id="mobileDrawer">
    <div class="drawer-head">
        <span class="brand-mark"><span class="brand-icon">জ</span> <span {t("জাকির", "Jakir")}></span></span>
        <button class="icon-btn" data-menu-close aria-label="বন্ধ">✕</button>
    </div>
    <ul class="drawer-links">
        {drawer_html}
    </ul>
    <div style="display:flex;gap:10px;margin-top:auto;">
        <button class="icon-btn" data-theme-toggle aria-label="থিম"><span data-theme-icon>🌙</span></button>
        <button class="icon-btn" data-lang-toggle aria-label="ভাষা">EN</button>
        <a href="contact.html" class="btn btn-primary" style="flex:1;" {t("যোগাযোগ", "Contact")}</a>
    </div>
</aside>

<main>
{body}
</main>

<footer class="site-footer">
    <div class="container">
        <div class="footer-grid">
            <div>
                <a href="index.html" class="brand-mark"><span class="brand-icon">জ</span> <span {t("জাকির ওয়েবসাইট", "Jakir Website")}></span></a>
                <p style="margin-top:14px;" {t("বাংলা ও ইংরেজিতে তৈরি প্রফেশনাল ব্যক্তিগত পোর্টফোলিও। সম্পূর্ণ ফ্রি টুলসে নির্মিত।", "A professional bilingual personal portfolio, built entirely with free tools.")}</p>
            </div>
            <div>
                <h4 {t("পেজসমূহ", "Pages")}</h4>
                <ul>
                    <li><a href="about.html" {t("আমার সম্পর্কে", "About Me")}</a></li>
                    <li><a href="skills.html" {t("স্কিলস", "Skills")}</a></li>
                    <li><a href="projects.html" {t("প্রজেক্ট", "Projects")}</a></li>
                    <li><a href="faq.html" {t("সাধারণ প্রশ্ন", "FAQ")}</a></li>
                </ul>
            </div>
            <div>
                <h4 {t("প্রজেক্ট", "Projects")}</h4>
                <ul>
                    <li><a href="udvash-branch-maps.html" {t("উদবাশ শাখা ম্যাপ", "Udvash Branch Maps")}</a></li>
                    <li><a href="cag-demo-form.html" {t("CAG ফর্ম ডেমো", "CAG Form Demo")}</a></li>
                    <li><a href="cv-jakir.txt" {t("সিভি ডাউনলোড", "Download CV")}</a></li>
                </ul>
            </div>
            <div>
                <h4 {t("যোগাযোগ", "Get in Touch")}</h4>
                <ul>
                    <li><a href="https://github.com/2zakir2" target="_blank" rel="noopener">GitHub / 2zakir2</a></li>
                    <li><a href="mailto:zakir@example.com">zakir@example.com</a></li>
                    <li><a href="contact.html" {t("বার্তা পাঠান", "Send a Message")}</a></li>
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

<script src="assets/js/main.js"></script>
</body>
</html>
'''


def page_hero(bn_label, en_label, bn_title, en_title, bn_desc, en_desc, crumb):
    return f'''<section class="page-hero">
    <div class="container">
        <div class="breadcrumb"><a href="index.html" {t("হোম", "Home")}</a><span>/</span><span {t(crumb[0], crumb[1])}></span></div>
        <span class="eyebrow" {t(bn_label, en_label)}></span>
        <h1 {t(bn_title, en_title)}</h1>
        <p {t(bn_desc, en_desc)}</p>
    </div>
</section>'''


def cta_band():
    return f'''<section class="section">
    <div class="container">
        <div class="cta-band reveal">
            <h2 {t("একসাথে কিছু তৈরি করি?", "Let's build something together?")}</h2>
            <p {t("নতুন প্রজেক্ট, ওয়েবসাইট বা সহযোগিতার জন্য যোগাযোগ করুন। আস-সালামু আলাইকুম!", "Get in touch for a new project, website, or collaboration. Assalamu Alaikum!")}</p>
            <a href="contact.html" class="btn btn-primary" {t("যোগাযোগ করুন →", "Get in Touch →")}</a>
        </div>
    </div>
</section>'''


# ------------------------------------------------------------------
# ১. হোম
# ------------------------------------------------------------------
home = f'''<section class="hero">
    <div class="container hero-grid">
        <div class="reveal active">
            <span class="eyebrow">✨ {span("আস-সালামু আলাইকুম", "Assalamu Alaikum")}</span>
            <h1><span class="salam" {t("আস-সালামু আলাইকুম", "Assalamu Alaikum")}></span>{span("আমি জাকির, একজন ওয়েব ডেভেলপার", "I am Jakir, a Web Developer")}</h1>
            <p class="hero-lead" {t("বাংলা ও ইংরেজিতে পরিষ্কার, দ্রুত ও আধুনিক ওয়েবসাইট তৈরি করি। ওপেন সোর্স, লোকাল AI এবং ফ্রি টুলস দিয়ে কাজ করতে ভালোবাসি।", "I build clean, fast, modern websites in Bengali and English. I love working with open source, local AI, and free tools.")}</p>
            <div class="hero-cta">
                <a href="projects.html" class="btn btn-primary" {t("প্রজেক্ট দেখুন →", "View Projects →")}</a>
                <a href="about.html" class="btn btn-outline" {t("আমার সম্পর্কে", "About Me")}</a>
                <a href="cv-jakir.txt" download="cv-jakir.txt" class="btn btn-outline" {t("সিভি ডাউনলোড", "Download CV")}</a>
            </div>
            <div class="hero-meta">
                <span>📍 {span("বাংলাদেশ", "Bangladesh")}</span>
                <span>💻 {span("ওপেন সোর্স", "Open Source")}</span>
                <span>🤲 {span("সালামসহ", "With Salam")}</span>
            </div>
        </div>
        <div class="media-card reveal active">
            <div class="media-frame" id="heroMediaFrame">
                <span class="media-badge"><span class="live-dot"></span> {span("ডেমো ভিডিও", "Demo Video")}</span>
                <video autoplay muted loop playsinline poster="assets/img/showcase-poster.jpg" aria-label="ডেমো শোকেস ভিডিও">
                    <source src="assets/video/demo-showcase.mp4" type="video/mp4">
                </video>
                <img src="assets/img/stock-hero.jpg" alt="ডেমো ফটো" hidden>
            </div>
            <div class="media-caption">
                <span id="mediaCaption" {t("জাকির | পোর্টফোলিও শোকেস (ডেমো ভিডিও)", "Jakir | Portfolio Showcase (Demo Video)")}></span>
                <small>{span("নিচের ছবিতে ক্লিক করুন", "Click a thumbnail")}</small>
            </div>
            <div class="media-thumbs">
                <img src="assets/img/showcase-poster.jpg" data-media-target="video" data-caption="জাকির | পোর্টফোলিও শোকেস (ডেমো ভিডিও) | Jakir | Portfolio Showcase (Demo Video)" class="active" alt="ভিডিও">
                <img src="assets/img/stock-hero.jpg" data-media-target="assets/img/stock-hero.jpg" data-caption="ডেমো ফটো ১ — স্টুডিও | Demo Photo 1 — Studio" alt="ডেমো ১">
                <img src="assets/img/stock-about.jpg" data-media-target="assets/img/stock-about.jpg" data-caption="ডেমো ফটো ২ — ওয়ার্কস্পেস | Demo Photo 2 — Workspace" alt="ডেমো ২">
                <img src="assets/img/demo-hero.jpg" data-media-target="assets/img/demo-hero.jpg" data-caption="ডেমো ফটো ৩ — AI জেনারেটেড | Demo Photo 3 — AI Generated" alt="ডেমো ৩">
            </div>
        </div>
    </div>
</section>

<section class="section section-alt">
    <div class="container stats-strip">
        <div class="stat-card reveal"><div class="stat-value" data-counter data-target="7">0</div><div class="stat-label" {t("সম্পন্ন প্রজেক্ট", "Completed Projects")}</div></div>
        <div class="stat-card reveal"><div class="stat-value" data-counter data-target="3">0</div><div class="stat-label" {t("বছরের অভিজ্ঞতা", "Years of Experience")}</div></div>
        <div class="stat-card reveal"><div class="stat-value" data-counter data-target="138">0</div><div class="stat-label" {t("উদবাশ শাখা ম্যাপ", "Udvash Branch Maps")}</div></div>
        <div class="stat-card reveal"><div class="stat-value" data-counter data-target="100">0</div><div class="stat-label" {t("% নিজস্ব কোড", "% Original Code")}</div></div>
    </div>
</section>

<section class="section">
    <div class="container">
        <div class="section-head reveal">
            <span class="eyebrow" {t("নির্বাচিত কাজ", "Selected Work")}</span>
            <h2 {t("ফিচার্ড প্রজেক্ট", "Featured Projects")}</h2>
            <p {t("বাস্তব সমস্যা সমাধানে তৈরি কয়েকটি প্রজেক্ট (ডেমো ছবিসহ)", "A few projects built to solve real problems (with demo imagery)")}</p>
        </div>
        <div class="grid-3">
            <article class="project-card reveal">
                <div class="project-media"><img src="assets/img/stock-project-3.jpg" alt="উদবাশ শাখা ম্যাপ ডেমো ফটো" loading="lazy"><div class="tag-row"><span class="tag" {t("ডেটা ও ম্যাপ", "Data & Maps")}</span></div></div>
                <div class="project-body"><h3 {t("উদবাশ শাখা ম্যাপ", "Udvash Branch Maps")}</h3><p {t("সারাদেশের ১৩৮টি উদবাশ শাখার গুগল ম্যাপ লিংক এক পেজে।", "Google Maps links for 138 Udvash branches across Bangladesh in one page.")}</p><div class="project-foot"><a href="udvash-branch-maps.html" {t("দেখুন →", "View →")}</a><small>HTML / CSV</small></div></div>
            </article>
            <article class="project-card reveal">
                <div class="project-media"><img src="assets/img/stock-project-4.jpg" alt="CAG ফর্ম ডেমো ফটো" loading="lazy"><div class="tag-row"><span class="tag" {t("ফর্ম ডিজাইন", "Form Design")}</span></div></div>
                <div class="project-body"><h3 {t("CAG আবেদন ফর্ম ডেমো", "CAG Application Form Demo")}</h3><p {t("অডিটর জেনারেলের আবেদন ফর্মের আসল ডিজাইন অনুসরণ করে তৈরি অফলাইন ডেমো।", "An offline demo recreating the Junior Auditor application form design.")}</p><div class="project-foot"><a href="cag-demo-form.html" {t("দেখুন →", "View →")}</a><small>HTML / CSS / JS</small></div></div>
            </article>
            <article class="project-card reveal">
                <div class="project-media"><img src="assets/img/stock-project-1.jpg" alt="পোর্টফোলিও ডেমো ফটো" loading="lazy"><div class="tag-row"><span class="tag" {t("ওয়েবসাইট", "Website")}</span></div></div>
                <div class="project-body"><h3 {t("মাল্টি-পেজ পোর্টফোলিও", "Multi-page Portfolio")}</h3><p {t("দ্বিভাষিক, ডার্ক মোড, ডেমো ফটো ও ভিডিওসহ এই ওয়েবসাইটটি।", "This bilingual website with dark mode, demo photos, and video.")}</p><div class="project-foot"><a href="projects.html" {t("আরো দেখুন →", "More →")}</a><small>HTML / CSS / JS</small></div></div>
            </article>
        </div>
    </div>
</section>

<section class="section section-alt">
    <div class="container">
        <div class="section-head reveal"><span class="eyebrow" {t("পদ্ধতি", "Process")}</span><h2 {t("কীভাবে কাজ করি", "How I Work")}</h2></div>
        <div class="grid-3">
            <div class="card reveal"><div class="card-icon">🔎</div><h3 {t("প্রয়োজন বোঝা", "Understand")}</h3><p {t("লক্ষ্য, ব্যবহারকারী এবং প্রয়োজনীয়তা স্পষ্ট করে পরিকল্পনা তৈরি।", "Clarify goals, audience, and requirements before planning.")}</p></div>
            <div class="card reveal"><div class="card-icon">🎨</div><h3 {t("পরিষ্কার ডিজাইন", "Clean Design")}</h3><p {t("মোবাইল-ফার্স্ট, অ্যাক্সেসিবল এবং দ্রুত লোড হওয়া ইন্টারফেস।", "Mobile-first, accessible, and fast-loading interface.")}</p></div>
            <div class="card reveal"><div class="card-icon">🚀</div><h3 {t("ডিপ্লয় ও যত্ন", "Deploy & Care")}</h3><p {t("গিটহাবে কোড, ডকুমেন্টেশন ও প্রয়োজনীয় আপডেট সহজ রাখা।", "Clean code on GitHub with docs and easy maintenance.")}</p></div>
        </div>
    </div>
</section>

{cta_band()}'''

# ------------------------------------------------------------------
# ২. সম্পর্কে
# ------------------------------------------------------------------
about = page_hero("পরিচয়", "Introduction", "আমার সম্পর্কে", "About Me",
                  "আস-সালামু আলাইকুম! আমি জাকির — ওপেন সোর্স ও আধুনিক ওয়েব প্রযুক্তিতে আগ্রহী একজন ডেভেলপার।",
                  "Assalamu Alaikum! I am Jakir — a developer passionate about open source and modern web technology.",
                  ("সম্পর্কে", "About")) + f'''
<section class="section">
    <div class="container grid-2" style="align-items:center;gap:48px;">
        <div class="reveal">
            <span class="eyebrow" {t("আলাপ", "Hello")}</span>
            <h2 style="font-size:clamp(1.7rem,3vw,2.3rem);margin-bottom:16px;" {t("সালাম, আমি জাকির", "Salam, I am Jakir")}</h2>
            <p style="color:var(--muted);margin-bottom:16px;" {t("আমি বাংলা ও ইংরেজি উভয় ভাষায় ব্যবহারকারী-বান্ধব ওয়েবসাইট তৈরি করি। HTML, CSS, JavaScript, Python এবং Git-এর মাধ্যমে ছোট থেকে মাঝারি প্রজেক্ট পরিকল্পনা, ডিজাইন ও বাস্তবায়ন করি।", "I build user-friendly websites in both Bengali and English. Using HTML, CSS, JavaScript, Python, and Git, I plan, design, and implement small to mid-sized projects.")}</p>
            <p style="color:var(--muted);margin-bottom:24px;" {t("লোকাল AI (Ollama) ও ফ্রি টুলস ব্যবহার করে খরচমুক্ত উন্নত সমাধান তৈরিতে আগ্রহী। বিশ্বাস করি — পরিষ্কার কোড ও সরল ডিজাইনই সেরা।", "I enjoy building zero-cost solutions with local AI (Ollama) and free tools. I believe clean code and simple design win.")}</p>
            <div class="grid-2" style="gap:14px;">
                <div class="card" style="padding:18px;"><strong {t("নাম", "Name")}</strong><p>জাকির / Jakir</p></div>
                <div class="card" style="padding:18px;"><strong {t("অবস্থান", "Location")}</strong><p {t("বাংলাদেশ", "Bangladesh")}</p></div>
                <div class="card" style="padding:18px;"><strong>GitHub</strong><p><a href="https://github.com/2zakir2" style="color:var(--brand);" target="_blank" rel="noopener">2zakir2</a></p></div>
                <div class="card" style="padding:18px;"><strong {t("ভাষা", "Languages")}</strong><p {t("বাংলা, ইংরেজি", "Bengali, English")}</p></div>
            </div>
        </div>
        <div class="reveal">
            <div class="media-card" style="padding:8px;">
                <div class="media-frame" style="aspect-ratio:1/1;"><img src="assets/img/stock-about.jpg" alt="ডেমো ফটো — ওয়ার্কস্পেস"></div>
                <div class="media-caption"><span>📷 {span("ডেমো ফটো — উন্মুক্ত স্টক (picsum.photos)", "Demo photo — free stock (picsum.photos)")}</span></div>
            </div>
        </div>
    </div>
</section>

<section class="section section-alt">
    <div class="container">
        <div class="section-head reveal"><h2 {t("যাত্রা ও অভিজ্ঞতা", "Journey & Experience")}</h2></div>
        <div class="timeline" style="max-width:760px;margin:0 auto;">
            <div class="timeline-item reveal"><span>2024 — {span("শুরু", "Start")}</span><h3 {t("ওয়েব ডেভেলপমেন্ট শুরু", "Started Web Development")}</h3><p {t("HTML, CSS ও JavaScript দিয়ে প্রথম ব্যক্তিগত প্রজেক্ট তৈরি।", "Built my first personal projects with HTML, CSS, and JavaScript.")}</p></div>
            <div class="timeline-item reveal"><span>2025 — {span("অটোমেশন", "Automation")}</span><h3 {t("Python ও ডেটা টুল", "Python & Data Tools")}</h3><p {t("উদবাশ শাখা তথ্য সংগ্রহ, CSV ও ম্যাপ লিংক জেনারেটর তৈরি।", "Created the Udvash branch scraper, CSV, and map link generator.")}</p></div>
            <div class="timeline-item reveal"><span>2026 — {span("লোকাল AI ও পোর্টফোলিও", "Local AI & Portfolio")}</span><h3 {t("ফ্রি টুলসে পূর্ণাঙ্গ সাইট", "Full Site with Free Tools")}</h3><p {t("Ollama, OpenCode ও GitHub ব্যবহার করে মাল্টি-পেজ দ্বিভাষিক পোর্টফোলিও ও ডেমো মিডিয়া।", "Built a multi-page bilingual portfolio and demo media using Ollama, OpenCode, and GitHub.")}</p></div>
        </div>
    </div>
</section>

<section class="section">
    <div class="container">
        <div class="section-head reveal"><h2 {t("ডেমো গ্যালারি", "Demo Gallery")}</h2><p {t("এই ছবিগুলো ডিজাইন প্রদর্শনের জন্য নেওয়া ফ্রি র‍্যান্ডম স্টক ছবি।", "These are free random stock photos used for design demonstration.")}</p></div>
        <div class="grid-3">
            <div class="card reveal" style="padding:10px;"><img src="assets/img/stock-gallery-1.jpg" alt="ডেমো গ্যালারি ১" style="width:100%;border-radius:10px;aspect-ratio:4/3;object-fit:cover;"><p style="padding:10px 6px 2px;" {t("কার্যস্থল", "Workspace")}</p></div>
            <div class="card reveal" style="padding:10px;"><img src="assets/img/stock-gallery-2.jpg" alt="ডেমো গ্যালারি ২" style="width:100%;border-radius:10px;aspect-ratio:4/3;object-fit:cover;"><p style="padding:10px 6px 2px;" {t("ডেস্ক সেটআপ", "Desk Setup")}</p></div>
            <div class="card reveal" style="padding:10px;"><img src="assets/img/demo-workshop.jpg" alt="AI ডেমো ছবি" style="width:100%;border-radius:10px;aspect-ratio:4/3;object-fit:cover;"><p style="padding:10px 6px 2px;" {t("AI জেনারেটেড ডেমো", "AI Generated Demo")}</p></div>
        </div>
    </div>
</section>

{cta_band()}'''

# ------------------------------------------------------------------
# ৩. স্কিলস
# ------------------------------------------------------------------
def skill_group(icon, title_bn, title_en, rows):
    rows_html = "\n".join(
        f'''<div class="skill-row"><div class="skill-top"><span {t(bn, en)}</span><span>{pct}%</span></div>
        <div class="skill-track"><div class="skill-fill" data-width="{pct}%"></div></div></div>'''
        for bn, en, pct in rows
    )
    return f'''<div class="card skill-group reveal"><h3>{icon} {span(title_bn, title_en)}</h3>{rows_html}</div>'''


skills = page_hero("দক্ষতা", "Expertise", "আমার স্কিলস", "My Skills",
                   "ফ্রন্টএন্ড থেকে লোকাল AI পর্যন্ত — যা যা ব্যবহার করে কাজ করি।",
                   "From frontend to local AI — the tools and skills I work with.",
                   ("স্কিলস", "Skills")) + f'''
<section class="section">
    <div class="container grid-3">
        {skill_group("🎨", "ফ্রন্টএন্ড", "Frontend", [
            ("HTML5 & সিম্যান্টিক মার্কআপ", "HTML5 & Semantic Markup", 95),
            ("CSS3, Flexbox, Grid", "CSS3, Flexbox, Grid", 92),
            ("JavaScript (ES6+)", "JavaScript (ES6+)", 86),
            ("রেসপন্সিভ ও অ্যাক্সেসিবিলিটি", "Responsive & Accessibility", 90),
        ])}
        {skill_group("⚙️", "প্রোগ্রামিং ও টুল", "Programming & Tools", [
            ("Python", "Python", 78),
            ("Node.js", "Node.js", 70),
            ("Git & GitHub", "Git & GitHub", 90),
            ("লোকাল সার্ভার ও বিল্ড", "Local Server & Build", 82),
        ])}
        {skill_group("🤖", "লোকাল AI ও ওয়ার্কফ্লো", "Local AI & Workflow", [
            ("Ollama (লোকাল মডেল)", "Ollama (Local Models)", 70),
            ("OpenCode", "OpenCode", 80),
            ("প্রম্পট ও ডকুমেন্টেশন", "Prompting & Documentation", 75),
            ("ফ্রি মিডিয়া জেনারেশন", "Free Media Generation", 72),
        ])}
    </div>
</section>

<section class="section section-alt">
    <div class="container">
        <div class="section-head reveal"><h2 {t("ব্যবহৃত প্রযুক্তি", "Tech Stack")}</h2><p {t("সবকিছু ফ্রি ও ওপেন সোর্স টুলসে", "Everything built with free and open-source tools")}</p></div>
        <div class="grid-3">
            <div class="card reveal"><div class="card-icon">🌐</div><h3 {t("ওয়েব স্ট্যান্ডার্ড", "Web Standards")}</h3><p>HTML5 · CSS3 · JavaScript · Google Fonts · WebP/MP4</p></div>
            <div class="card reveal"><div class="card-icon">🐍</div><h3 {t("স্ক্রিপ্টিং ও অটোমেশন", "Scripting & Automation")}</h3><p>Python · Pillow · imageio-ffmpeg · PowerShell</p></div>
            <div class="card reveal"><div class="card-icon">🧰</div><h3 {t("ডেভেলপমেন্ট", "Development")}</h3><p>OpenCode · Ollama · Git · GitHub Pages · VS Code</p></div>
        </div>
    </div>
</section>

{cta_band()}'''

# ------------------------------------------------------------------
# ৪. প্রজেক্ট
# ------------------------------------------------------------------
project_items = [
    ("web", "assets/img/stock-project-1.jpg", "মাল্টি-পেজ পোর্টফোলিও", "Multi-page Portfolio",
     "৭টি আলাদা পেজ, দ্বিভাষিক, ডার্ক মোড, ডেমো ফটো ও ভিডিওসহ প্রফেশনাল ওয়েবসাইট।",
     "A 7-page bilingual professional site with dark mode, demo photos, and video.", "index.html", "HTML/CSS/JS"),
    ("tool", "assets/img/stock-project-3.jpg", "উদবাশ শাখা ম্যাপ (১৩৮)", "Udvash Branch Maps (138)",
     "সারাদেশের ১৩৮টি উদবাশ শাখার গুগল ম্যাপ সার্চ লিংক ও CSV তালিকা।",
     "Google Maps search links and a CSV list for 138 Udvash branches.", "udvash-branch-maps.html", "Python/HTML"),
    ("demo", "assets/img/stock-project-4.jpg", "CAG আবেদন ফর্ম ডেমো", "CAG Application Form Demo",
     "Junior Auditor আবেদন ফর্মের মূল ডিজাইন অনুসারে অফলাইন ডেমো (জমা দেওয়া হয়নি)।",
     "Offline demo matching the Junior Auditor form design (never submitted).", "cag-demo-form.html", "HTML/CSS/JS"),
    ("web", "assets/img/demo-project-2.jpg", "ডেমো ভিডিও শোকেস", "Demo Video Showcase",
     "স্টক ও AI ছবি দিয়ে লোকাল ffmpeg দিয়ে তৈরি ৮ সেকেন্ডের MP4 শোকেস ভিডিও।",
     "An 8-second MP4 showcase reel made locally with stock and AI images.", "assets/video/demo-showcase.mp4", "Python/ffmpeg"),
    ("tool", "assets/img/demo-project-3.jpg", "অ্যানিমেশন জেনারেটর", "Animation Generator",
     "Pillow ব্যবহার করে ছোট GIF অ্যানিমেশন তৈরির পাইথন স্ক্রিপ্ট।",
     "A Python script that generates small animated GIFs with Pillow.", "make_demo_anim.py", "Python"),
    ("demo", "assets/img/demo-project-4.jpg", "ডেমো মিডিয়া সেট", "Demo Media Set",
     "ফ্রি র‍্যান্ডম স্টক ছবি ও AI জেনারেটেড ছবির ক্রপ/গ্রেডেড সংগ্রহ।",
     "A curated set of free random stock and AI-generated demo imagery.", "assets/make_media.py", "Pillow"),
]
cards = "\n".join(f'''<article class="project-card reveal" data-category="{cat}">
    <div class="project-media"><img src="{img}" alt="{escape(bn)}" loading="lazy"><div class="tag-row"><span class="tag">{escape(cat_label)}</span></div></div>
    <div class="project-body"><h3 {t(bn, en)}</h3><p {t(bn_d, en_d)}</p>
    <div class="project-foot"><a href="{href}" target="_blank" rel="noopener" {t("দেখুন →", "Open →")}</a><small>{tech}</small></div></div>
</article>''' for cat, img, bn, en, bn_d, en_d, href, tech in project_items
    for cat_label in [({"web": "ওয়েব", "tool": "টুল", "demo": "ডেমো"}[cat])])

projects = page_hero("কাজ", "Work", "আমার প্রজেক্ট", "My Projects",
                     "ওয়েবসাইট, ডেটা টুল এবং ডেমো মিডিয়া — সবগুলো ফ্রি টুলসে তৈরি।",
                     "Websites, data tools, and demo media — all built with free tools.",
                     ("প্রজেক্ট", "Projects")) + f'''
<section class="section">
    <div class="container">
        <div class="filter-bar">
            <button class="filter-btn active" data-filter="all" {t("সব", "All")}</button>
            <button class="filter-btn" data-filter="web" {t("ওয়েবসাইট", "Websites")}</button>
            <button class="filter-btn" data-filter="tool" {t("টুল", "Tools")}</button>
            <button class="filter-btn" data-filter="demo" {t("ডেমো", "Demos")}</button>
        </div>
        <div class="grid-3" id="projectGrid">
            {cards}
        </div>
    </div>
</section>

<section class="section section-alt">
    <div class="container">
        <div class="section-head reveal"><span class="eyebrow">🎬 {span("ডেমো ভিডিও", "Demo Video")}</span><h2 {t("পোর্টফোলিও শোকেস", "Portfolio Showcase")}</h2><p {t("সম্পূর্ণ লোকালে তৈরি MP4 ভিডিও — কোনো পেইড সার্ভিস বা API খরচ নেই।", "An MP4 showcase created fully locally — no paid service or API cost.")}</p></div>
        <div class="media-card reveal" style="max-width:860px;margin:0 auto;">
            <div class="media-frame" style="aspect-ratio:16/9;">
                <video controls poster="assets/img/showcase-poster.jpg" style="width:100%;height:100%;object-fit:cover;">
                    <source src="assets/video/demo-showcase.mp4" type="video/mp4">
                </video>
            </div>
            <div class="media-caption"><span>📷 {span("ডেমো ফটো: picsum.photos (ফ্রি স্টক) + লোকাল AI · ভিডিও: imageio-ffmpeg", "Demo photos: picsum.photos (free stock) + local AI · Video: imageio-ffmpeg")}</span></div>
        </div>
    </div>
</section>

{cta_band()}'''

# ------------------------------------------------------------------
# ৫. প্রশংসা
# ------------------------------------------------------------------
reviews = [
    ("আ", "আহমেদ রহিম", "ক্লায়েন্ট", "Client", 5,
     "জাকিরের ওয়েবসাইটটি খুব পরিচ্ছন্ন, দ্রুত এবং ব্যবহারকারী-বান্ধব। বাংলা টাইপোগ্রাফি ও ডার্ক মোড বিশেষভাবে ভালো লেগেছে।",
     "Jakir's website is clean, fast, and user-friendly. The Bengali typography and dark mode stood out."),
    ("সু", "সুমনদীপ দাস", "ডেভেলপার", "Developer", 5,
     "কোডের গঠন পরিষ্কার, ফাইল বিভাজন যুক্তিযুক্ত এবং ডকুমেন্টেশন স্পষ্ট। সরাসরি কন্ট্রিবিউট করা যায়।",
     "Clean code structure, sensible file separation, and clear docs. Easy to contribute to."),
    ("ফ", "ফারহানা আক্তার", "প্রজেক্ট ম্যানেজার", "Project Manager", 5,
     "সময়মতো কাজ ডেলিভারি, নিয়মিত আপডেট এবং সালামসহ পেশাদার যোগাযোগ — সব মিলিয়ে খুব ভালো অভিজ্ঞতা।",
     "On-time delivery, regular updates, and professional communication with Salam — a great experience."),
    ("র", "রাফিুল ইসলাম", "ওপেন সোর্স কন্ট্রিবিউটর", "Open-source Contributor", 4,
     "উদবাশ শাখা ম্যাপ ও ফ্রি টুলস ব্যবহারের উদ্যোগটা সত্যিই প্রশংসনীয়। শিক্ষার্থীদের জন্য দারুণ রিসোর্স।",
     "The Udvash branch map and free-tool approach are genuinely commendable. A great resource for students."),
]
review_cards = "\n".join(f'''<div class="card reveal">
    <div class="quote-mark">“</div>
    <p style="color:var(--muted);" {t(bn, en)}></p>
    <div class="stars">{"★" * stars}{"☆" * (5 - stars)}</div>
    <div class="author"><div class="avatar">{initial}</div><div><strong>{escape(name)}</strong><small {t(role_bn, role_en)}></small></div></div>
</div>''' for initial, name, role_bn, role_en, stars, bn, en in reviews)

testimonials = page_hero("মতামত", "Feedback", "অন্যদের কথা", "Testimonials",
                         "ক্লায়েন্ট, সহকর্মী ও কন্ট্রিবিউটরদের ভালোবাসা এবং মতামত।",
                         "Kind words and feedback from clients, peers, and contributors.",
                         ("প্রশংসা", "Reviews")) + f'''
<section class="section">
    <div class="container">
        <div class="stats-strip" style="margin-bottom:48px;">
            <div class="stat-card reveal"><div class="stat-value">4.8/5</div><div class="stat-label" {t("গড় রেটিং", "Average Rating")}</div></div>
            <div class="stat-card reveal"><div class="stat-value" data-counter data-target="40">0</div><div class="stat-label" {t("সন্তুষ্ট ব্যবহারকারী", "Happy Users")}</div></div>
            <div class="stat-card reveal"><div class="stat-value" data-counter data-target="100">0</div><div class="stat-label" {t("% সময়মতো ডেলিভারি", "% On-time Delivery")}</div></div>
            <div class="stat-card reveal"><div class="stat-value">🤲</div><div class="stat-label" {t("সালামসহ সেবা", "Service with Salam")}</div></div>
        </div>
        <div class="grid-2">{review_cards}</div>
    </div>
</section>
{cta_band()}'''

# ------------------------------------------------------------------
# ৬. FAQ
# ------------------------------------------------------------------
faqs = [
    ("এই মাল্টি-পেজ ওয়েবসাইটটি কীভাবে চালু করব?", "How do I run this multi-page website?",
     "ফোল্ডারে <code>python -m http.server 8000</code> চালিয়ে <code>http://localhost:8000</code> খুলুন, অথবা সরাসরি <code>index.html</code> ডাবল-ক্লিক করুন। সব পেজ একই ফোল্ডারে থাকায় লিংকগুলো কাজ করবে।",
     "Run <code>python -m http.server 8000</code> in the folder and open <code>http://localhost:8000</code>, or double-click <code>index.html</code>. All pages live in the same folder so links work offline."),
    ("ডার্ক মোড ও ভাষা কীভাবে বদলাব?", "How do I switch dark mode or language?",
     "হেডারের 🌙/☀️ বাটনে ক্লিক করুন (বা <code>Ctrl + D</code>) এবং <code>EN/BN</code> বাটনে ক্লিক করে বাংলা/ইংরেজি বদলান। পছন্দটি ব্রাউজারে সংরক্ষিত থাকবে এবং সব পেজে প্রযোজ্য হবে।",
     "Click the 🌙/☀️ button in the header (or press <code>Ctrl + D</code>), and use <code>EN/BN</code> for language. Preferences are saved in the browser and apply to every page."),
    ("এই ছবিগুলো কোথা থেকে এসেছে?", "Where do the demo photos come from?",
     "ছবিগুলো ফ্রি র‍্যান্ডম স্টক (<code>picsum.photos</code>, Unsplash লাইসেন্স) ও লোকাল AI-তে তৈরি ডেমো ছবি। সবগুলো <code>assets/img/</code>-এ ডাউনলোড করে রাখা হয়েছে, তাই অফলাইনেও দেখা যায়।",
     "The photos are free random stock (<code>picsum.photos</code>, Unsplash license) plus locally generated AI demos. All are saved under <code>assets/img/</code>, so they work offline."),
    ("ডেমো ভিডিওটি কীভাবে তৈরি?", "How was the demo video made?",
     "Pillow দিয়ে ছবি ক্রপ/গ্রেডিং করে এবং বিনামূল্যে <code>imageio-ffmpeg</code> দিয়ে ৮ সেকেন্ডের Ken Burns + ক্রসফেড MP4 তৈরি করা হয়েছে। তৈরি করতে: <code>python assets/make_media.py</code>।",
     "Images were cropped/graded with Pillow and turned into an 8-second Ken Burns + crossfade MP4 using free <code>imageio-ffmpeg</code>. Regenerate with <code>python assets/make_media.py</code>."),
    ("কোনো খরচ বা API কি লাগে?", "Does it cost anything or need an API key?",
     "না। সম্পূর্ণ স্ট্যাটিক HTML/CSS/JS, ফ্রি ফন্ট, ফ্রি স্টক ছবি ও লোকাল ভিডিও। কোনো পেইড API বা কী প্রয়োজন নেই।",
     "No. It is pure static HTML/CSS/JS with free fonts, free stock photos, and a locally created video. No paid API or key is required."),
    ("গিটহাবে কোড আপলোড করব কীভাবে?", "How do I push the code to GitHub?",
     "<code>git add .</code> → <code>git commit -m &quot;Update&quot;</code> → <code>git push</code>। নতুন পেজ যোগ করলে হেডার/ফুটার আপডেট করতে <code>python assets/build_pages.py</code> চালান।",
     "<code>git add .</code> → <code>git commit -m &quot;Update&quot;</code> → <code>git push</code>. If you add a page, rerun <code>python assets/build_pages.py</code> to update shared header/footer links."),
    ("সিভি ডাউনলোড কোথা থেকে?", "Where can I download the CV?",
     "হোম পেজের «সিভি ডাউনলোড» বাটনে ক্লিক করুন অথবা সরাসরি <code>cv-jakir.txt</code> ফাইলটি খুলুন।",
     "Click «Download CV» on the home page, or open <code>cv-jakir.txt</code> directly."),
    ("যোগাযোগ ফর্ম কি আসলেই মেসেজ পাঠায়?", "Does the contact form actually send messages?",
     "এটি একটি লোকাল ডেমো ফর্ম — ব্রাউজারে নিশ্চিতকরণ দেখায়, সার্ভারে পাঠায় না। সরাসরি ইমেইল বা GitHub-এ যোগাযোগ করতে পারেন।",
     "It is a local demo form — it shows a confirmation in the browser but does not send to a server. Please use email or GitHub for real messages."),
]
faq_html = "\n".join(f'''<div class="faq-item reveal">
    <button class="faq-q" aria-expanded="false"><span {t(bn, en)}></span><span class="plus">+</span></button>
    <div class="faq-a"><div class="faq-a-inner">
        <p data-lang-block="bn">{ans_bn}</p>
        <p data-lang-block="en" hidden>{ans_en}</p>
    </div></div>
</div>''' for bn, en, ans_bn, ans_en in faqs)

faq = page_hero("সহায়তা", "Help", "সাধারণ প্রশ্ন", "Frequently Asked Questions",
                "সাইট, ফিচার, ডেমো মিডিয়া ও ডিপ্লয় সম্পর্কে সব উত্তর এক পেজে।",
                "All answers about the site, features, demo media, and deployment in one place.",
                ("এফএকিউ", "FAQ")) + f'''
<section class="section">
    <div class="container">
        <div class="search-box"><input type="search" id="faqSearch" {ph("প্রশ্ন খুঁজুন...", "Search questions...")} aria-label="প্রশ্ন খুঁজুন"></div>
        <div class="faq-list">{faq_html}</div>
    </div>
</section>
{cta_band()}'''

# ------------------------------------------------------------------
# ৭. যোগাযোগ
# ------------------------------------------------------------------
contact = page_hero("যোগাযোগ", "Contact", "যোগাযোগ করুন", "Get in Touch",
                    "আস-সালামু আলাইকুম! নতুন প্রজেক্ট, পরামর্শ বা সহযোগিতার জন্য বার্তা দিন।",
                    "Assalamu Alaikum! Reach out for a new project, advice, or collaboration.",
                    ("যোগাযোগ", "Contact")) + f'''
<section class="section">
    <div class="container grid-2" style="align-items:start;">
        <div class="reveal">
            <div class="form-card">
                <h2 style="margin-bottom:20px;" {t("বার্তা লিখুন", "Send a Message")}</h2>
                <form id="contactForm">
                    <div class="form-row"><label for="contactName" {t("আপনার নাম", "Your Name")}</label><input id="contactName" name="name" required {ph("নাম লিখুন", "Enter your name")}></div>
                    <div class="form-row"><label for="contactEmail" {t("ইমেইল ঠিকানা", "Email Address")}</label><input id="contactEmail" name="email" type="email" required {ph("ইমেইল লিখুন", "Enter your email")}></div>
                    <div class="form-row"><label for="contactMessage" {t("বার্তা", "Message")}</label><textarea id="contactMessage" name="message" required {ph("আপনার বার্তা লিখুন...", "Write your message...")}></textarea></div>
                    <button type="submit" class="btn btn-primary" {t("বার্তা পাঠান →", "Send Message →")}</button>
                    <p style="font-size:0.82rem;color:var(--muted);margin-top:12px;" {t("নোট: এটি একটি লোকাল ডেমো ফর্ম, সার্ভারে পাঠায় না।", "Note: this is a local demo form; it does not send to a server.")}</p>
                </form>
            </div>
        </div>
        <div class="reveal">
            <div class="card" style="padding:32px;">
                <h2 style="margin-bottom:24px;" {t("যোগাযোগের তথ্য", "Contact Details")}</h2>
                <div class="contact-item"><span class="ci-icon">📧</span><div><h4 {t("ইমেইল", "Email")}</h4><a href="mailto:zakir@example.com">zakir@example.com</a></div></div>
                <div class="contact-item"><span class="ci-icon">🐙</span><div><h4>GitHub</h4><a href="https://github.com/2zakir2" target="_blank" rel="noopener">github.com/2zakir2</a></div></div>
                <div class="contact-item"><span class="ci-icon">📍</span><div><h4 {t("লোকেশন", "Location")}</h4><p {t("বাংলাদেশ", "Bangladesh")}</p></div></div>
                <div class="contact-item"><span class="ci-icon">🤲</span><div><h4 {t("অভিবাদন", "Greeting")}</h4><p>আস-সালামু আলাইকুম ও রহমাতুল্লাহি ও বরকাতুহু</p></div></div>
                <div class="contact-item"><span class="ci-icon">📄</span><div><h4 {t("সিভি", "CV")}</h4><a href="cv-jakir.txt" download="cv-jakir.txt" {t("cv-jakir.txt ডাউনলোড করুন", "Download cv-jakir.txt")}</a></div></div>
            </div>
        </div>
    </div>
</section>

<section class="section section-alt">
    <div class="container">
        <div class="cta-band reveal">
            <h2 {t("নিউজলেটারে জয়েন করুন", "Join the Newsletter")}</h2>
            <p {t("নতুন প্রজেক্ট ও আপডেট পেতে ইমেইল দিন (লোকাল ডেমো)।", "Leave your email for new projects and updates (local demo).")}</p>
            <form class="search-box" id="newsletterForm" style="margin-bottom:0;">
                <input type="email" id="newsletterEmail" required {ph("আপনার ইমেইল ঠিকানা", "Your email address")} aria-label="ইমেইল">
                <button type="submit" class="btn btn-primary" {t("সাবস্ক্রাইব", "Subscribe")}</button>
            </form>
        </div>
    </div>
</section>'''

BODIES = {
    "index.html": home,
    "about.html": about,
    "skills.html": skills,
    "projects.html": projects,
    "testimonials.html": testimonials,
    "faq.html": faq,
    "contact.html": contact,
}

for filename, pid, _, _, title, desc in PAGES:
    (ROOT / filename).write_text(chrome(pid, title, desc, BODIES[filename]), encoding="utf-8")
    print(f"Wrote {filename}")
