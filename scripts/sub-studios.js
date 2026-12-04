/* Chroma Sub-Studios Bridge, Mobile Workspace & Help Dialog */
(() => {
  const studio = document.getElementById('textStudio');
  const view = document.getElementById('textStudioView');
  const launch = document.getElementById('textStudioButton');
  let textStudioHtml = null;
  let coralCssText = null;

  const p2t = document.getElementById('pixelToText');
  if (p2t) {
    p2t.onclick = () => {
      document.getElementById('ptStudio').close();
      launch.click();
    };
  }

  window.addEventListener('message', event => {
    if (event.source === view.contentWindow && event.data?.action === 'chroma-open-pixel' && studio.open) {
      studio.close();
      document.getElementById('ptLaunch').click();
    }
  });

  const paintTextStudio = () => {
    try {
      const doc = view.contentDocument;
      if (!doc || !doc.head) return;
      const theme = document.documentElement.getAttribute('data-theme') || 'light';
      const ui = document.documentElement.getAttribute('data-ui') || 'coral';
      doc.documentElement.setAttribute('data-theme', theme);
      doc.documentElement.setAttribute('data-ui', ui);
      if (doc.getElementById('chroma-coral-theme')) return;
      const style = doc.createElement('style');
      style.id = 'chroma-coral-theme';
      style.textContent = coralCssText || '';
      doc.head.appendChild(style);
    } catch (err) {
      console.warn('text studio theme skipped', err);
    }
  };
  view.addEventListener('load', paintTextStudio);
  window.addEventListener('chroma-ui-change', (ev) => {
    try {
      const doc = view.contentDocument;
      if (doc && doc.documentElement) {
        doc.documentElement.setAttribute('data-ui', (ev.detail && ev.detail.ui) || document.documentElement.getAttribute('data-ui') || 'coral');
      }
    } catch {}
  });

  launch.addEventListener('click', async () => {
    studio.showModal();
    if (!view.hasAttribute('srcdoc')) {
      try {
        const [htmlRes, cssRes] = await Promise.all([
          textStudioHtml ? Promise.resolve(null) : fetch('./assets/text-studio.html?v=14'),
          coralCssText !== null ? Promise.resolve(null) : fetch('./assets/text-studio-coral.css?v=14')
        ]);
        if (htmlRes) {
          if (!htmlRes.ok) throw Error('加载失败 ' + htmlRes.status);
          textStudioHtml = await htmlRes.text();
        }
        if (cssRes && cssRes.ok) {
          coralCssText = await cssRes.text();
        }
        view.srcdoc = textStudioHtml;
      } catch (err) {
        console.error('text studio load failed', err);
      }
    }
    view.focus();
  });

  window.addEventListener('message', event => {
    if (event.source === view.contentWindow && event.data?.action === 'chroma-close-text' && studio.open) {
      studio.close();
    }
  });
  studio.addEventListener('close', () => launch.focus({ preventScroll: true }));
})();

/* --- Mobile Workspace --- */
(() => {
  "use strict";
  const panels = {
    layers: document.querySelector('.studio .layer-panel'),
    properties: document.querySelector('.studio .properties'),
    presets: document.querySelector('.studio .presets')
  };
  if (!panels.layers || !panels.properties || !panels.presets) return;

  const dock = document.createElement('div');
  dock.id = 'mobileDock';
  dock.setAttribute('aria-label', '移动端工作区面板');
  dock.innerHTML =
    '<button type="button" data-panel="layers" aria-expanded="false"><span>图层</span><span class="dock-count" data-count="layers">3</span></button>' +
    '<button type="button" data-panel="properties" aria-expanded="false"><span>属性</span></button>' +
    '<button type="button" data-panel="presets" aria-expanded="false"><span>预设</span><span class="dock-count" data-count="presets">60</span></button>' +
    '<button type="button" id="mobileDockClose" aria-label="收起面板" hidden>×</button>';
  document.body.append(dock);

  Object.entries(panels).forEach(([key, panel]) => {
    if (!panel.id) panel.id = 'mobilePanel-' + key;
    const btn = dock.querySelector('[data-panel="' + key + '"]');
    btn.setAttribute('aria-controls', panel.id);
  });

  const closeButton = dock.querySelector('#mobileDockClose');
  const mq = window.matchMedia('(max-width: 780px)');
  let openPanel = null;

  // Off-screen sheets must not keep keyboard focus; desktop keeps the panels
  // in normal flow, so inert only ever applies while the sheet layout is on.
  function syncInert() {
    Object.entries(panels).forEach(([key, panel]) => {
      panel.inert = mq.matches && key !== openPanel;
    });
  }

  function close() {
    if (!openPanel) return;
    const active = dock.querySelector('[data-panel="' + openPanel + '"]');
    if (active) active.setAttribute('aria-expanded', 'false');
    panels[openPanel].classList.remove('is-mobile-open');
    openPanel = null;
    closeButton.hidden = true;
    document.body.classList.remove('mobile-drawer-open');
    syncInert();
  }

  function open(name) {
    if (openPanel === name) { close(); return; }
    close();
    openPanel = name;
    const btn = dock.querySelector('[data-panel="' + name + '"]');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    panels[name].classList.add('is-mobile-open');
    panels[name].scrollTop = 0;
    syncInert();
    closeButton.hidden = false;
    document.body.classList.add('mobile-drawer-open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  syncInert();

  dock.querySelectorAll('[data-panel]').forEach(btn => {
    btn.addEventListener('click', () => open(btn.dataset.panel));
  });
  closeButton.addEventListener('click', close);

  // Switching into the pixel/text studios closes the drawer; the modal owns
  // the viewport while it is open.
  const modeButtons = ['ptLaunch', 'textStudioButton'];
  for (const id of modeButtons) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', close, { passive: true });
  }

  const syncViewport = () => {
    if (!mq.matches) close();
    syncInert();
  };
  if (mq.addEventListener) mq.addEventListener('change', syncViewport);
  else if (mq.addListener) mq.addListener(syncViewport);

  // Keep the tiny dock count badges in step with the app's own counters.
  const syncCounts = () => {
    const layer = document.getElementById('layerCount');
    const preset = document.getElementById('presetCount');
    const dockLayer = dock.querySelector('[data-count="layers"]');
    const dockPreset = dock.querySelector('[data-count="presets"]');
    if (layer && dockLayer) dockLayer.textContent = layer.textContent.trim();
    if (preset && dockPreset) dockPreset.textContent = preset.textContent.trim();
  };
  syncCounts();
  const observer = new MutationObserver(syncCounts);
  for (const id of ['layerCount', 'presetCount']) {
    const el = document.getElementById(id);
    if (el) observer.observe(el, { childList: true, characterData: true, subtree: true });
  }

  document.body.classList.add('mobile-dock-ready');
})();

/* --- Help Dialog --- */
(() => {
  const dialog = document.getElementById('helpDialog');
  const triggers = ['helpButton','helpCanvas'].map(id => document.getElementById(id)).filter(Boolean);
  if (!dialog || !triggers.length) return;
  const close = () => dialog.close();
  triggers.forEach(btn => btn.addEventListener('click', () => dialog.showModal()));
  document.getElementById('helpClose').addEventListener('click', close);
  document.getElementById('helpDone').addEventListener('click', close);
  document.addEventListener('keydown', (e) => {
    if (e.key === '?' || (e.key === '/' && e.shiftKey)) {
      if (!dialog.open && !(e.target instanceof HTMLInputElement) && !(e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault(); dialog.showModal();
      }
    }
    if (e.key === 'Escape' && dialog.open) close();
  });
})();
