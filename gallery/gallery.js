/* =========================================================
   আস-সালামু আলাইকুম! জাকির | ডেমো ফটো গ্যালারি + লাইটবক্স
   সম্পূর্ণ ভ্যানিলা JS — কোনো বাহ্যিক লাইব্রেরি বা API খরচ নেই
   ========================================================= */
(() => {
    'use strict';

    /* ৩০টি লোকাল ফ্রি স্টক ছবি (picsum.photos / Unsplash লাইসেন্স)
       ক্যাটাগরি নির্ধারণ: (ইনডেক্স - 1) % 4 অনুযায়ী নিশ্চিতভাবে বণ্টন করা হয়েছে */
    const PHOTOS = [
        { file: 'img/gal-01.jpg', w: 800, h: 600, category: 'nature',       bn: 'সবুজের ছন্দ',       en: 'Rhythm of Green' },
        { file: 'img/gal-02.jpg', w: 600, h: 800, category: 'architecture', bn: 'রেখা ও আকার',       en: 'Lines and Forms' },
        { file: 'img/gal-03.jpg', w: 800, h: 800, category: 'workspace',    bn: 'সৃজনশীল ডেস্ক',     en: 'Creative Desk' },
        { file: 'img/gal-04.jpg', w: 900, h: 600, category: 'urban',        bn: 'শহরের ধড়',         en: 'City Pulse' },
        { file: 'img/gal-05.jpg', w: 600, h: 800, category: 'nature',       bn: 'আলো ও পাতা',        en: 'Light and Leaves' },
        { file: 'img/gal-06.jpg', w: 800, h: 600, category: 'architecture', bn: 'দেয়ালের গল্প',       en: 'Walls and Stories' },
        { file: 'img/gal-07.jpg', w: 900, h: 600, category: 'workspace',    bn: 'কাজের পরিবেশ',      en: 'Work in Progress' },
        { file: 'img/gal-08.jpg', w: 800, h: 800, category: 'urban',        bn: 'রাস্তার আলো',       en: 'Street Light' },
        { file: 'img/gal-09.jpg', w: 800, h: 600, category: 'nature',       bn: 'প্রশান্ত প্রকৃতি',   en: 'Quiet Nature' },
        { file: 'img/gal-10.jpg', w: 600, h: 800, category: 'architecture', bn: 'কাঠামোর সৌন্দর্য',  en: 'Structural Beauty' },
        { file: 'img/gal-11.jpg', w: 800, h: 800, category: 'workspace',    bn: 'সরল সেটআপ',         en: 'Minimal Setup' },
        { file: 'img/gal-12.jpg', w: 900, h: 600, category: 'urban',        bn: 'শহরের আকাশরেখা',    en: 'City Skyline' },
        { file: 'img/gal-13.jpg', w: 600, h: 800, category: 'nature',       bn: 'জল ও সবুজ',         en: 'Water and Green' },
        { file: 'img/gal-14.jpg', w: 800, h: 600, category: 'architecture', bn: 'আধুনিক বহিরাঙ্গন',   en: 'Modern Facade' },
        { file: 'img/gal-15.jpg', w: 900, h: 600, category: 'workspace',    bn: 'ধারণা থেকে কাজ',     en: 'From Idea to Work' },
        { file: 'img/gal-16.jpg', w: 800, h: 800, category: 'urban',        bn: 'চলমান শহর',         en: 'Moving City' },
        { file: 'img/gal-17.jpg', w: 800, h: 600, category: 'nature',       bn: 'মুক্ত আকাশ',         en: 'Open Sky' },
        { file: 'img/gal-18.jpg', w: 600, h: 800, category: 'architecture', bn: 'জ্যামিতি ও ছায়া',    en: 'Geometry & Shade' },
        { file: 'img/gal-19.jpg', w: 800, h: 800, category: 'workspace',    bn: 'গভীর মনোযোগ',       en: 'Deep Focus' },
        { file: 'img/gal-20.jpg', w: 900, h: 600, category: 'urban',        bn: 'রঙিন রাস্তা',       en: 'Colorful Streets' },
        { file: 'img/gal-21.jpg', w: 600, h: 800, category: 'nature',       bn: 'প্রাকৃতিক টেক্সচার', en: 'Natural Texture' },
        { file: 'img/gal-22.jpg', w: 800, h: 600, category: 'architecture', bn: 'ভবনের খোঁজ',        en: 'Architectural Detail' },
        { file: 'img/gal-23.jpg', w: 900, h: 600, category: 'workspace',    bn: 'টেবিলের গল্প',       en: 'Desk Stories' },
        { file: 'img/gal-24.jpg', w: 800, h: 800, category: 'urban',        bn: 'নগর জীবন',          en: 'Urban Life' },
        { file: 'img/gal-25.jpg', w: 800, h: 600, category: 'nature',       bn: 'সবুজ পথ',           en: 'Green Path' },
        { file: 'img/gal-26.jpg', w: 600, h: 800, category: 'architecture', bn: 'সিমেন্ট ও আলো',      en: 'Concrete & Light' },
        { file: 'img/gal-27.jpg', w: 800, h: 800, category: 'workspace',    bn: 'ডিজিটাল কর্মস্থল',   en: 'Digital Workplace' },
        { file: 'img/gal-28.jpg', w: 900, h: 600, category: 'urban',        bn: 'সন্ধ্যার শহর',       en: 'Evening City' },
        { file: 'img/gal-29.jpg', w: 600, h: 800, category: 'nature',       bn: 'শান্ত মুহূর্ত',       en: 'Serene Moment' },
        { file: 'img/gal-30.jpg', w: 800, h: 600, category: 'architecture', bn: 'নির্মাণের ছন্দ',      en: 'Rhythm of Structure' },
    ];

    const CATEGORIES = {
        all:          { bn: 'সব',         en: 'All' },
        nature:       { bn: 'প্রকৃতি',     en: 'Nature' },
        architecture: { bn: 'স্থাপত্য',    en: 'Architecture' },
        workspace:    { bn: 'ওয়ার্কস্পেস', en: 'Workspace' },
        urban:        { bn: 'নগর',        en: 'Urban' },
    };

    const grid = document.getElementById('galleryGrid');
    const statusEl = document.getElementById('galleryStatus');
    const shuffleBtn = document.getElementById('shuffleBtn');
    const filterBtns = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
    const lightbox = document.getElementById('lightbox');
    const lbImg = document.getElementById('lightboxImg');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbDownload = document.getElementById('lightboxDownload');
    const lbPrev = document.getElementById('lightboxPrev');
    const lbNext = document.getElementById('lightboxNext');

    if (!grid || !lightbox) return;

    let order = PHOTOS.map((_, i) => i);
    let currentFilter = 'all';
    let currentIndex = -1;
    let lastFocused = null;

    /* ভাষা সহায়ক: main.js-এর data-bn / data-en ব্যবস্থার সাথে খাপ খায় */
    const isEn = () => (document.documentElement.lang || 'bn').toLowerCase() === 'en';
    const tr = (bn, en) => (isEn() ? en : bn);
    const setBilingual = (el, bn, en) => {
        if (!el) return;
        el.dataset.bn = bn;
        el.dataset.en = en;
        el.textContent = tr(bn, en);
    };

    /* বর্তমান ফিল্টারে দৃশ্যমান ছবিগুলোর PHOTOS ইনডেক্স (বর্তমান ক্রমে) */
    const visibleEntries = () => Array.from(grid.querySelectorAll('.gallery-card'))
        .filter(card => !card.hidden)
        .map(card => Number(card.dataset.photoIndex));

    function syncLang() {
        document.querySelectorAll('.gallery-card').forEach(card => {
            if (card.dataset.altBn) card.setAttribute('aria-label', tr(card.dataset.altBn, card.dataset.altEn));
        });
        document.querySelectorAll('.gallery-img').forEach(img => {
            if (img.dataset.altBn) img.alt = tr(img.dataset.altBn, img.dataset.altEn);
        });
        if (lbImg && lbImg.dataset.altBn) lbImg.alt = tr(lbImg.dataset.altBn, lbImg.dataset.altEn);
    }

    function updateStatus() {
        const count = visibleEntries().length;
        const cat = CATEGORIES[currentFilter] || CATEGORIES.all;
        setBilingual(
            statusEl,
            `${cat.bn} · ${count}টি ছবি`,
            `${cat.en} · ${count} photo${count === 1 ? '' : 's'}`
        );
    }

    function render() {
        const frag = document.createDocumentFragment();
        order.forEach(photoIndex => {
            const p = PHOTOS[photoIndex];
            const cat = CATEGORIES[p.category];
            const altBn = `${p.bn} — ${cat.bn} (ডেমো স্টক ছবি)`;
            const altEn = `${p.en} — ${cat.en} (demo stock photo)`;

            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'gallery-card';
            card.dataset.category = p.category;
            card.dataset.photoIndex = String(photoIndex);
            card.dataset.altBn = altBn;
            card.dataset.altEn = altEn;
            card.setAttribute('aria-label', tr(altBn, altEn));
            card.hidden = currentFilter !== 'all' && p.category !== currentFilter;

            const img = document.createElement('img');
            img.className = 'gallery-img';
            img.src = p.file;
            img.width = p.w;
            img.height = p.h;
            img.style.aspectRatio = `${p.w} / ${p.h}`;
            img.loading = 'lazy';
            img.decoding = 'async';
            img.dataset.altBn = altBn;
            img.dataset.altEn = altEn;
            img.alt = tr(altBn, altEn);

            const overlay = document.createElement('span');
            overlay.className = 'gallery-overlay';
            const badge = document.createElement('span');
            badge.className = 'gallery-cat';
            setBilingual(badge, cat.bn, cat.en);
            const title = document.createElement('span');
            title.className = 'gallery-title';
            setBilingual(title, p.bn, p.en);
            overlay.append(badge, title);

            const zoom = document.createElement('span');
            zoom.className = 'gallery-zoom';
            zoom.setAttribute('aria-hidden', 'true');
            zoom.textContent = '🔍';

            card.append(img, overlay, zoom);
            frag.append(card);
        });
        grid.replaceChildren(frag);
        updateStatus();
    }

    function applyFilter(key, btn) {
        currentFilter = CATEGORIES[key] ? key : 'all';
        filterBtns.forEach(b => b.classList.toggle('active', b === btn));
        grid.querySelectorAll('.gallery-card').forEach(card => {
            card.hidden = currentFilter !== 'all' && card.dataset.category !== currentFilter;
        });
        updateStatus();
        if (!lightbox.hidden) {
            const list = visibleEntries();
            if (list.length) showPhoto(0);
            else closeLightbox();
        }
    }

    function showPhoto(pos) {
        const list = visibleEntries();
        if (!list.length) return;
        currentIndex = ((pos % list.length) + list.length) % list.length;
        const p = PHOTOS[list[currentIndex]];
        lbImg.src = p.file;
        lbImg.dataset.altBn = p.bn;
        lbImg.dataset.altEn = p.en;
        lbImg.alt = tr(p.bn, p.en);
        setBilingual(lbTitle, p.bn, p.en);
        lbCounter.textContent = `${currentIndex + 1} / ${list.length}`;
        lbDownload.href = p.file;
        lbDownload.download = p.file.split('/').pop();
    }

    function openLightbox(pos, trigger) {
        if (!visibleEntries().length) return;
        lastFocused = trigger || null;
        showPhoto(pos);
        lightbox.hidden = false;
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('lightbox-open');
        lightbox.querySelector('.lightbox-close')?.focus();
    }

    function closeLightbox() {
        if (lightbox.hidden) return;
        lightbox.hidden = true;
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('lightbox-open');
        lbImg.removeAttribute('src');
        currentIndex = -1;
        lastFocused?.focus?.();
    }

    /* ইভেন্ট সংযোগ */
    filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter, btn)));

    shuffleBtn?.addEventListener('click', () => {
        for (let i = order.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [order[i], order[j]] = [order[j], order[i]];
        }
        render();
    });

    grid.addEventListener('click', e => {
        const card = e.target.closest('.gallery-card');
        if (!card) return;
        const pos = visibleEntries().indexOf(Number(card.dataset.photoIndex));
        if (pos >= 0) openLightbox(pos, card);
    });

    lightbox.addEventListener('click', e => {
        if (e.target === lightbox || e.target.closest('[data-lightbox-close]')) closeLightbox();
    });
    lbPrev?.addEventListener('click', () => showPhoto(currentIndex - 1));
    lbNext?.addEventListener('click', () => showPhoto(currentIndex + 1));

    document.addEventListener('keydown', e => {
        if (lightbox.hidden) return;
        if (e.key === 'Escape') { e.preventDefault(); closeLightbox(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); showPhoto(currentIndex - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); showPhoto(currentIndex + 1); }
    });

    /* main.js ভাষা পরিবর্তনের পর alt/aria-label-ও আপডেট করি */
    document.querySelectorAll('[data-lang-toggle]').forEach(btn => btn.addEventListener('click', syncLang));
    if ('MutationObserver' in window) {
        new MutationObserver(syncLang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }

    /* প্রথম রেন্ডার */
    render();
    syncLang();
})();
