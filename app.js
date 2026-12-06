/* Phys3D Lab v2 — Studio Workbench Controller with Instant Live Calculations, Telemetry Cards, KaTeX & UPI/Ko-fi */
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
    telemetryGrid: document.getElementById('telemetry-grid'),
    liveCalcBox: document.getElementById('live-calc-box'),
    slidersGrid: document.getElementById('sliders-grid'),
    btnResetParams: document.getElementById('btn-reset-params'),
    inspector: document.getElementById('inspector'),
    statsStrip: document.getElementById('stats-strip'),
    conceptSummary: document.getElementById('concept-summary'),
    equationBlock: document.getElementById('equation-block'),
    rxnEq: document.getElementById('rxn-eq'),
    examNotes: document.getElementById('exam-notes'),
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

  function cleanTexToUnicode(str) {
    if (!str) return '';
    return str
      .replace(/\$\$/g, '').replace(/\$/g, '')
      .replace(/\\text\{([^}]+)\}/g, '$1')
      .replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\mu/g, 'μ')
      .replace(/\\delta/g, 'δ').replace(/\\lambda/g, 'λ').replace(/\\omega/g, 'ω')
      .replace(/\\phi/g, 'φ').replace(/\\pi/g, 'π').replace(/\^\\circ/g, '°').replace(/\\circ/g, '°')
      .replace(/\\gg/g, '≫').replace(/\\ll/g, '≪').replace(/\\le/g, '≤').replace(/\\ge/g, '≥')
      .replace(/\\implies/g, '⇒').replace(/\\vec\{([^}]+)\}/g, '$1')
      .replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  }

  // Balanced-brace LaTeX to stacked HTML fraction/sqrt fallback (used ONLY if KaTeX CDN is offline)
  function texToStackedHTML(tex) {
    let s = tex;
    const readGroup = (str, start) => {
      if (str[start] !== '{') return [str[start] || '', start + 1];
      let d = 0, i = start;
      for (; i < str.length; i++) {
        if (str[i] === '{') d++;
        else if (str[i] === '}') { d--; if (d === 0) return [str.slice(start + 1, i), i + 1]; }
      }
      return [str.slice(start + 1), str.length];
    };
    const expandCmd = (str, cmd, fn) => {
      let out = '', i = 0;
      while (i < str.length) {
        const idx = str.indexOf(cmd, i);
        if (idx === -1) { out += str.slice(i); break; }
        out += str.slice(i, idx);
        let p = idx + cmd.length;
        while (str[p] === ' ') p++;
        if (cmd === '\\frac') {
          const [num, p1] = readGroup(str, p);
          const [den, p2] = readGroup(str, p1);
          out += fn(texToStackedHTML(num), texToStackedHTML(den));
          i = p2;
        } else {
          const [arg, p1] = readGroup(str, p);
          out += fn(texToStackedHTML(arg));
          i = p1;
        }
      }
      return out;
    };
    s = expandCmd(s, '\\frac', (n, d) => `<span class="mfrac"><span class="mnum">${n}</span><span class="mden">${d}</span></span>`);
    s = expandCmd(s, '\\sqrt', (a) => `<span class="msqrt">√<span class="msqrt-rad">${a}</span></span>`);
    s = expandCmd(s, '\\text', (a) => `<span class="mrm">${a}</span>`);
    s = expandCmd(s, '\\vec', (a) => `${a}&#8407;`);
    s = s
      .replace(/\\left\(/g, '(').replace(/\\right\)/g, ')').replace(/\\left|\\right/g, '')
      .replace(/\\;|\\,|\\quad|\\!/g, ' ')
      .replace(/\\theta/g, 'θ').replace(/\\alpha/g, 'α').replace(/\\beta/g, 'β')
      .replace(/\\gamma/g, 'γ').replace(/\\delta/g, 'δ').replace(/\\Delta/g, 'Δ')
      .replace(/\\lambda/g, 'λ').replace(/\\mu/g, 'μ').replace(/\\omega/g, 'ω')
      .replace(/\\Omega/g, 'Ω').replace(/\\phi/g, 'φ').replace(/\\Phi/g, 'Φ')
      .replace(/\\pi/g, 'π').replace(/\\sigma/g, 'σ').replace(/\\tau/g, 'τ')
      .replace(/\\varepsilon/g, 'ε').replace(/\\eta/g, 'η').replace(/\\rho/g, 'ρ')
      .replace(/\\infty/g, '∞').replace(/\^\\circ/g, '°').replace(/\\circ/g, '°')
      .replace(/\\times/g, '×').replace(/\\cdot/g, '·').replace(/\\pm/g, '±').replace(/\\mp/g, '∓')
      .replace(/\\propto/g, '∝').replace(/\\approx/g, '≈').replace(/\\ne/g, '≠')
      .replace(/\\le/g, '≤').replace(/\\ge/g, '≥').replace(/\\ll/g, '≪').replace(/\\gg/g, '≫')
      .replace(/\\implies/g, '⇒').replace(/\\to/g, '→').replace(/\\perp/g, '⊥')
      .replace(/\\parallel/g, '∥').replace(/\\uparrow/g, '↑').replace(/\\downarrow/g, '↓')
      .replace(/\\oint/g, '∮').replace(/\\partial/g, '∂')
      .replace(/\\(sin|cos|tan|cot|ln|log|max|min)/g, '<span class="mrm">$1</span>')
      .replace(/\^\{([^}]+)\}/g, '<sup>$1</sup>').replace(/\^([0-9a-zA-Z'\-])/g, '<sup>$1</sup>')
      .replace(/_\{([^}]+)\}/g, '<sub>$1</sub>').replace(/_([0-9a-zA-Z])/g, '<sub>$1</sub>')
      .replace(/[{}]/g, '');
    return `<span class="math-expr">${s}</span>`;
  }

  function renderMathString(raw, displayMode = false) {
    if (!raw) return '';
    return raw.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_m, disp, inl) => {
      const tex = (disp || inl || '').trim();
      const isDisp = Boolean(disp) || displayMode;
      if (window.katex && typeof window.katex.renderToString === 'function') {
        try { return window.katex.renderToString(tex, { displayMode: isDisp, throwOnError: false }); }
        catch (_) {}
      }
      return texToStackedHTML(tex);
    });
  }

  let lastTeleKey = '';
  const engine = new window.Phys3DEngine(
    els.threeContainer,
    els.labelsLayer,
    (chips) => {
      const key = chips.map((c) => c[0] + ':' + c[1]).join('|');
      if (key === lastTeleKey) return;
      lastTeleKey = key;
      els.telemetryGrid.innerHTML = chips.map(([k, v]) => `
        <div class="tele-card">
          <div class="tele-label">${k}</div>
          <div class="tele-value">${v}</div>
        </div>
      `).join('');
    },
    (calcLines) => {
      els.liveCalcBox.innerHTML = (calcLines || []).map(([expr, res]) => `
        <div class="calc-line">
          <span class="calc-expr">${renderMathString(expr)}</span>
          <span class="calc-res">${res}</span>
        </div>
      `).join('');
    }
  );
  engine.darkMode = document.documentElement.getAttribute('data-theme') === 'dark';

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
    els.resultCount.textContent = `${state.filtered.length} of ${DATA.length} simulations`;
    renderSidebarList();
    updateNavButtons();
  }

  function renderSidebarList() {
    els.conceptList.innerHTML = '';
    if (!state.filtered.length) {
      els.conceptList.innerHTML = '<div class="empty-state">No simulations match your filters.</div>';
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
        btn.innerHTML = `
          <span class="item-title">${cleanTexToUnicode(item.title)}</span>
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
          <span class="slider-val" id="val-${c.key}">${c.val}${c.unit ? ' ' + c.unit : ''}</span>
        </div>
        <input id="sl-${c.key}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.val}" />
      `;
      const inp = wrap.querySelector('input');
      const valEl = wrap.querySelector('.slider-val');
      const onSliderChange = () => {
        const v = parseFloat(inp.value);
        valEl.textContent = `${v}${c.unit ? ' ' + c.unit : ''}`;
        lastTeleKey = '';
        engine.updateParams({ [c.key]: v });
      };
      inp.addEventListener('input', onSliderChange);
      inp.addEventListener('change', onSliderChange);
      els.slidersGrid.appendChild(wrap);
    });
    return params;
  }


  function setPanelTab(tabName) {
    document.querySelectorAll('#panel-tabs .ptab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    ['lab', 'info', 'exam'].forEach((t) => {
      const pane = document.getElementById('pane-' + t);
      if (pane) pane.classList.toggle('active', t === tabName);
    });
    const sc = document.getElementById('panel-scroll');
    if (sc) sc.scrollTop = 0;
  }

  document.querySelectorAll('#panel-tabs .ptab-btn').forEach((btn) => {
    btn.addEventListener('click', () => setPanelTab(btn.dataset.tab));
  });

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
    els.conceptTitle.innerHTML = renderMathString(item.title);
    els.conceptFormula.innerHTML = renderMathString(item.formula || '');
    els.btnBookmark.classList.toggle('active', state.bookmarks.has(item.id));

    lastTeleKey = '';
    const initParams = buildSliders(item);
    engine.loadSim(item, initParams);

    els.statsStrip.innerHTML = (item.stats || []).map(([k, v]) => `
      <div class="stat-box"><div class="stat-label">${k}</div><div class="stat-val">${renderMathString(v)}</div></div>
    `).join('');
    els.conceptSummary.innerHTML = renderMathString(item.summary || '');
    if (item.equation) {
      els.equationBlock.classList.remove('hidden');
      els.rxnEq.innerHTML = renderMathString(item.equation, true);
    } else {
      els.equationBlock.classList.add('hidden');
    }
    els.examNotes.innerHTML = (item.notes || []).map((n) => `<li>${renderMathString(n)}</li>`).join('');

    const rels = (item.related || []).map((rid) => DATA.find((x) => x.id === rid)).filter(Boolean);
    if (rels.length) {
      els.relatedBlock.classList.remove('hidden');
      els.relatedChips.innerHTML = '';
      rels.forEach((r) => {
        const b = document.createElement('button');
        b.className = 'rel-chip';
        b.textContent = cleanTexToUnicode(r.title);
        b.addEventListener('click', () => selectSim(r.id, true, true));
        els.relatedChips.appendChild(b);
      });
    } else {
      els.relatedBlock.classList.add('hidden');
    }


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

  // Ko-fi & UPI Modal handlers
  const closeKofiModal = () => { els.kofiModal.classList.add('hidden'); els.popupUpiQrBox.classList.add('hidden'); };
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

  // UI Events
  
  const sbCloseBtn = document.getElementById('sidebar-close-btn');
  if (sbCloseBtn) {
    sbCloseBtn.addEventListener('click', () => {
      if (window.innerWidth > 1060) {
        document.body.classList.add('sidebar-collapsed');
        try { localStorage.setItem('phys3d_sidebar_collapsed', '1'); } catch (_) {}
      } else {
        closeMobileSidebar();
      }
    });
  }

  els.menuToggle.addEventListener('click', () => {
    if (window.innerWidth > 1060) {
      document.body.classList.remove('sidebar-collapsed');
      try { localStorage.setItem('phys3d_sidebar_collapsed', document.body.classList.contains('sidebar-collapsed') ? '1' : '0'); } catch (_) {}
    } else {
      const open = els.sidebar.classList.toggle('open');
      els.backdrop.classList.toggle('hidden', !open);
    }
  });
  try { if (window.innerWidth > 1060 && localStorage.getItem('phys3d_sidebar_collapsed') === '1') document.body.classList.add('sidebar-collapsed'); } catch (_) {}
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

  document.querySelectorAll('[data-branch]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.branch = btn.dataset.branch;
      document.querySelectorAll('[data-branch]').forEach((el) => el.classList.toggle('active', el.dataset.branch === state.branch));
      populateChapters(); applyFilters();
    });
  });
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
    document.querySelectorAll('[data-branch]').forEach((el) => el.classList.toggle('active', el.dataset.branch === 'ALL'));
    populateChapters(); applyFilters();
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

  // Playback Dock
  els.btnPlay.addEventListener('click', () => {
    engine.playing = !engine.playing;
    els.btnPlay.textContent = engine.playing ? 'Pause' : 'Play';
  });
  const speeds = [0.25, 0.5, 1.0, 2.0];
  els.btnSpeed.addEventListener('click', () => {
    const next = speeds[(speeds.indexOf(engine.timeScale) + 1) % speeds.length];
    engine.timeScale = next;
    els.btnSpeed.textContent = `${next}×`;
  });
  const btnBallCalc = document.getElementById('btn-ball-calc');
  if (btnBallCalc) {
    btnBallCalc.addEventListener('click', () => {
      engine.showBallCallout = !engine.showBallCallout;
      btnBallCalc.classList.toggle('active', engine.showBallCallout);
      engine.rebuild(true, true);
    });
  }
  els.btnVectors.addEventListener('click', () => {
    engine.showVectors = !engine.showVectors;
    els.btnVectors.classList.toggle('active', engine.showVectors);
    engine.rebuild(true, true);
  });
  els.btnTrails.addEventListener('click', () => {
    engine.showTrails = !engine.showTrails;
    els.btnTrails.classList.toggle('active', engine.showTrails);
    engine.rebuild(true, true);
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

})();
