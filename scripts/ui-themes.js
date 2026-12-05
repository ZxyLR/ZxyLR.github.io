/* Chroma Extensible Multi-UI Style Switcher */
(() => {
  "use strict";
  const STORAGE_KEY = 'chroma-ui-style';
  const STYLES = [
    { id: 'coral',  label: 'Coral',  name: 'Coral · 默认工作台' },
    { id: 'native', label: 'Native', name: 'Native · 玻璃拟态' },
    { id: 'btd6',   label: 'BTD6',   name: 'BTD6 · 气球塔防6' },
    { id: 'editorial', label: 'Editorial', name: 'Editorial · 极简编辑风' }
  ];

  const root = document.documentElement;
  const metaTheme = document.querySelector('meta[name="theme-color"]');

  function syncThemeColor() {
    if (!metaTheme) return;
    const ui = root.getAttribute('data-ui') || 'coral';
    const dark = root.getAttribute('data-theme') === 'dark';
    if (ui === 'native') {
      metaTheme.setAttribute('content', dark ? '#0B0B0D' : '#F6F6F4');
    } else if (ui === 'btd6') {
      metaTheme.setAttribute('content', dark ? '#1D1612' : '#C59A63');
    } else if (ui === 'editorial') {
      metaTheme.setAttribute('content', dark ? '#121212' : '#FAFAF9');
    } else {
      metaTheme.setAttribute('content', dark ? '#111012' : '#f2f2f4');
    }
  }

  function applyUI(id, persist = true) {
    const valid = STYLES.some(s => s.id === id) ? id : 'coral';
    root.setAttribute('data-ui', valid);
    if (persist) {
      try { localStorage.setItem(STORAGE_KEY, valid); } catch {}
    }
    const sel = document.getElementById('uiStyleSelect');
    if (sel && sel.value !== valid) sel.value = valid;
    syncThemeColor();
    window.dispatchEvent(new CustomEvent('chroma-ui-change', { detail: { ui: valid } }));
  }

  function populateSelect() {
    const sel = document.getElementById('uiStyleSelect');
    if (!sel) return;
    sel.innerHTML = '';
    for (const s of STYLES) {
      const opt = document.createElement('option');
      opt.value = s.id;
      opt.textContent = s.label;
      opt.title = s.name;
      sel.appendChild(opt);
    }
    sel.value = root.getAttribute('data-ui') || 'coral';
  }

  let saved = 'coral';
  try { saved = localStorage.getItem(STORAGE_KEY) || 'coral'; } catch {}
  applyUI(saved, false);

  const init = () => {
    populateSelect();
    const sel = document.getElementById('uiStyleSelect');
    if (sel) {
      sel.addEventListener('change', () => applyUI(sel.value, true));
    }
    // Keep theme-color aligned whenever light/dark mode toggles
    const obs = new MutationObserver(syncThemeColor);
    obs.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }

  window.ChromaUI = {
    list: () => STYLES.slice(),
    current: () => root.getAttribute('data-ui') || 'coral',
    set: (id) => applyUI(id, true),
    register: (def) => {
      if (!def || !def.id || STYLES.some(s => s.id === def.id)) return;
      STYLES.push({ id: def.id, label: def.label || def.id, name: def.name || def.id });
      populateSelect();
    }
  };
})();
