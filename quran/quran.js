/* =========================================================
   আল-কুরআন সেকশন | Jakir — vanilla JS, zero cost, no API keys
   Data sources: api.alquran.cloud, api.quran.com, cdn.islamic.network
   ========================================================= */
(() => {
    'use strict';

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

    const API = 'https://api.alquran.cloud/v1';
    const AUDIO_SURAH = 'https://cdn.islamic.network/quran/audio-surah/128/';
    const CACHE_PREFIX = 'jakir_quran_cache_v1_';
    const META_CACHE_KEY = 'jakir_quran_meta_v1';

    const RECITERS = {
        'ar.alafasy': {
            bn: 'মিশারি আল-আফাসি', en: 'Mishary Alafasy',
            supportsAyah: true, fullSurah: true
        },
        'ar.abdulbasitmurattal': {
            bn: 'আব্দুল বাসিত (মুরাত্তাল)', en: 'Abdul Basit (Murattal)',
            supportsAyah: false, fullSurah: true
        },
        'ar.abdullahbasfar': {
            bn: 'আব্দুল্লাহ বাসফার', en: 'Abdullah Basfar',
            supportsAyah: false, fullSurah: true
        }
    };

    // Messages bilingual helper (uses documentElement.lang set by main.js)
    const isEn = () => document.documentElement.lang === 'en';
    const msg = (bn, en) => (isEn() ? en : bn);

    const store = {
        get(k) { try { return localStorage.getItem(k); } catch { return null; } },
        set(k, v) { try { localStorage.setItem(k, v); return true; } catch { return false; } }
    };

    const state = {
        surahs: [],
        translit: {},
        currentSurah: null,        // metadata object
        currentAyahs: [],          // aligned ayah objects
        translation: 'bn.bengali',
        reciter: 'ar.alafasy',
        mode: 'surah',             // 'surah' | 'ayah'
        currentAyahIndex: -1,
        playerVisible: false,
        focusAyah: null            // global ayah number to scroll/highlight
    };

    const els = {
        grid: $('#surahGrid'),
        search: $('#surahSearch'),
        filter: $('#revelationFilter'),
        status: $('#quranStatus'),
        split: $('#quranSplit'),
        workspace: $('#quranWorkspace'),
        readerSection: $('#readerSection'),
        backToList: $('#backToListBtn'),
        readerTitle: $('#readerTitle'),
        readerMeta: $('#readerMeta'),
        bismillah: $('#readerBismillah'),
        translation: $('#translationSelect'),
        ayahStatus: $('#ayahStatus'),
        ayahList: $('#ayahList'),
        player: $('#quranPlayer'),
        audio: $('#quranAudio'),
        qpTitle: $('#qpTitle'),
        qpSub: $('#qpSub'),
        qpPlay: $('#qpPlayPause'),
        qpSeek: $('#qpSeek'),
        qpCurrent: $('#qpCurrent'),
        qpDuration: $('#qpDuration'),
        qpPrev: $('#qpPrevAyah'),
        qpNext: $('#qpNextAyah'),
        qpClose: $('#qpClose'),
        reciter: $('#reciterSelect')
    };

    /* -------------------- Helpers -------------------- */

    const escapeHtml = (v) => String(v == null ? '' : v)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

    const showStatus = (el, text, kind = 'info') => {
        if (!el) return;
        el.textContent = text;
        el.className = 'quran-status show' + (kind ? ' ' + kind : '');
    };
    const hideStatus = (el) => { if (el) { el.textContent = ''; el.className = 'quran-status'; } };

    const offlineMessage = () => msg(
        'ইন্টারনেট সংযোগ প্রয়োজন বা API এখন পাওয়া যাচ্ছে না। ক্যাশ করা সূরা না থাকলে অনুগ্রহ করে সংযোগ যাচাই করে আবার চেষ্টা করুন।',
        'An internet connection is required or the API is unavailable. If this surah is not cached, please check your connection and try again.'
    );

    const fmtTime = (s) => {
        if (!isFinite(s) || s < 0) return '0:00';
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return m + ':' + String(sec).padStart(2, '0');
    };

    const networkError = (e) => (e instanceof TypeError) || /network|fetch|Failed to fetch/i.test(String(e && e.message || ''));

    async function getJson(url, cacheKey) {
        if (cacheKey) {
            const cached = store.get(CACHE_PREFIX + cacheKey);
            if (cached) {
                try {
                    const obj = JSON.parse(cached);
                    // Use cached data immediately; refresh in background when online
                    refreshInBackground(url, cacheKey);
                    return { data: obj, cached: true };
                } catch { /* ignore corrupt cache */ }
            }
        }
        const res = await fetch(url, { cache: 'force-cache' });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const obj = await res.json();
        if (cacheKey) store.set(CACHE_PREFIX + cacheKey, JSON.stringify(obj));
        return { data: obj, cached: false };
    }

    function refreshInBackground(url, cacheKey) {
        if (!navigator.onLine) return;
        fetch(url).then(r => r.ok ? r.json() : null).then(obj => {
            if (obj) store.set(CACHE_PREFIX + cacheKey, JSON.stringify(obj));
        }).catch(() => { /* offline is fine */ });
    }

    async function loadLocalJson(path) {
        const res = await fetch(path);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
    }

    /* <script> দিয়ে লোকাল ডেটা লোড — file:// ডাবল-ক্লিকে ও fetch ব্লক হলে কাজ করে */
    const scriptPromises = {};
    function loadScriptOnce(src) {
        if (!scriptPromises[src]) {
            scriptPromises[src] = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = src;
                s.onload = () => resolve();
                s.onerror = () => reject(new Error('Script load failed: ' + src));
                document.head.appendChild(s);
            });
        }
        return scriptPromises[src];
    }

    async function loadTransliteration() {
        if (window.QURAN_BN_TRANSLIT && Object.keys(window.QURAN_BN_TRANSLIT).length) return window.QURAN_BN_TRANSLIT;
        if (location.protocol === 'file:') {
            await loadScriptOnce('data/bn-translit.js');
            if (window.QURAN_BN_TRANSLIT) return window.QURAN_BN_TRANSLIT;
            throw new Error('bn-translit.js empty');
        }
        try {
            return await loadLocalJson('data/bn-translit.json');
        } catch {
            await loadScriptOnce('data/bn-translit.js');
            if (window.QURAN_BN_TRANSLIT) return window.QURAN_BN_TRANSLIT;
            throw new Error('bn-translit unavailable');
        }
    }

    /* -------------------- Surah list -------------------- */

    function renderSkeleton(count = 12) {
        els.grid.innerHTML = Array.from({ length: count }, () => '<div class="skeleton-card"></div>').join('');
    }

    function filteredSurahs() {
        const q = (els.search.value || '').trim().toLowerCase();
        const rev = els.filter.value;
        return state.surahs.filter(s => {
            if (rev !== 'all' && s.revelationType !== rev) return false;
            if (!q) return true;
            return String(s.number) === q
                || String(s.number).padStart(3, '0') === q
                || (s.bnName || '').toLowerCase().includes(q)
                || (s.bnMeaning || '').toLowerCase().includes(q)
                || (s.englishName || '').toLowerCase().includes(q)
                || (s.englishNameTranslation || '').toLowerCase().includes(q)
                || (s.name || '').includes(q);
        });
    }

    function renderSurahGrid() {
        if (!state.surahs.length) return;
        const list = filteredSurahs();
        if (!list.length) {
            els.grid.innerHTML = '<p class="quran-status show">' + escapeHtml(msg(
                'কোনো সূরা পাওয়া যায়নি। অন্য নাম বা নম্বর দিয়ে খুঁজুন।',
                'No surah found. Try another name or number.'
            )) + '</p>';
            return;
        }
        const revBn = { Meccan: 'মাক্কি', Medinan: 'মাদানি' };
        els.grid.innerHTML = list.map(s => {
            const active = state.currentSurah && state.currentSurah.number === s.number;
            return `<div class="surah-card${active ? ' active' : ''}" data-surah="${s.number}" role="button" tabindex="0" aria-label="Surah ${s.number}: ${escapeHtml(s.englishName)}">
                <span class="surah-num">${s.number}</span>
                <span class="surah-body">
                    <span class="surah-name-bn">${escapeHtml(s.bnName || s.englishName)}</span>
                    <span class="surah-name-en">${escapeHtml(s.englishName)} · ${escapeHtml(s.englishNameTranslation || '')}</span>
                    <span class="surah-arabic">${escapeHtml(s.name || '')}</span>
                    <span class="surah-foot">
                        <span class="surah-badge">${isEn() ? escapeHtml(s.revelationType) : (revBn[s.revelationType] || s.revelationType)}</span>
                        <span class="surah-ayahs">${s.ayahs} ${msg('আয়াত', 'Ayahs')}</span>
                    </span>
                </span>
                <button type="button" class="surah-play" data-play-surah="${s.number}" aria-label="${msg('অডিও চালান', 'Play audio')}">▶</button>
            </div>`;
        }).join('');
    }

    async function initMeta() {
        renderSkeleton();
        try {
            const surahsPromise = Array.isArray(window.QURAN_SURAH_META) && window.QURAN_SURAH_META.length
                ? Promise.resolve(window.QURAN_SURAH_META)
                : (location.protocol === 'file:'
                    ? loadScriptOnce('data/surahs-data.js').then(() => window.QURAN_SURAH_META)
                    : loadLocalJson('data/surahs.json').catch(() =>
                        loadScriptOnce('data/surahs-data.js').then(() => window.QURAN_SURAH_META)));
            const [surahs, translit] = await Promise.all([surahsPromise, loadTransliteration()]);
            state.surahs = surahs;
            state.translit = translit;
            renderSurahGrid();
            hideStatus(els.status);
        } catch (e) {
            els.grid.innerHTML = '';
            showStatus(els.status, msg(
                'সূরার তথ্য ফাইল লোড করা যায়নি। পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।',
                'Could not load the surah data files. Please refresh the page and try again.'
            ), 'error');
        }
    }

    /* -------------------- Surah loading & ayah rendering -------------------- */

    /* সূরা বেছে নিলে তালিকা বামে সরে যায় এবং রিডার পাশে খুলে — নিচে স্ক্রল হয় না */
    function openReader() {
        if (els.split.classList.contains('open')) return;
        els.split.classList.add('open');
        const r = els.split.getBoundingClientRect();
        if (r.top < 0 || r.top > window.innerHeight * 0.7) {
            els.workspace.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    function closeReader() {
        els.split.classList.remove('open');
        try {
            const u = new URL(window.location.href);
            u.searchParams.delete('surah');
            u.searchParams.delete('ayah');
            window.history.replaceState({}, '', u.toString());
        } catch { /* file:// মোডে history সীমাবদ্ধ হতে পারে */ }
    }

    function ayahUrl(n, translation) {
        return `${API}/surah/${n}/editions/quran-uthmani,${translation},ar.alafasy`;
    }

    /* সূরা ১ (আল-ফাতিহা) ও ৯ (তাওবা) ছাড়া বাকি সব সূরার ১ম আয়াতের আরবি ও
       বাংলা ফোনেটিক টেক্সটের শুরুতে থাকা বিসমিল্লাহ সরিয়ে দেয় (ডুপ্লিকেট এড়াতে)। */
    const BN_BISMILLAH = /^বিসমি\s+আল্লাহি\s+আর-রাহমানি\s+আর-রাহিীম\s*/;
    function stripBismillah(arabic, bnPhonetic, surahNumber) {
        if (surahNumber === 1 || surahNumber === 9) return { arabic, bnPhonetic };
        const diac = /[\u064B-\u065F\u0670\u0640]/g;
        const norm = (s) => s.replace(diac, '').replace(/[ٱأإآ]/g, 'ا');
        const toks = (arabic || '').trim().split(/\s+/);
        if (toks.length > 4 &&
            norm(toks[0]) === 'بسم' && norm(toks[1]) === 'الله' &&
            norm(toks[2]) === 'الرحمن' && norm(toks[3]) === 'الرحيم') {
            arabic = toks.slice(4).join(' ').trim();
        }
        bnPhonetic = (bnPhonetic || '').replace(BN_BISMILLAH, '');
        return { arabic, bnPhonetic };
    }

    function alignEditions(editions, surahNumber) {
        // API surah edition objects carry identifier on ed.edition.identifier
        const ident = (ed) => (ed.edition && ed.edition.identifier) || ed.identifier || '';
        const byName = {};
        editions.forEach(ed => { byName[ident(ed)] = ed.ayahs || []; });
        const arabic = byName['quran-uthmani'] || [];
        const alafasy = byName['ar.alafasy'] || [];
        const bn = (editions.find(e => ident(e).startsWith('bn.')) || {}).ayahs || [];
        const lookup = (arr, n) => arr.find(a => a.numberInSurah === n) || null;
        return arabic.map(a => {
            const n = a.numberInSurah;
            const b = lookup(bn, n);
            const aud = lookup(alafasy, n);
            const clean = stripBismillah(a.text || '', state.translit[String(a.number)] || '', surahNumber);
            return {
                numberInSurah: n,
                globalNumber: a.number,
                juz: a.juz,
                arabic: clean.arabic,
                bnPhonetic: clean.bnPhonetic,
                bn: b ? b.text : '',
                audio: aud ? aud.audio : (state.translit[String(a.number)] ?
                    `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.number}.mp3` : '')
            };
        });
    }

    function renderAyahs() {
        const s = state.currentSurah;
        if (!s) return;

        els.readerTitle.innerHTML =
            `<span class="arabic-title">${escapeHtml(s.name)}</span>` +
            `${isEn() ? escapeHtml(s.englishName) : escapeHtml(s.bnName || s.englishName)}` +
            `<small style="display:block;font-size:0.72em;color:var(--muted);font-weight:500;margin-top:4px;">${isEn()
                ? escapeHtml(s.bnName || '') + ' · ' + escapeHtml(s.englishNameTranslation || '')
                : escapeHtml(s.englishName) + ' · ' + escapeHtml(s.englishNameTranslation || '')}</small>`;

        els.readerMeta.textContent = `${msg('সূরা নম্বর', 'Surah')} ${s.number} · ${s.ayahs} ${msg('আয়াত', 'Ayahs')} · ${isEn() ? s.revelationType : (s.revelationType === 'Meccan' ? 'মাক্কি' : 'মাদানি')}`;

        // একটিমাত্র বিসমিল্লাহ: সূরা ২–১১৪ (৯ ছাড়া) এর উপরে; সূরা ১-এ ১ম আয়াতেই আছে; সূরা ৯-এ নেই
        els.bismillah.hidden = (s.number === 1 || s.number === 9);

        const focus = state.focusAyah;
        els.ayahList.innerHTML = state.currentAyahs.map((a, i) => {
            const ph = a.bnPhonetic || '';
            const isFocus = focus && a.globalNumber === focus;
            return `<article class="ayah-card${isFocus ? ' playing' : ''}" id="ayah-${a.numberInSurah}" data-global="${a.globalNumber}" data-idx="${i}">
                <div class="ayah-head">
                    <span class="ayah-num">${a.numberInSurah}</span>
                    <div class="ayah-tools">
                        ${a.audio ? `<button type="button" class="ayah-play" data-ayah-play="${i}">▶ <span>${msg('শুনুন', 'Play')}</span></button>` : ''}
                    </div>
                </div>
                <p class="ayah-arabic" lang="ar" dir="rtl">${escapeHtml(a.arabic)}</p>
                ${ph ? `<div class="ayah-block"><span class="ayah-label">${msg('বাংলা উচ্চারণ (আনুমানিক)', 'Bengali pronunciation (approximate)')}</span><p class="ayah-bn-phonetic">${escapeHtml(ph)}</p></div>` : ''}
                ${a.bn ? `<div class="ayah-block"><span class="ayah-label">${msg('বাংলা অর্থ', 'Bengali meaning')}</span><p class="ayah-translation">${escapeHtml(a.bn)}</p></div>` : ''}
            </article>`;
        }).join('');

        renderSurahGrid();
    }

    async function loadSurah(number, opts = {}) {
        const n = Number(number);
        const meta = state.surahs.find(s => s.number === n);
        if (!meta) return;
        state.currentSurah = meta;
        state.currentAyahs = [];
        state.focusAyah = opts.ayah || null;
        hideStatus(els.ayahStatus);
        els.ayahList.innerHTML = `<div class="ayah-empty">${escapeHtml(msg('আয়াত লোড হচ্ছে...', 'Loading ayahs...'))}</div>`;

        try {
            const { data, cached } = await getJson(ayahUrl(n, state.translation), `surah_${n}_${state.translation}`);
            if (!data || data.code !== 200 || !Array.isArray(data.data)) throw new Error('Bad API response');
            state.currentAyahs = alignEditions(data.data, n);
            renderAyahs();
            if (cached) {
                showStatus(els.ayahStatus, msg('অফলাইন ক্যাশ থেকে দেখানো হচ্ছে (অডিওর জন্য ইন্টারনেট প্রয়োজন)।', 'Showing offline cached text (audio needs internet).'), '');
            }
            if (opts.autoplay) playFullSurah(n);
            if (state.focusAyah) {
                const focus = state.focusAyah;
                const idx = state.currentAyahs.findIndex(a => a.globalNumber === focus);
                if (idx >= 0 && opts.playAyah) playAyah(idx);
                const target = els.ayahList.querySelector(`[data-global="${focus}"]`);
                if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
                state.focusAyah = null;
            }
            updateUrl(n, opts.ayah);
        } catch (e) {
            if (networkError(e) && state.currentAyahs.length && state.currentSurah.number === n) {
                showStatus(els.ayahStatus, msg('অফলাইন — ক্যাশ করা আয়াত দেখানো হচ্ছে।', 'Offline — showing cached ayahs.'), '');
                return;
            }
            els.ayahList.innerHTML = `<div class="ayah-empty"><p>${escapeHtml(offlineMessage())}</p></div>`;
            showStatus(els.ayahStatus, offlineMessage(), 'error');
        }
    }

    function updateUrl(n, ayah) {
        try {
            const u = new URL(window.location.href);
            u.searchParams.set('surah', String(n));
            if (ayah) u.searchParams.set('ayah', String(ayah));
            else u.searchParams.delete('ayah');
            window.history.replaceState({}, '', u.toString());
        } catch { /* ignore */ }
    }

    /* -------------------- Audio player -------------------- */

    function showPlayer() {
        state.playerVisible = true;
        els.player.classList.add('open');
        document.body.style.paddingBottom = (window.innerWidth <= 820 ? '150px' : '96px');
    }

    function hidePlayer() {
        state.playerVisible = false;
        els.player.classList.remove('open');
        els.audio.pause();
        document.body.style.paddingBottom = '';
        $$('.ayah-card.playing').forEach(c => c.classList.remove('playing'));
    }

    function setPlayIcon(playing) {
        els.qpPlay.textContent = playing ? '⏸' : '▶';
        els.qpPlay.setAttribute('aria-label', playing ? msg('বিরতি', 'Pause') : msg('চালান', 'Play'));
    }

    function setSubLabel() {
        const r = RECITERS[state.reciter] || RECITERS['ar.alafasy'];
        const name = isEn() ? r.en : r.bn;
        els.qpSub.textContent = state.mode === 'ayah'
            ? `${msg('আয়াত', 'Ayah')} ${state.currentAyahs[state.currentAyahIndex]?.numberInSurah || ''} · ${name}`
            : `${msg('পূর্ণ সূরা', 'Full surah')} · ${name}`;
    }

    function loadAudio(src, title, mode, ayahIndex = -1) {
        if (!src) return;
        state.mode = mode;
        state.currentAyahIndex = ayahIndex;
        els.qpTitle.textContent = title;
        els.audio.src = src;
        els.audio.load();
        showPlayer();
        setSubLabel();
        setPlayIcon(false);
        const p = els.audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => setPlayIcon(false));
        $$('.ayah-card.playing').forEach(c => c.classList.remove('playing'));
        if (mode === 'ayah' && ayahIndex >= 0) {
            const card = els.ayahList.querySelector(`[data-idx="${ayahIndex}"]`);
            if (card) card.classList.add('playing');
        }
    }

    function playFullSurah(n) {
        const meta = state.surahs.find(s => s.number === Number(n));
        if (!meta) return;
        const reciter = state.reciter;
        const r = RECITERS[reciter];
        if (!r || !r.fullSurah) return;
        const src = `${AUDIO_SURAH}${reciter}/${meta.number}.mp3`;
        const title = `${msg('সূরা', 'Surah')} ${meta.number} · ${isEn() ? meta.englishName : (meta.bnName || meta.englishName)}`;
        loadAudio(src, title, 'surah');
        // If the surah text isn't loaded yet, fetch it so per-ayah play works too
        if (!state.currentAyahs.length || state.currentSurah?.number !== meta.number) {
            loadSurah(meta.number).catch(() => {});
        }
    }

    function playAyah(index) {
        const a = state.currentAyahs[index];
        if (!a) return;
        if (!RECITERS[state.reciter].supportsAyah) {
            // Per-ayah audio is only available for Alafasy; reset to the ayah edition reciter
            state.reciter = 'ar.alafasy';
            els.reciter.value = 'ar.alafasy';
        }
        const src = a.audio || `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${a.globalNumber}.mp3`;
        const title = `${msg('সূরা', 'Surah')} ${state.currentSurah.number} · ${msg('আয়াত', 'Ayah')} ${a.numberInSurah}`;
        loadAudio(src, title, 'ayah', index);
    }

    function stepAyah(delta) {
        if (!state.currentAyahs.length) return;
        let next;
        if (state.mode === 'ayah') {
            next = state.currentAyahIndex + delta;
        } else {
            // Find ayah closest to current full-surah playback time
            const t = els.audio.currentTime || 0;
            const dur = els.audio.duration || 1;
            const approx = Math.min(state.currentAyahs.length - 1, Math.floor((t / dur) * state.currentAyahs.length));
            next = approx + (delta > 0 ? 1 : -1);
        }
        if (next < 0 || next >= state.currentAyahs.length) return;
        playAyah(next);
        const card = els.ayahList.querySelector(`[data-idx="${next}"]`);
        if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function bindPlayer() {
        els.audio.addEventListener('loadedmetadata', () => {
            els.qpDuration.textContent = fmtTime(els.audio.duration);
        });
        els.audio.addEventListener('timeupdate', () => {
            const d = els.audio.duration;
            els.qpCurrent.textContent = fmtTime(els.audio.currentTime);
            if (d && isFinite(d)) els.qpSeek.value = String(Math.round((els.audio.currentTime / d) * 1000));
        });
        els.audio.addEventListener('play', () => setPlayIcon(true));
        els.audio.addEventListener('pause', () => setPlayIcon(false));
        els.audio.addEventListener('ended', () => {
            setPlayIcon(false);
            // Auto-advance to next ayah when in ayah mode
            if (state.mode === 'ayah' && state.currentAyahIndex + 1 < state.currentAyahs.length) {
                stepAyah(1);
            }
        });
        els.audio.addEventListener('error', () => {
            setPlayIcon(false);
            showStatus(els.ayahStatus, offlineMessage(), 'error');
        });

        els.qpPlay.addEventListener('click', () => {
            if (!els.audio.src) return;
            if (els.audio.paused) {
                const p = els.audio.play();
                if (p && typeof p.catch === 'function') p.catch(() => setPlayIcon(false));
            } else els.audio.pause();
        });
        els.qpSeek.addEventListener('input', () => {
            const d = els.audio.duration;
            if (d && isFinite(d)) els.audio.currentTime = (Number(els.qpSeek.value) / 1000) * d;
        });
        els.qpPrev.addEventListener('click', () => stepAyah(-1));
        els.qpNext.addEventListener('click', () => stepAyah(1));
        els.qpClose.addEventListener('click', hidePlayer);

        els.reciter.addEventListener('change', () => {
            state.reciter = els.reciter.value;
            if (!state.currentSurah) return;
            if (state.mode === 'ayah') {
                // Switch to full surah for the newly chosen reciter (verse audio is Alafasy only)
                playFullSurah(state.currentSurah.number);
            } else {
                playFullSurah(state.currentSurah.number);
            }
        });
    }

    function updateReciterOptionsLang() {
        $$('#reciterSelect option').forEach(opt => {
            opt.textContent = isEn() ? opt.dataset.nameEn : opt.dataset.nameBn;
        });
        if (state.playerVisible) setSubLabel();
    }

    /* -------------------- Events -------------------- */

    function bindEvents() {
        els.search.addEventListener('input', renderSurahGrid);
        els.filter.addEventListener('change', renderSurahGrid);
        els.backToList.addEventListener('click', closeReader);

        // Delegated click for surah cards + play buttons + ayah play buttons
        document.addEventListener('click', (e) => {
            const playBtn = e.target.closest('[data-play-surah]');
            if (playBtn) {
                e.stopPropagation();
                const n = Number(playBtn.dataset.playSurah);
                openReader();
                if (state.currentSurah && state.currentSurah.number === n && state.currentAyahs.length) {
                    playFullSurah(n);
                } else {
                    loadSurah(n, { autoplay: true });
                }
                return;
            }
            const card = e.target.closest('.surah-card[data-surah]');
            if (card) {
                openReader();
                loadSurah(Number(card.dataset.surah));
                return;
            }
            const chip = e.target.closest('.quran-chip[data-surah]');
            if (chip) {
                const n = Number(chip.dataset.surah);
                const ayah = chip.dataset.ayah ? Number(chip.dataset.ayah) : null;
                openReader();
                loadSurah(n, { ayah, playAyah: Boolean(ayah) });
                return;
            }
            const ayahPlay = e.target.closest('[data-ayah-play]');
            if (ayahPlay) {
                playAyah(Number(ayahPlay.dataset.ayahPlay));
            }
        });

        // Keyboard access for surah cards (role="button")
        els.grid.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            const card = e.target.closest('.surah-card[data-surah]');
            if (!card || e.target.closest('[data-play-surah]')) return;
            e.preventDefault();
            openReader();
            loadSurah(Number(card.dataset.surah));
        });

        els.translation.addEventListener('change', () => {
            state.translation = els.translation.value;
            if (state.currentSurah) loadSurah(state.currentSurah.number, { ayah: state.focusAyah });
        });

        // Language toggle feedback: main.js updates static data-bn/en; re-render dynamic UI
        $$('[data-lang-toggle]').forEach(btn => btn.addEventListener('click', () => {
            setTimeout(() => {
                renderSurahGrid();
                if (state.currentAyahs.length) renderAyahs();
                updateReciterOptionsLang();
                if (state.currentSurah) {
                    els.qpTitle.textContent = state.mode === 'ayah'
                        ? `${msg('সূরা', 'Surah')} ${state.currentSurah.number} · ${msg('আয়াত', 'Ayah')} ${state.currentAyahs[state.currentAyahIndex]?.numberInSurah || ''}`
                        : `${msg('সূরা', 'Surah')} ${state.currentSurah.number} · ${isEn() ? state.currentSurah.englishName : (state.currentSurah.bnName || state.currentSurah.englishName)}`;
                }
            }, 0);
        }));

        window.addEventListener('popstate', parseDeepLink);
        bindPlayer();
    }

    /* -------------------- Deep links -------------------- */

    function parseDeepLink() {
        const params = new URLSearchParams(window.location.search);
        const n = Number(params.get('surah'));
        const ayah = params.get('ayah') ? Number(params.get('ayah')) : null;
        if (n >= 1 && n <= 114) {
            openReader();
            loadSurah(n, { ayah });
        }
    }

    /* -------------------- Boot -------------------- */

    async function boot() {
        updateReciterOptionsLang();
        bindEvents();
        await initMeta();
        parseDeepLink();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
