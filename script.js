/* =========================================================
   জাকির | ব্যক্তিগত ওয়েবসাইট — ইন্টারঅ্যাক্টিভ ফিচারসমূহ
   ========================================================= */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const storage = {
    get(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    },
    set(key, value) {
        try { localStorage.setItem(key, value); } catch { /* সংরক্ষণ সম্ভব নয় */ }
    }
};

/* ---------------------------------------------------------
   ১. মোবাইল মেনু টোগল
   --------------------------------------------------------- */
const burger = $('#burger');
const mobileMenu = $('#mobileMenu');
const closeMenu = $('#closeMenu');

function setMenu(open) {
    mobileMenu.classList.toggle('active', open);
    burger.classList.toggle('active', open);
    document.body.style.overflow = open ? 'hidden' : '';
}

burger.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('active')));
closeMenu.addEventListener('click', () => setMenu(false));
$$('.mobile-nav-link').forEach(link => link.addEventListener('click', () => setMenu(false)));

/* ---------------------------------------------------------
   ২. ডার্ক / লাইট মোড (সংরক্ষিত)
   --------------------------------------------------------- */
const themeToggle = $('#themeToggle');
const mobileThemeToggle = $('#mobileThemeToggle');
const htmlElement = document.documentElement;

function applyTheme(theme) {
    if (theme === 'dark') {
        htmlElement.setAttribute('data-theme', 'dark');
    } else {
        htmlElement.removeAttribute('data-theme');
    }
    const icon = theme === 'dark' ? '☀️' : '🌙';
    $$('.theme-icon').forEach(el => { el.textContent = icon; });
}

applyTheme(storage.get('theme') === 'dark' ? 'dark' : 'light');

function toggleTheme() {
    const next = htmlElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storage.set('theme', next);
}

themeToggle.addEventListener('click', toggleTheme);
mobileThemeToggle.addEventListener('click', toggleTheme);

document.addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() === 'd' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        toggleTheme();
    }
    if (e.key === 'Escape') setMenu(false);
});

/* ---------------------------------------------------------
   ৩. বাংলা / ইংরেজি ভাষা টোগল
   --------------------------------------------------------- */
const langToggle = $('#langToggle');
let currentLang = storage.get('lang') === 'en' ? 'en' : 'bn';
let typingTimer = null;

const greetingText = {
    bn: 'আস-সালামু আলাইকুম',
    en: 'Assalamu Alaikum'
};

function applyLanguage(lang) {
    currentLang = lang;
    langToggle.textContent = lang === 'bn' ? 'EN' : 'BN';
    htmlElement.lang = lang === 'bn' ? 'bn' : 'en';
    storage.set('lang', lang);

    $$('[data-bn][data-en]').forEach(el => {
        el.textContent = el.getAttribute(lang === 'bn' ? 'data-bn' : 'data-en');
    });

    const greeting = $('#heroGreeting');
    if (greeting) {
        if (typingTimer) { clearTimeout(typingTimer); typingTimer = null; }
        greeting.textContent = greetingText[lang];
    }
}

langToggle.addEventListener('click', () => applyLanguage(currentLang === 'bn' ? 'en' : 'bn'));
applyLanguage(currentLang);

/* ---------------------------------------------------------
   ৪. বর্তমান তারিখ ও সময়
   --------------------------------------------------------- */
function updateDateTime() {
    const now = new Date();
    const locale = currentLang === 'bn' ? 'bn-BD' : 'en-GB';
    $('#currentDate').textContent = now.toLocaleDateString(locale, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
    });
    $('#currentTime').textContent = now.toLocaleTimeString(locale, {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
}

updateDateTime();
setInterval(updateDateTime, 1000);

/* ---------------------------------------------------------
   ৫. স্ক্রল প্রগ্রেস বার + ন্যাভবার + ব্যাক-টু-টপ
   --------------------------------------------------------- */
const scrollProgress = $('#scrollProgress');
const navbar = $('#navbar');
const backToTop = $('#backToTop');

function handleScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    scrollProgress.style.width = (height > 0 ? (y / height) * 100 : 0) + '%';
    navbar.style.boxShadow = y > 50 ? '0 5px 20px rgba(0,0,0,0.15)' : '';
    backToTop.classList.toggle('show', y > 300);
}

window.addEventListener('scroll', handleScroll, { passive: true });
handleScroll();

backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

/* ---------------------------------------------------------
   ৬. কুকিজ কনসেন্ট ব্যানার
   --------------------------------------------------------- */
const cookieBanner = $('#cookieBanner');
const cookieChoice = storage.get('cookieChoice');

