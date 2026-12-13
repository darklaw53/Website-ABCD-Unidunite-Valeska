/*
 * script.js — runtime behaviour
 *
 * Handles:
 *   • click navigation on [data-target] / [role=button]
 *   • popups on [data-popup-open] / [data-popup-close]
 *   • theme cycling via [data-theme-toggle] and localStorage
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
});
