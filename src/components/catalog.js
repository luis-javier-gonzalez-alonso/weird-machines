import { CATEGORIES } from '../data/categories.js';
import { addCustomSpecimen, getSpecimenById, getSpecimens } from '../state/specimensStore.js';
import { escapeHtml } from '../utils/html.js';
import { showToast } from '../utils/toast.js';

const LINK_TYPE_LABELS = {
  paper: 'Paper ↗',
  repo: 'Repo ↗',
  demo: 'Demo ↗',
  advisory: 'Advisory ↗',
  spec: 'Spec ↗',
  article: 'Article ↗',
};

export function initCatalog({ onLaunchLab, onJumpGuide }) {
  let activeCategory = 'ALL';
  let currentModalLabId = null;

  const searchInput = document.getElementById('searchInput');
  const powerFilter = document.getElementById('powerFilter');
  const originFilter = document.getElementById('originFilter');
  const sortSelect = document.getElementById('sortSelect');
  const specimenModal = document.getElementById('specimenModal');
  const addModal = document.getElementById('addModal');

  function renderCategoryPills() {
    const specimens = getSpecimens();
    const counts = { ALL: specimens.length };
    Object.keys(CATEGORIES).forEach((cat) => { counts[cat] = 0; });
    specimens.forEach((s) => { counts[s.category] = (counts[s.category] || 0) + 1; });

    document.getElementById('catPills').innerHTML =
      `<button class="cat-pill ${activeCategory === 'ALL' ? 'active' : ''}" data-cat="ALL">All <span class="mono">(${counts.ALL})</span></button>` +
      Object.entries(CATEGORIES).map(([name, meta]) => `
        <button class="cat-pill ${activeCategory === name ? 'active' : ''}" data-cat="${escapeHtml(name)}">
          <span class="cat-dot" style="background:${meta.color};"></span>${escapeHtml(name)} <span class="mono">(${counts[name] || 0})</span>
        </button>`).join('');

    document.querySelectorAll('#catPills .cat-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.cat;
        renderCategoryPills();
        renderCatalog();
      });
    });

    document.getElementById('statCount').textContent = specimens.length;
    document.getElementById('navCatCount').textContent = specimens.length;
  }

  function openSpecimenModal(id) {
    const s = getSpecimenById(id);
    if (!s) return;
    const accent = (CATEGORIES[s.category] || { color: '#4F46E5' }).color;

    document.getElementById('mBadges').innerHTML = `
      <span class="pill" style="background:${accent}18; color:${accent}; border-color:${accent}44;">${escapeHtml(s.category)}</span>
      <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong);">${escapeHtml(s.power)}</span>
      <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong);">${escapeHtml(s.year)}</span>`;
    document.getElementById('mTitle').textContent = s.name;

    const hookEl = document.getElementById('mHook');
    hookEl.textContent = s.hook;
    hookEl.style.color = accent;

    document.getElementById('mExplain').textContent = s.explanation || s.summary;
    document.getElementById('mMem').textContent = s.anatomy?.memory || '—';
    document.getElementById('mLogic').textContent = s.anatomy?.logic || '—';
    document.getElementById('mClock').textContent = s.anatomy?.clock || '—';
    document.getElementById('mUses').textContent = s.useCases || 'Documented research & PoC.';
    document.getElementById('mDefenses').textContent = s.defenses || 'Sandboxing & memory-safe parsing.';

    const linksWrap = document.getElementById('mLinksWrap');
    const bib = (s.bibliography && s.bibliography.length) ? s.bibliography : [];
    if (bib.length) {
      linksWrap.style.display = 'block';
      document.getElementById('mLinksList').innerHTML = bib.map((item) => `
        <a class="bib-item" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
          <div class="bib-top">
            <span class="bib-title">${escapeHtml(item.title)} ↗</span>
            <span class="pill" style="background:var(--surface); border-color:var(--border-strong); color:var(--ink-muted);">${escapeHtml(item.type.toUpperCase())} · ${escapeHtml(item.year)}</span>
          </div>
          <div class="bib-meta">${escapeHtml(item.authors)} — ${escapeHtml(item.venue)}</div>
        </a>`).join('');
    } else if (s.links && s.links.length) {
      linksWrap.style.display = 'block';
      document.getElementById('mLinksList').innerHTML = s.links
        .map((lk) => `<a class="btn btn-sm" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lk.label)} ↗</a>`)
        .join('');
    } else {
      linksWrap.style.display = 'none';
    }

    const planWrap = document.getElementById('mPagePlanWrap');
    if (s.dedicatedPage) {
      planWrap.style.display = 'block';
      const dp = s.dedicatedPage;
      const badgeColor = dp.recommended ? '#059669' : '#7A7368';
      const badgeText = dp.recommended ? `Recommended (${dp.priority} priority)` : 'Catalog Card + Modal';
      const labLine = dp.proposedLab && dp.proposedLab !== 'None'
        ? `<div><strong>Related Lab:</strong> ${escapeHtml(dp.proposedLab)}</div>`
        : '';
      document.getElementById('mPagePlan').innerHTML = `
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="pill" style="background:${badgeColor}18; color:${badgeColor}; border-color:${badgeColor}44;">${escapeHtml(badgeText)}</span>
        </div>
        <div>${escapeHtml(dp.rationale)}</div>
        ${labLine}`;
    } else {
      planWrap.style.display = 'none';
    }

    currentModalLabId = s.labId || null;
    const hasGuide = Boolean(s.hasGuide);
    document.getElementById('mLaunchLab').style.display = currentModalLabId ? 'inline-flex' : 'none';
    document.getElementById('mJumpGuide').style.display = hasGuide ? 'inline-flex' : 'none';
    document.getElementById('mActionsWrap').style.display = (currentModalLabId || hasGuide) ? 'flex' : 'none';
    specimenModal.classList.add('open');
  }

  function renderCatalog() {
    const q = searchInput.value.trim().toLowerCase();
    const pf = powerFilter.value;
    const of = originFilter.value;
    const sort = sortSelect.value;

    const list = getSpecimens().filter((s) => {
      if (activeCategory !== 'ALL' && s.category !== activeCategory) return false;
      if (pf !== 'ALL' && s.power !== pf) return false;
      if (of !== 'ALL' && s.origin !== of) return false;
      if (q && !`${s.name} ${s.category} ${s.hook} ${s.summary} ${s.year}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === 'newest') list.sort((a, b) => (b.yearSort || 0) - (a.yearSort || 0));
    else if (sort === 'oldest') list.sort((a, b) => (a.yearSort || 0) - (b.yearSort || 0));
    else if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));

    const grid = document.getElementById('catalogGrid');
    if (!list.length) {
      grid.innerHTML = '<div class="card" style="padding:28px; grid-column:1/-1; text-align:center; color:var(--ink-muted);">No specimens match your filters.</div>';
      return;
    }

    grid.innerHTML = list.map((s) => {
      const accent = (CATEGORIES[s.category] || { color: '#4F46E5' }).color;
      const weirdness = s.weirdness || 4;
      const bolts = '⚡'.repeat(weirdness) + '<span style="opacity:0.25;">' + '⚡'.repeat(5 - weirdness) + '</span>';
      const sourceList = (s.bibliography && s.bibliography.length) ? s.bibliography : (s.links || []);
      const linksHtml = sourceList.length
        ? `<div class="card-links">${sourceList.slice(0, 3).map((lk) => `
            <a class="ext-pill" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(lk.title || lk.label || '')}">
              ${LINK_TYPE_LABELS[lk.type] || 'Source ↗'}
            </a>`).join('')}</div>`
        : '';

      return `
        <article class="card card-interactive spec-card" style="--accent:${accent};" data-id="${escapeHtml(s.id)}">
          <div class="spec-meta">
            <span class="pill" style="background:${accent}18; color:${accent}; border-color:${accent}44;">${escapeHtml(s.category)}</span>
            <span class="mono" style="font-size:0.75rem; color:var(--ink-faint); font-weight:700;">${escapeHtml(s.year)}</span>
          </div>
          <h3 class="spec-title">${escapeHtml(s.name)}</h3>
          <div class="spec-hook">${escapeHtml(s.hook)}</div>
          <p class="spec-desc">${escapeHtml(s.summary)}</p>
          ${linksHtml}
          <div class="spec-footer">
            <span class="pill" style="background:var(--bg-subtle); border-color:var(--border); color:var(--ink-muted);">${escapeHtml(s.power)}</span>
            <span class="mono" style="font-size:0.8rem;">${bolts}</span>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('.spec-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        openSpecimenModal(card.dataset.id);
      });
    });
  }

  function filterByPower(power) {
    powerFilter.value = power;
    renderCatalog();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  }

  [searchInput, powerFilter, originFilter, sortSelect].forEach((el) => {
    el.addEventListener('input', renderCatalog);
    el.addEventListener('change', renderCatalog);
  });

  document.getElementById('btnCloseModal').addEventListener('click', () => specimenModal.classList.remove('open'));
  specimenModal.addEventListener('click', (e) => {
    if (e.target === specimenModal) specimenModal.classList.remove('open');
  });

  document.getElementById('mLaunchLab').addEventListener('click', () => {
    specimenModal.classList.remove('open');
    if (currentModalLabId) onLaunchLab(currentModalLabId);
  });

  document.getElementById('mJumpGuide').addEventListener('click', () => {
    specimenModal.classList.remove('open');
    onJumpGuide();
  });

  document.getElementById('btnOpenAddModal').addEventListener('click', () => addModal.classList.add('open'));
  document.getElementById('btnCloseAddModal').addEventListener('click', () => addModal.classList.remove('open'));
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) addModal.classList.remove('open');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      specimenModal.classList.remove('open');
      addModal.classList.remove('open');
    }
  });

  document.getElementById('addSpecimenForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const year = document.getElementById('fYear').value.trim();
    const url = document.getElementById('fUrl').value.trim();
    const newSpecimen = {
      id: 'custom-' + Date.now(),
      name: document.getElementById('fName').value.trim(),
      category: document.getElementById('fCategory').value,
      year,
      yearSort: parseInt(year, 10) || 2026,
      power: document.getElementById('fPower').value,
      origin: document.getElementById('fOrigin').value,
      weirdness: 4,
      hook: document.getElementById('fHook').value.trim(),
      summary: document.getElementById('fSummary').value.trim(),
      explanation: document.getElementById('fSummary').value.trim(),
      anatomy: {
        memory: document.getElementById('fMem').value.trim(),
        logic: document.getElementById('fLogic').value.trim(),
        clock: document.getElementById('fClock').value.trim(),
      },
      useCases: 'User-contributed specimen.',
      defenses: document.getElementById('fDefenses').value.trim(),
      links: url ? [{ label: 'Reference', url, type: 'repo' }] : [],
    };

    addCustomSpecimen(newSpecimen);
    addModal.classList.remove('open');
    e.target.reset();
    showToast(`Added "${newSpecimen.name}"!`);
  });

  function renderAll() {
    renderCategoryPills();
    renderCatalog();
  }

  renderAll();

  return {
    renderAll,
    openSpecimenModal,
    filterByPower,
  };
}
