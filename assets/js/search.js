/* =========================================================
   জাকির | সাইট-ওয়াইড অফলাইন সার্চ (Ctrl+K)
   ========================================================= */
(() => {
    const modal = document.getElementById('siteSearch');
    const input = document.getElementById('siteSearchInput');
    const results = document.getElementById('siteSearchResults');
    if (!modal || !input || !results) return;

    const base = document.body.dataset.root || '';
    const lang = () => document.documentElement.lang === 'en' ? 'en' : 'bn';
    let index = null;
    let loading = false;

    const esc = (s) => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));

    const open = () => {
        modal.hidden = false;
        document.body.classList.add('menu-open');
        input.focus();
        if (!index && !loading) load();
    };
    const close = () => {
        modal.hidden = true;
        document.body.classList.remove('menu-open');
        input.value = '';
        results.innerHTML = '<p class="search-hint"></p>';
        results.firstElementChild.textContent = lang() === 'bn'
            ? 'টাইপ করুন অথবা Ctrl+K চাপুন। সব কিছু অফলাইনেই খোঁজা যায়।'
            : 'Start typing or press Ctrl+K. Everything is searchable offline.';
    };

    const load = async () => {
        loading = true;
        try {
            const res = await fetch(base + 'assets/data/search-index.json');
            index = res.ok ? await res.json() : [];
        } catch {
            index = [];
        }
        loading = false;
        if (input.value.trim()) render(input.value);
    };

    const snippet = (text, q) => {
        const i = text.toLowerCase().indexOf(q);
        if (i < 0) return text.slice(0, 150);
        const start = Math.max(0, i - 55);
        const s = text.slice(start, start + 170);
        const m = s.toLowerCase().indexOf(q);
        return esc(s.slice(0, m)) + '<mark>' + esc(s.slice(m, m + q.length)) + '</mark>' + esc(s.slice(m + q.length));
    };

    const render = (raw) => {
        const q = raw.trim().toLowerCase();
        if (!index) {
            results.innerHTML = `<p class="search-hint" data-bn="সূচী লোড হচ্ছে..." data-en="Loading index...">সূচী লোড হচ্ছে...</p>`;
            return;
        }
        if (!q) {
            const picks = index.slice(0, 8);
            results.innerHTML = picks.map(r =>
                `<a class="search-result" href="${esc(base + r.url)}"><strong>${esc(r.title)}</strong><span>${esc((r.snippet || '').slice(0, 130))}</span></a>`
            ).join('');
            return;
        }
        const hits = index.filter(r =>
            (r.title + ' ' + r.text + ' ' + (r.tags || '')).toLowerCase().includes(q)
        ).slice(0, 16);
        if (!hits.length) {
            results.innerHTML = lang() === 'bn'
                ? `<p class="search-hint">কোনো ফলাফল পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>`
                : `<p class="search-hint">No results found. Try another keyword.</p>`;
            return;
        }
        results.innerHTML = hits.map(r =>
            `<a class="search-result" href="${esc(base + r.url)}"><strong>${esc(r.title)}</strong><span>${snippet(r.text + ' ' + (r.tags || ''), q)}</span></a>`
        ).join('');
    };

    document.querySelectorAll('[data-search-open]').forEach(b => b.addEventListener('click', open));
    document.querySelectorAll('[data-search-close]').forEach(b => b.addEventListener('click', close));
    input.addEventListener('input', () => render(input.value));
    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); modal.hidden ? open() : close(); }
        if (e.key === 'Escape' && !modal.hidden) close();
    });
})();
