/* =========================================================
   জাকির | মাল্টি-পেজ পোর্টফোলিও — শেয়ার্ড স্ক্রিপ্ট
   ========================================================= */
(() => {
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const store = {
        get(k) { try { return localStorage.getItem(k); } catch { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); } catch { /* ইগনোর */ } }
    };

    /* ১. ডার্ক / লাইট থিম */
    const root = document.documentElement;
    const applyTheme = (theme) => {
        root.dataset.theme = theme;
        $$('[data-theme-icon]').forEach(el => { el.textContent = theme === 'dark' ? '☀️' : '🌙'; });
    };
    applyTheme(store.get('theme') === 'dark' ? 'dark' : 'light');
    const toggleTheme = () => {
        const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        store.set('theme', next);
    };
    $$('[data-theme-toggle]').forEach(btn => btn.addEventListener('click', toggleTheme));

    /* ২. বাংলা / ইংরেজি ভাষা */
    let lang = store.get('lang') === 'en' ? 'en' : 'bn';
    const applyLang = (next) => {
        lang = next;
        root.lang = lang;
        $$('[data-lang-toggle]').forEach(btn => { btn.textContent = lang === 'bn' ? 'EN' : 'BN'; });
        $$('[data-bn]').forEach(el => {
            const val = el.getAttribute(lang === 'bn' ? 'data-bn' : 'data-en');
            if (val !== null) el.textContent = val;
        });
        $$('[data-bn-ph]').forEach(el => {
            const val = el.getAttribute(lang === 'bn' ? 'data-bn-ph' : 'data-en-ph');
            if (val !== null) el.placeholder = val;
        });
        $$('[data-lang-block]').forEach(el => { el.hidden = el.dataset.langBlock !== lang; });
        store.set('lang', lang);
    };
    $$('[data-lang-toggle]').forEach(btn => btn.addEventListener('click', () => applyLang(lang === 'bn' ? 'en' : 'bn')));
    applyLang(lang);

    /* ৩. মোবাইল ড্রয়ার */
    const drawer = $('#mobileDrawer');
    const backdrop = $('#drawerBackdrop');
    const setDrawer = (open) => {
        drawer?.classList.toggle('open', open);
        backdrop?.classList.toggle('open', open);
        document.body.classList.toggle('menu-open', open);
    };
    $('[data-menu-open]')?.addEventListener('click', () => setDrawer(true));
    $('[data-menu-close]')?.addEventListener('click', () => setDrawer(false));
    backdrop?.addEventListener('click', () => setDrawer(false));
    $$('#mobileDrawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));

    /* ৪. কীবোর্ড শর্টকাট */
    document.addEventListener('keydown', e => {
        if (e.key.toLowerCase() === 'd' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); toggleTheme(); }
        if (e.key === 'Escape') setDrawer(false);
    });

    /* ৫. স্ক্রল প্রগ্রেস, হেডার শ্যাডো, ব্যাক-টু-টপ */
    const progress = $('#scrollProgress');
    const header = $('.site-header');
    const toTop = $('#backToTop');
    const onScroll = () => {
        const y = window.scrollY || root.scrollTop;
        const max = root.scrollHeight - root.clientHeight;
        if (progress) progress.style.width = (max > 0 ? y / max * 100 : 0) + '%';
        header?.classList.toggle('scrolled', y > 12);
        toTop?.classList.toggle('show', y > 350);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    /* ৬. কুকিজ কনসেন্ট */
    const banner = $('#cookieBanner');
    if (banner && !store.get('cookieChoice')) setTimeout(() => { banner.style.display = 'block'; }, 1300);
    $$('[data-cookie-choice]').forEach(btn => btn.addEventListener('click', () => {
        store.set('cookieChoice', btn.dataset.cookieChoice);
        if (banner) banner.style.display = 'none';
    }));

    /* ৭. স্ক্রল রিভিল */
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, o) => entries.forEach(en => {
            if (en.isIntersecting) { en.target.classList.add('active'); o.unobserve(en.target); }
        }), { threshold: 0.08, rootMargin: '0px 0px -35px 0px' });
        reveals.forEach(el => obs.observe(el));
    } else reveals.forEach(el => el.classList.add('active'));

    /* ৮. স্ট্যাটস কাউন্টার */
    const animateCounter = (el) => {
        const target = Number(el.dataset.target) || 0;
        const start = performance.now();
        const step = now => {
            const p = Math.min((now - start) / 1400, 1);
            el.textContent = String(Math.floor(target * (1 - Math.pow(1 - p, 3))));
            if (p < 1) requestAnimationFrame(step); else el.textContent = String(target);
        };
        requestAnimationFrame(step);
    };
    const counters = $$('[data-counter]');
    if (counters.length && 'IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, o) => entries.forEach(en => {
            if (en.isIntersecting) { animateCounter(en.target); o.unobserve(en.target); }
        }), { threshold: 0.4 });
        counters.forEach(el => obs.observe(el));
    } else counters.forEach(animateCounter);

    /* ৯. স্কিল প্রগ্রেস বার */
    const bars = $$('.skill-fill[data-width]');
    if (bars.length && 'IntersectionObserver' in window) {
        const obs = new IntersectionObserver((entries, o) => entries.forEach(en => {
            if (en.isIntersecting) { en.target.style.width = en.target.dataset.width; o.unobserve(en.target); }
        }), { threshold: 0.25 });
        bars.forEach(el => obs.observe(el));
    } else bars.forEach(el => { el.style.width = el.dataset.width; });

    /* ১০. FAQ অ্যাকর্ডিয়ন + সার্চ */
    const closeFaq = (item) => {
        item.classList.remove('active');
        $('.faq-q', item)?.setAttribute('aria-expanded', 'false');
    };
    $$('.faq-q').forEach(q => q.addEventListener('click', () => {
        const item = q.closest('.faq-item');
        const wasOpen = item.classList.contains('active');
        $$('.faq-item.active').forEach(closeFaq);
        if (!wasOpen) { item.classList.add('active'); q.setAttribute('aria-expanded', 'true'); }
    }));
    $('#faqSearch')?.addEventListener('input', e => {
        const q = e.target.value.trim().toLowerCase();
        $$('.faq-item').forEach(item => {
            const hit = item.textContent.toLowerCase().includes(q);
            item.hidden = !hit;
            if (!hit) closeFaq(item);
        });
    });

    /* ১১. প্রজেক্ট ফিল্টার */
    $$('[data-filter]').forEach(btn => btn.addEventListener('click', () => {
        const f = btn.dataset.filter;
        $$('[data-filter]').forEach(b => b.classList.toggle('active', b === btn));
        $$('[data-category]').forEach(card => {
            card.hidden = f !== 'all' && card.dataset.category !== f;
        });
    }));

    /* ১২. হিরো মিডিয়া: ভিডিও / ছবি সুইচার */
    $$('[data-media-target]').forEach(thumb => thumb.addEventListener('click', () => {
        const frame = $('#heroMediaFrame');
        if (!frame) return;
        const target = thumb.dataset.mediaTarget;
        $$('[data-media-target]').forEach(t => t.classList.toggle('active', t === thumb));
        const video = frame.querySelector('video');
        const img = frame.querySelector('img');
        if (target === 'video') {
            if (video) { video.hidden = false; video.play?.().catch(() => {}); }
            if (img) img.hidden = true;
        } else {
            if (video) { video.pause?.(); video.hidden = true; }
            if (img) { img.src = target; img.hidden = false; }
        }
        const label = $('#mediaCaption');
        if (label) label.textContent = thumb.dataset.caption || label.textContent;
    }));

    /* ১৩. ফর্ম (লোকাল ডেমো) */
    $('#contactForm')?.addEventListener('submit', e => {
        e.preventDefault();
        const name = $('#contactName')?.value.trim() || '';
        const email = $('#contactEmail')?.value.trim() || '';
        const msg = $('#contactMessage')?.value.trim() || '';
        alert(lang === 'bn'
            ? `আস-সালামু আলাইকুম ${name}! আপনার বার্তা পাঠানো হয়েছে (লোকাল ডেমো)।\nইমেইল: ${email}\nবার্তা: ${msg}\nআলহামদুলিল্লাহ।`
            : `Assalamu Alaikum ${name}! Your message has been received (local demo).\nEmail: ${email}\nMessage: ${msg}`);
        e.target.reset();
    });
    $('#newsletterForm')?.addEventListener('submit', e => {
        e.preventDefault();
        const email = $('#newsletterEmail')?.value.trim() || '';
        const list = JSON.parse(store.get('subscribers') || '[]');
        if (!list.includes(email)) list.push(email);
        store.set('subscribers', JSON.stringify(list));
        alert(lang === 'bn' ? `ধন্যবাদ! ${email} সাবস্ক্রাইব করা হয়েছে (লোকাল ডেমো)।` : `Thank you! ${email} subscribed (local demo).`);
        e.target.reset();
    });

    /* ১৪. PWA সার্ভিস ওয়ার্কার (অফলাইন ক্যাশে) */
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        const manifest = $('link[rel="manifest"]')?.getAttribute('href');
        if (manifest) {
            const swUrl = manifest.replace(/manifest\.json.*$/, 'sw.js');
            window.addEventListener('load', () => {
                navigator.serviceWorker.register(swUrl).catch(() => { /* অফলাইন/স্কোপ সীমাবদ্ধতা ইগনোর */ });
            });
        }
    }
})();
