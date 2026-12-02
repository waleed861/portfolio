'use strict';

/**
 * Component Loader
 * Fetches each section HTML file, injects it into the page,
 * runs the preloader counter, then boots script.js.
 */
const COMPONENTS = [
    { id: 'comp-cursor', file: 'cursor' },
    { id: 'comp-navbar', file: 'navbar' },
    { id: 'comp-hero', file: 'hero' },
    { id: 'comp-about', file: 'about' },
    { id: 'comp-experience', file: 'experience' },
    { id: 'comp-projects', file: 'projects' },
    { id: 'comp-skills', file: 'skills' },
    { id: 'comp-education', file: 'education' },
    { id: 'comp-contact', file: 'contact' },
];

async function loadComponent({ id, file }) {
    const el = document.getElementById(id);
    if (!el) return;
    try {
        const res = await fetch(`components/${file}.html`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const html = await res.text();
        el.replaceWith(document.createRange().createContextualFragment(html));
    } catch (err) {
        console.warn(`[component-loader] Could not load ${file}.html`, err);
        el.remove();
    }
}

/* Preloader counter: runs while components load, never shorter than ~1.1s */
function runCounter(done) {
    const countEl = document.getElementById('loaderCount');
    const barEl = document.getElementById('loaderBar');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = reduce ? 200 : 1100;
    const start = performance.now();
    let finished = false;
    function tick(now) {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const v = Math.round(eased * 100);
        if (countEl) countEl.textContent = String(v).padStart(2, '0');
        if (barEl) barEl.style.transform = `scaleX(${eased})`;
        if (p < 1) requestAnimationFrame(tick);
        else if (!finished) { finished = true; done(); }
    }
    requestAnimationFrame(tick);
}

async function init() {
    const counterDone = new Promise(r => runCounter(r));
    await Promise.all([Promise.all(COMPONENTS.map(loadComponent)), counterDone]);

    const loader = document.getElementById('page-loader');
    document.documentElement.classList.add('is-loaded');
    if (loader) setTimeout(() => loader.remove(), 1200);

    const script = document.createElement('script');
    script.src = 'script.js';
    document.body.appendChild(script);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
