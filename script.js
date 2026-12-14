/*
 * script.js — runtime behaviour
 *
 * Handles:
 *   • click navigation on [data-target] / [role=button]
 *   • popups on [data-popup-open] / [data-popup-close]
 *   • theme cycling via [data-theme-toggle] and localStorage
 *   • filmstrip tabs on [data-tab-group-root]
 */
document.addEventListener('DOMContentLoaded', () => {

    document.querySelectorAll('[data-target]').forEach(el => {
        el.addEventListener('click', () => { window.location.href = el.dataset.target; });
    });

    document.querySelectorAll('[data-popup-open]').forEach(el => {
        el.addEventListener('click', () => {
            const popup = document.getElementById(el.dataset.popupOpen);
            if (!popup) return;
            const iframe = popup.querySelector('[data-youtube-player]');
            if (el.dataset.youtube && iframe) iframe.src = el.dataset.youtube;
            popup.classList.add('is-open');
        });
    });

    document.querySelectorAll('[data-popup-close]').forEach(el => {
        el.addEventListener('click', () => {
            const popup = el.closest('.popup');
            if (!popup) return;
            popup.classList.remove('is-open');
            popup.querySelectorAll('[data-youtube-player]').forEach(p => p.src = 'about:blank');
        });
    });

    document.querySelectorAll('[role="button"], [data-target]').forEach(el => {
        if (el.tagName === 'A' || el.tagName === 'BUTTON') return;
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
        el.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); }
        });
    });

    const themes = (window.__THEMES || []).filter(t => t && t.slug);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

    function currentSlug() {
        return document.documentElement.getAttribute('data-theme') || '';
    }

    function isDarkNow() {
        const slug = currentSlug();
        const match = themes.find(t => t.slug === slug);
        if (match) return !!match.dark;
        return prefersDark.matches;
    }

    function syncToggleLabels() {
        const dark = isDarkNow();
        document.querySelectorAll('[data-theme-toggle]').forEach(el => {
            el.setAttribute('aria-pressed', dark ? 'true' : 'false');
        });
    }

    syncToggleLabels();

    if (themes.length >= 2) {
        document.querySelectorAll('[data-theme-toggle]').forEach(el => {
            el.addEventListener('click', () => {
                const cur = currentSlug();
                let idx = themes.findIndex(t => t.slug === cur);
                if (idx < 0) idx = -1;
                const next = themes[(idx + 1) % themes.length];
                document.documentElement.setAttribute('data-theme', next.slug);
                try { localStorage.setItem('theme', next.slug); } catch (e) {}
                syncToggleLabels();
            });
        });
    }

    prefersDark.addEventListener('change', () => {
        if (!currentSlug()) syncToggleLabels();
    });

    // ????????????????? Tab groups ?????????????????

    document.querySelectorAll('[data-tab-group-root]').forEach(root => {
        const cardsContainer  = root.querySelector('[data-tab-contains="cards"]');
        const panelsContainer = root.querySelector('[data-tab-contains="panels"]');
        const cards  = cardsContainer  ? Array.from(cardsContainer.querySelectorAll('[data-tab-card]'))   : [];
        const panels = panelsContainer ? Array.from(panelsContainer.querySelectorAll('[data-tab-panel]')) : [];

        let activeIndex = parseInt(root.dataset.tabDefault || '0', 10) || 0;
        const maxIndex = Math.max(cards.length, panels.length) - 1;
        if (activeIndex < 0) activeIndex = 0;
        if (maxIndex >= 0 && activeIndex > maxIndex) activeIndex = maxIndex;

        function setActive(idx) {
            if (maxIndex < 0) return;
            if (idx < 0) idx = 0;
            if (idx > maxIndex) idx = maxIndex;
            activeIndex = idx;

            cards.forEach((c, i) => c.classList.toggle('is-selected', i === idx));
            panels.forEach((p, i) => p.classList.toggle('is-active', i === idx));

            const activeCard = cards[idx];
            if (activeCard && cardsContainer) {
                const cr = cardsContainer.getBoundingClientRect();
                const ar = activeCard.getBoundingClientRect();
                if (ar.left < cr.left || ar.right > cr.right) {
                    activeCard.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                }
            }
        }

        cards.forEach((card, i) => card.addEventListener('click', () => setActive(i)));

        root.querySelectorAll('[data-tab-panels-prev]').forEach(el =>
            el.addEventListener('click', () => setActive(activeIndex - 1)));
        root.querySelectorAll('[data-tab-panels-next]').forEach(el =>
            el.addEventListener('click', () => setActive(activeIndex + 1)));

        root.querySelectorAll('[data-tab-cards-prev]').forEach(el =>
            el.addEventListener('click', () => {
                if (!cardsContainer || cards.length === 0) return;
                const w = cards[0].getBoundingClientRect().width;
                cardsContainer.scrollBy({ left: -w, behavior: 'smooth' });
            }));
        root.querySelectorAll('[data-tab-cards-next]').forEach(el =>
            el.addEventListener('click', () => {
                if (!cardsContainer || cards.length === 0) return;
                const w = cards[0].getBoundingClientRect().width;
                cardsContainer.scrollBy({ left: w, behavior: 'smooth' });
            }));

        setActive(activeIndex);
    });
});
