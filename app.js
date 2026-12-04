/* Phys3D Lab — Search Index, Real-Time Parameter Sliders, Telemetry, KaTeX, Constants Sheet, Ko-fi & Support via UPI */
(function () {
  'use strict';

  const DATA = window.PHYS_LAB_DATA || [];
  const state = {
    cls: 'ALL', branch: 'ALL', chapter: 'ALL',
    query: '', onlyBookmarks: false, activeId: null,
    bookmarks: new Set(), filtered: [], viewCount: 0
  };

  try {
    const savedBm = JSON.parse(localStorage.getItem('phys3d_bookmarks') || '[]');
    if (Array.isArray(savedBm)) savedBm.forEach((id) => state.bookmarks.add(id));
    if (localStorage.getItem('phys3d_theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    state.viewCount = parseInt(localStorage.getItem('phys3d_view_count') || '0', 10) || 0;
  } catch (_) {}

  const searchIndex = new Map();
  DATA.forEach((item) => {
    const blob = [
      item.id, item.title, item.formula, item.chapter, item.branch,
      'class ' + item.cls, item.summary, item.equation || '',
      (item.tags || []).join(' '), (item.notes || []).join(' ')
    ].join(' ').toLowerCase();
    searchIndex.set(item.id, blob);
  });

  const els = {
    sidebar: document.getElementById('sidebar'),
    backdrop: document.getElementById('sidebar-backdrop'),
    menuToggle: document.getElementById('menu-toggle'),
    searchInput: document.getElementById('search-input'),
    searchClear: document.getElementById('search-clear'),
    branchMobile: document.getElementById('branch-select-mobile'),
    chapterFilter: document.getElementById('chapter-filter'),
    resultCount: document.getElementById('result-count'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    conceptList: document.getElementById('concept-list'),
    bookmarkFilterBtn: document.getElementById('bookmark-filter-btn'),
    bookmarkCount: document.getElementById('bookmark-count'),
    themeToggle: document.getElementById('theme-toggle'),
    threeContainer: document.getElementById('three-container'),
    labelsLayer: document.getElementById('labels-layer'),
    hudTags: document.getElementById('hud-tags'),
    conceptTitle: document.getElementById('concept-title'),
    conceptFormula: document.getElementById('concept-formula'),
    btnBookmark: document.getElementById('btn-bookmark'),
    btnPlay: document.getElementById('btn-play'),
    btnSpeed: document.getElementById('btn-speed'),
    btnVectors: document.getElementById('btn-vectors'),
    btnTrails: document.getElementById('btn-trails'),
    btnAutorotate: document.getElementById('btn-autorotate'),
    btnResetSim: document.getElementById('btn-reset-sim'),
    telemetryBar: document.getElementById('telemetry-bar'),
    slidersGrid: document.getElementById('sliders-grid'),
    btnResetParams: document.getElementById('btn-reset-params'),
    inspector: document.getElementById('inspector'),
    statsStrip: document.getElementById('stats-strip'),
    conceptSummary: document.getElementById('concept-summary'),
    equationBlock: document.getElementById('equation-block'),
    rxnEq: document.getElementById('rxn-eq'),
    examNotes: document.getElementById('exam-notes'),
    tagsBlock: document.getElementById('tags-block'),
    relatedBlock: document.getElementById('related-block'),
    relatedChips: document.getElementById('related-chips'),
    prevBtn: document.getElementById('prev-concept-btn'),
    nextBtn: document.getElementById('next-concept-btn'),
    posIndicator: document.getElementById('position-indicator'),
    constOpenBtn: document.getElementById('const-open-btn'),
    constModal: document.getElementById('const-modal'),
    constClose: document.getElementById('const-close'),
    constGrid: document.getElementById('const-grid'),
    kofiModal: document.getElementById('kofi-modal'),
    kofiMilestonePill: document.getElementById('kofi-milestone-pill'),
    kofiClose: document.getElementById('kofi-close'),
    kofiLater: document.getElementById('kofi-later'),
    popupGpayToggle: document.getElementById('popup-gpay-toggle'),
    popupUpiQrBox: document.getElementById('popup-upi-qr-box'),
    footerGpayBtn: document.getElementById('footer-gpay-btn'),
    upiModal: document.getElementById('upi-modal'),
    upiClose: document.getElementById('upi-close')
  };

  let lastTeleKey = '';
  const engine = new window.Phys3DEngine(els.threeContainer, els.labelsLayer, (chips) => {
    const key = chips.map((c) => c[1]).join('|');
    if (key === lastTeleKey) return;
    lastTeleKey = key;
    els.telemetryBar.innerHTML = chips.map(([k, v]) => `<div class="tele-chip"><span>${k}:</span>${v}</div>`).join('');
  });
  engine.darkMode = document.documentElement.getAttribute('data-theme') === 'dark';

  function cleanTexToUnicode(str) {
    if (!str) return '';
    return str
      .replace(/\$\$/g, '').replace(/\$/g, '')
      .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1)/($2)')
      .replace(/\\sqrt\{([^}]+)\}/g, '√($1)')
      .replace(/\\vec\{([^}]+)\}/g, '$1⃗')
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\left|\\right|\\;|\\,|\\quad|\\!/g, ' ')
      .replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β')
      .replace(/\\gamma/g, 'γ').replace(/\\delta/g, 'δ').replace(/\\Delta/g, 'Δ')
      .replace(/\\lambda/g, 'λ').replace(/\\mu/g, 'μ').replace(/\\omega/g, 'ω')
      .replace(/\\Omega/g, 'Ω').replace(/\\phi/g, 'φ').replace(/\\Phi/g, 'Φ')
      .replace(/\\pi/g, 'π').replace(/\\sigma/g, 'σ').replace(/\\tau/g, 'τ')
      .replace(/\\varepsilon/g, 'ε').replace(/\\eta/g, 'η').replace(/\\rho/g, 'ρ')
      .replace(/\\infty/g, '∞').replace(/\\circ/g, '°').replace(/\\times/g, '×')
      .replace(/\\cdot/g, '·').replace(/\\pm/g, '±').replace(/\\mp/g, '∓')
      .replace(/\\propto/g, '∝').replace(/\\approx/g, '≈').replace(/\\ne/g, '≠')
      .replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\ll/g, '≪').replace(/\\gg/g, '≫')
      .replace(/\\implies/g, '⇒').replace(/\\to/g, '→').replace(/\\perp/g, '⊥')
      .replace(/\\parallel/g, '∥').replace(/\\uparrow/g, '↑').replace(/\\downarrow/g, '↓')
      .replace(/\\oint/g, '∮').replace(/\\partial/g, '∂').replace(/\\sin/g, 'sin')
      .replace(/\\cos/g, 'cos').replace(/\\tan/g, 'tan').replace(/\\cot/g, 'cot')
      .replace(/\\ln/g, 'ln').replace(/\\log/g, 'log')
      .replace(/\^2/g, '²').replace(/\^3/g, '³').replace(/\^\circ/g, '°')
      .replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  }

  function renderLatex(targetEl) {
    if (!targetEl) return;
    if (typeof window.renderMathInElement === 'function') {
      try {
        window.renderMathInElement(targetEl, {
          delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
          throwOnError: false
        });
        return;
      } catch (_) {}
    }
    // Fallback when KaTeX CDN is offline: clean readable Unicode math
    const walk = document.createTreeWalker(targetEl, NodeFilter.SHOW_TEXT, null);
    let node;
    while ((node = walk.nextNode())) {
      if (node.nodeValue && (node.nodeValue.includes('$') || node.nodeValue.includes('\\'))) {
        node.nodeValue = cleanTexToUnicode(node.nodeValue);
      }
    }
  }

  function saveBookmarks() {
    try { localStorage.setItem('phys3d_bookmarks', JSON.stringify(Array.from(state.bookmarks))); } catch (_) {}
    els.bookmarkCount.textContent = String(state.bookmarks.size);
  }

  function trackSimView() {
    state.viewCount += 1;
    try { localStorage.setItem('phys3d_view_count', String(state.viewCount)); } catch (_) {}
    if (state.viewCount > 0 && state.viewCount % 20 === 0) {
      els.kofiMilestonePill.textContent = `${state.viewCount} Simulations Explored`;
      els.kofiModal.classList.remove('hidden');
    }
  }

  function populateChapters() {
    const chapters = [], seen = new Set();
    DATA.forEach((item) => {
      if (state.cls !== 'ALL' && item.cls !== state.cls) return;
      if (state.branch !== 'ALL' && item.branch !== state.branch) return;
      const key = `${item.cls}|${item.chapter}`;
      if (!seen.has(key)) { seen.add(key); chapters.push({ cls: item.cls, chapter: item.chapter }); }
    });
    const prev = state.chapter;
    els.chapterFilter.innerHTML = '<option value="ALL">All Chapters</option>';
    chapters.forEach((c) => {
      const opt = document.createElement('option');
      opt.value = c.chapter;
      opt.textContent = `Cl ${c.cls} · ${c.chapter}`;
      els.chapterFilter.appendChild(opt);
    });
    if (chapters.some((c) => c.chapter === prev)) els.chapterFilter.value = prev;
    else { state.chapter = 'ALL'; els.chapterFilter.value = 'ALL'; }
  }

  function applyFilters() {
    const qTokens = state.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    state.filtered = DATA.filter((item) => {
      if (state.cls !== 'ALL' && item.cls !== state.cls) return false;
      if (state.branch !== 'ALL' && item.branch !== state.branch) return false;
      if (state.chapter !== 'ALL' && item.chapter !== state.chapter) return false;
      if (state.onlyBookmarks && !state.bookmarks.has(item.id)) return false;
      if (qTokens.length > 0) {
        const blob = searchIndex.get(item.id) || '';
        for (let i = 0; i < qTokens.length; i++) if (!blob.includes(qTokens[i])) return false;
      }
      return true;
    });
    const hasFilter = state.cls !== 'ALL' || state.branch !== 'ALL' || state.chapter !== 'ALL' || state.query.trim() !== '' || state.onlyBookmarks;
    els.resetFiltersBtn.classList.toggle('hidden', !hasFilter);
    els.resultCount.textContent = `Showing ${state.filtered.length} of ${DATA.length}`;
    renderSidebarList();
    updateNavButtons();
  }

  function renderSidebarList() {
    els.conceptList.innerHTML = '';
    if (!state.filtered.length) {
      els.conceptList.innerHTML = '<div class="empty-state">No physics simulations match your filters.</div>';
      return;
    }
    const groups = new Map();
    state.filtered.forEach((item) => {
      const gKey = `Class ${item.cls} · ${item.chapter}`;
      if (!groups.has(gKey)) groups.set(gKey, []);
      groups.get(gKey).push(item);
    });
    const frag = document.createDocumentFragment();
    groups.forEach((items, gTitle) => {
      const gh = document.createElement('div');
      gh.className = 'group-header';
      gh.innerHTML = `<span>${gTitle}</span><span>${items.length}</span>`;
      frag.appendChild(gh);
      items.forEach((item) => {
        const btn = document.createElement('button');
        btn.className = 'concept-item' + (item.id === state.activeId ? ' active' : '');
        btn.dataset.id = item.id;
        const cleanT = cleanTexToUnicode(item.title);
        const cleanF = cleanTexToUnicode(item.formula || '');
        btn.innerHTML = `
          <div class="item-main">
            <div class="item-title">${cleanT}</div>
            <div class="item-sub">${cleanF}</div>
          </div>
          <span class="tag-pill tag-${item.branch}">${item.branch}</span>
        `;
        btn.addEventListener('click', () => { selectSim(item.id, true, true); closeMobileSidebar(); });
        frag.appendChild(btn);
      });
    });
    els.conceptList.appendChild(frag);
  }

  function buildSliders(item) {
    els.slidersGrid.innerHTML = '';
    const controls = item.controls || [];
    const params = {};
    controls.forEach((c) => { params[c.key] = c.val; });

    controls.forEach((c) => {
      const wrap = document.createElement('div');
      wrap.className = 'slider-item';
      wrap.innerHTML = `
        <div class="slider-top">
          <label class="slider-label" for="sl-${c.key}">${c.label}</label>
          <span class="slider-val" id="val-${c.key}">${c.val} ${c.unit || ''}</span>
        </div>
        <input id="sl-${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}" />
      `;
      const inp = wrap.querySelector('input');
      const valEl = wrap.querySelector('.slider-val');
      inp.addEventListener('input', () => {
        const v = parseFloat(inp.value);
        valEl.textContent = `${v} ${c.unit || ''}`;
        engine.updateParams({ [c.key]: v });
      });
      els.slidersGrid.appendChild(wrap);
    });
    return params;
  }

  function selectSim(id, pushHash = false, countView = false) {
    const item = DATA.find((x) => x.id === id) || DATA[0];
    if (!item) return;
    const changed = state.activeId !== item.id;
    state.activeId = item.id;
    if (pushHash) { try { history.replaceState(null, '', '#' + item.id); } catch (_) {} }
    if (countView && changed) trackSimView();

    els.conceptList.querySelectorAll('.concept-item').forEach((el) => el.classList.toggle('active', el.dataset.id === item.id));

    els.hudTags.innerHTML = `
      <span class="tag-pill tag-cls">Class ${item.cls}</span>
      <span class="tag-pill tag-${item.branch}">${item.branch}</span>
      <span class="tag-pill tag-cls">${item.chapter}</span>
    `;
    els.conceptTitle.textContent = item.title;
    els.conceptFormula.textContent = item.formula || '';
    els.btnBookmark.classList.toggle('active', state.bookmarks.has(item.id));

    lastTeleKey = '';
    const initParams = buildSliders(item);
    engine.loadSim(item, initParams);

    els.statsStrip.innerHTML = (item.stats || []).map(([k, v]) => `
      <div class="stat-box"><div class="stat-label">${k}</div><div class="stat-val">${v}</div></div>
    `).join('');
    els.conceptSummary.textContent = item.summary || '';
    if (item.equation) {
      els.equationBlock.classList.remove('hidden');
      els.rxnEq.textContent = item.equation;
    } else {
      els.equationBlock.classList.add('hidden');
    }
    els.examNotes.innerHTML = (item.notes || []).map((n) => `<li>${n}</li>`).join('');
    els.tagsBlock.innerHTML = (item.tags || []).slice(0, 8).map((t) => `<span class="kw-tag">#${t}</span>`).join('');

    const rels = (item.related || []).map((rid) => DATA.find((x) => x.id === rid)).filter(Boolean);
    if (rels.length) {
      els.relatedBlock.classList.remove('hidden');
      els.relatedChips.innerHTML = '';
      rels.forEach((r) => {
        const b = document.createElement('button');
        b.className = 'rel-chip';
        b.textContent = r.title;
        b.addEventListener('click', () => selectSim(r.id, true, true));
        els.relatedChips.appendChild(b);
      });
    } else {
      els.relatedBlock.classList.add('hidden');
    }

    renderLatex(els.conceptTitle);
    renderLatex(els.conceptFormula);
    renderLatex(els.inspector);
    updateNavButtons();
  }

  function updateNavButtons() {
    const idx = state.filtered.findIndex((x) => x.id === state.activeId);
    els.prevBtn.disabled = idx <= 0;
    els.nextBtn.disabled = idx < 0 || idx >= state.filtered.length - 1;
    els.posIndicator.textContent = idx >= 0 ? `${idx + 1} / ${state.filtered.length}` : `${state.filtered.length} sims`;
  }

  function closeMobileSidebar() {
    els.sidebar.classList.remove('open');
    els.backdrop.classList.add('hidden');
  }

  // Constants Modal
  els.constOpenBtn.addEventListener('click', () => {
    const list = window.PHYSICS_CONSTANTS || [];
    els.constGrid.innerHTML = list.map((c) => `
      <div class="const-card">
        <div class="const-name">${c.name}</div>
        <div class="const-val">${c.val}</div>
        <div class="const-dim">Dimensions: ${c.dim}</div>
      </div>
    `).join('');
    els.constModal.classList.remove('hidden');
  });
  els.constClose.addEventListener('click', () => els.constModal.classList.add('hidden'));
  els.constModal.addEventListener('click', (e) => { if (e.target === els.constModal) els.constModal.classList.add('hidden'); });

  // Ko-fi & UPI Modal handlers (QR only revealed on button click)
  const closeKofiModal = () => {
    els.kofiModal.classList.add('hidden');
    els.popupUpiQrBox.classList.add('hidden');
  };
  els.kofiClose.addEventListener('click', closeKofiModal);
  els.kofiLater.addEventListener('click', closeKofiModal);
  els.kofiModal.addEventListener('click', (e) => { if (e.target === els.kofiModal) closeKofiModal(); });
  els.popupGpayToggle.addEventListener('click', () => els.popupUpiQrBox.classList.toggle('hidden'));
  els.footerGpayBtn.addEventListener('click', () => els.upiModal.classList.remove('hidden'));
  els.upiClose.addEventListener('click', () => els.upiModal.classList.add('hidden'));
  els.upiModal.addEventListener('click', (e) => { if (e.target === els.upiModal) els.upiModal.classList.add('hidden'); });

  document.querySelectorAll('[data-copy-upi]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const val = btn.getAttribute('data-copy-upi') || 'sivasachin022@oksbi';
      const done = () => { const orig = btn.textContent; btn.textContent = 'Copied!'; setTimeout(() => { btn.textContent = orig; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(done).catch(() => {
          const ta = document.createElement('textarea'); ta.value = val; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); } catch (_) {} document.body.removeChild(ta); done();
        });
      } else {
        const ta = document.createElement('textarea'); ta.value = val; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (_) {} document.body.removeChild(ta); done();
      }
    });
  });

  // UI Event bindings
  els.menuToggle.addEventListener('click', () => {
    const open = els.sidebar.classList.toggle('open');
    els.backdrop.classList.toggle('hidden', !open);
  });
  els.backdrop.addEventListener('click', closeMobileSidebar);
  els.searchInput.addEventListener('input', () => { state.query = els.searchInput.value; els.searchClear.classList.toggle('hidden', !state.query); applyFilters(); });
  els.searchClear.addEventListener('click', () => { els.searchInput.value = ''; state.query = ''; els.searchClear.classList.add('hidden'); applyFilters(); els.searchInput.focus(); });

  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== els.searchInput) { e.preventDefault(); els.searchInput.focus(); }
    else if (e.key === 'Escape') {
      els.constModal.classList.add('hidden'); closeKofiModal(); els.upiModal.classList.add('hidden');
      if (document.activeElement === els.searchInput) els.searchInput.blur();
    }
  });

  function setBranch(b) {
    state.branch = b;
    document.querySelectorAll('[data-branch]').forEach((el) => el.classList.toggle('active', el.dataset.branch === b));
    els.branchMobile.value = b;
    populateChapters(); applyFilters();
  }
  document.querySelectorAll('[data-branch]').forEach((btn) => btn.addEventListener('click', () => setBranch(btn.dataset.branch)));
  els.branchMobile.addEventListener('change', () => setBranch(els.branchMobile.value));
  document.querySelectorAll('[data-class]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cls = btn.dataset.class;
      document.querySelectorAll('[data-class]').forEach((el) => el.classList.toggle('active', el.dataset.class === state.cls));
      populateChapters(); applyFilters();
    });
  });
  els.chapterFilter.addEventListener('change', () => { state.chapter = els.chapterFilter.value; applyFilters(); });

  els.resetFiltersBtn.addEventListener('click', () => {
    state.cls = 'ALL'; state.branch = 'ALL'; state.chapter = 'ALL'; state.query = ''; state.onlyBookmarks = false;
    els.searchInput.value = ''; els.searchClear.classList.add('hidden'); els.bookmarkFilterBtn.classList.remove('active');
    document.querySelectorAll('[data-class]').forEach((el) => el.classList.toggle('active', el.dataset.class === 'ALL'));
    setBranch('ALL');
  });

  els.btnBookmark.addEventListener('click', () => {
    if (!state.activeId) return;
    if (state.bookmarks.has(state.activeId)) state.bookmarks.delete(state.activeId);
    else state.bookmarks.add(state.activeId);
    els.btnBookmark.classList.toggle('active', state.bookmarks.has(state.activeId));
    saveBookmarks();
    if (state.onlyBookmarks) applyFilters();
  });
  els.bookmarkFilterBtn.addEventListener('click', () => {
    state.onlyBookmarks = !state.onlyBookmarks;
    els.bookmarkFilterBtn.classList.toggle('active', state.onlyBookmarks);
    applyFilters();
  });

  els.themeToggle.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      try { localStorage.setItem('phys3d_theme', 'light'); } catch (_) {}
      engine.setTheme(false);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      try { localStorage.setItem('phys3d_theme', 'dark'); } catch (_) {}
      engine.setTheme(true);
    }
  });

  // Viewport HUD
  els.btnPlay.addEventListener('click', () => {
    engine.playing = !engine.playing;
    els.btnPlay.textContent = engine.playing ? 'Pause' : 'Play';
    els.btnPlay.classList.toggle('active', engine.playing);
  });
  const speeds = [0.25, 0.5, 1.0, 2.0];
  els.btnSpeed.addEventListener('click', () => {
    const next = speeds[(speeds.indexOf(engine.timeScale) + 1) % speeds.length];
    engine.timeScale = next;
    els.btnSpeed.textContent = `${next}×`;
  });
  els.btnVectors.addEventListener('click', () => {
    engine.showVectors = !engine.showVectors;
    els.btnVectors.classList.toggle('active', engine.showVectors);
    engine.rebuild(true);
  });
  els.btnTrails.addEventListener('click', () => {
    engine.showTrails = !engine.showTrails;
    els.btnTrails.classList.toggle('active', engine.showTrails);
    engine.rebuild(true);
  });
  els.btnAutorotate.addEventListener('click', () => {
    engine.autoRotate = !engine.autoRotate;
    els.btnAutorotate.classList.toggle('active', engine.autoRotate);
  });
  const resetCurrent = () => {
    const item = DATA.find((x) => x.id === state.activeId);
    if (item) selectSim(item.id, false, false);
  };
  els.btnResetSim.addEventListener('click', resetCurrent);
  els.btnResetParams.addEventListener('click', resetCurrent);

  els.prevBtn.addEventListener('click', () => {
    const idx = state.filtered.findIndex((x) => x.id === state.activeId);
    if (idx > 0) selectSim(state.filtered[idx - 1].id, true, true);
  });
  els.nextBtn.addEventListener('click', () => {
    const idx = state.filtered.findIndex((x) => x.id === state.activeId);
    if (idx >= 0 && idx < state.filtered.length - 1) selectSim(state.filtered[idx + 1].id, true, true);
  });

  // Init
  saveBookmarks();
  populateChapters();
  applyFilters();
  const hash = (window.location.hash || '').replace(/^#/, '');
  const start = DATA.find((x) => x.id === hash) || DATA[0];
  if (start) selectSim(start.id, false, false);
  window.addEventListener('load', () => { renderLatex(els.conceptTitle);
    renderLatex(els.conceptFormula); renderLatex(els.inspector); });
})();