if (!cookieChoice) {
    setTimeout(() => { cookieBanner.style.display = 'block'; }, 1200);
}

function closeCookieBanner(choice) {
    storage.set('cookieChoice', choice);
    cookieBanner.style.display = 'none';
}

$('#acceptCookies').addEventListener('click', () => closeCookieBanner('accepted'));
$('#rejectCookies').addEventListener('click', () => closeCookieBanner('rejected'));

/* ---------------------------------------------------------
   ৭. স্ক্রল রিভিল অ্যানিমেশন
   --------------------------------------------------------- */
const revealTargets = $$('.reveal, .reveal-child');

if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(el => revealObserver.observe(el));
} else {
    revealTargets.forEach(el => el.classList.add('active'));
}

/* ---------------------------------------------------------
   ৮. স্ট্যাটস কাউন্টার অ্যানিমেশন
   --------------------------------------------------------- */
function animateCounter(counter) {
    const target = Number(counter.getAttribute('data-target')) || 0;
    const duration = 1600;
    const startTime = performance.now();

    function step(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        counter.textContent = Math.floor(target * (1 - Math.pow(1 - progress, 3)));
        if (progress < 1) requestAnimationFrame(step);
        else counter.textContent = target;
    }
    requestAnimationFrame(step);
}

const counters = $$('.stat-number');
if ('IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    counters.forEach(el => counterObserver.observe(el));
} else {
    counters.forEach(animateCounter);
}

/* ---------------------------------------------------------
   ৯. স্কিলস প্রগ্রেস বার
   --------------------------------------------------------- */
const progressBars = $$('.skill-progress');
if ('IntersectionObserver' in window) {
    const skillObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.width = entry.target.getAttribute('data-width');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.3 });
    progressBars.forEach(el => skillObserver.observe(el));
} else {
    progressBars.forEach(el => { el.style.width = el.getAttribute('data-width'); });
}

/* ---------------------------------------------------------
   ১০. হিরো টাইপিং ইফেক্ট
   --------------------------------------------------------- */
function typeWriter(element, text, speed = 85) {
    let index = 0;
    element.textContent = '';
    function type() {
        if (index < text.length && currentLang === 'bn') {
            element.textContent += text.charAt(index);
            index++;
            typingTimer = setTimeout(type, speed);
        } else if (index < text.length) {
            element.textContent = text;
            typingTimer = null;
        }
    }
    type();
}

window.addEventListener('load', () => {
    if (currentLang === 'bn') {
        typeWriter($('#heroGreeting'), greetingText.bn, 85);
    }
});

/* ---------------------------------------------------------
   ১১. FAQ অ্যাকর্ডিয়ন
   --------------------------------------------------------- */
$$('.faq-question').forEach(question => {
    const toggle = () => {
        const item = question.closest('.faq-item');
        const isOpen = item.classList.contains('active');
        $$('.faq-item.active').forEach(other => {
            other.classList.remove('active');
            other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        });
        if (!isOpen) {
            item.classList.add('active');
            question.setAttribute('aria-expanded', 'true');
        }
    };
    question.addEventListener('click', toggle);
    question.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
    });
});

/* ---------------------------------------------------------
   ১২. যোগাযোগ ও নিউজলেটার ফর্ম (লোকাল ডেমো)
   --------------------------------------------------------- */
$('#contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#contactName').value.trim();
    const email = $('#contactEmail').value.trim();
    const message = $('#contactMessage').value.trim();
    alert(currentLang === 'bn'
        ? `আস-সালামু আলাইকুম ${name}! আপনার বার্তা পাঠানো হয়েছে (লোকাল ডেমো)।\nইমেইল: ${email}\nবার্তা: ${message}\nআলহামদুলিল্লাহ।`
        : `Assalamu Alaikum ${name}! Your message has been recorded (local demo).\nEmail: ${email}\nMessage: ${message}`);
    e.target.reset();
});

$('#newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const email = $('#newsletterEmail').value.trim();
    const subscribers = JSON.parse(storage.get('subscribers') || '[]');
    if (!subscribers.includes(email)) subscribers.push(email);
    storage.set('subscribers', JSON.stringify(subscribers));
    alert(currentLang === 'bn'
        ? `ধন্যবাদ! ${email} সাবস্ক্রাইব করা হয়েছে (লোকাল ডেমো)।`
        : `Thank you! ${email} has been subscribed (local demo).`);
    e.target.reset();
});

/* ---------------------------------------------------------
   ১৩. স্মুথ স্ক্রল
   --------------------------------------------------------- */
$$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const id = this.getAttribute('href');
        if (!id || id === '#') return;
        const target = document.querySelector(id);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});
