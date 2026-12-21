// Language: every page carries both languages, marked with data-l="es" or data-l="en".
// This script picks one before the first paint and CSS hides the other. Without
// JavaScript both stay visible. The choice comes from #es / #en in the URL (the
// app and old links use them), then the visitor's last choice, then the browser.
(() => {
  const root = document.documentElement;
  const KEY = 'lias-lang';
  const LANGS = ['es', 'en'];

  function stored() {
    try { return localStorage.getItem(KEY); } catch { return null; }
  }

  function pick() {
    const hash = location.hash.slice(1);
    if (LANGS.includes(hash)) return hash;
    const saved = stored();
    if (LANGS.includes(saved)) return saved;
    return (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
  }

  function apply(lang, remember) {
    root.dataset.lang = lang;
    root.lang = lang;
    if (root.dataset[`title${lang === 'es' ? 'Es' : 'En'}`]) {
      document.title = root.dataset[`title${lang === 'es' ? 'Es' : 'En'}`];
    }
    document.querySelectorAll('[data-set-lang]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.setLang === lang));
    });
    if (remember) {
      try { localStorage.setItem(KEY, lang); } catch { /* private mode: fine */ }
    }
  }

  apply(pick(), false);
  // Only one language shows, so #es / #en just choose it: drop the hash so the page opens at the top.
  if (LANGS.includes(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search);

  document.addEventListener('DOMContentLoaded', () => {
    apply(root.dataset.lang, false);
    document.querySelectorAll('[data-set-lang]').forEach((button) => {
      button.addEventListener('click', () => {
        apply(button.dataset.setLang, true);
        if (LANGS.includes(location.hash.slice(1))) history.replaceState(null, '', location.pathname);
      });
    });
  });

  window.addEventListener('hashchange', () => {
    const hash = location.hash.slice(1);
    if (LANGS.includes(hash)) apply(hash, false);
  });
})();
