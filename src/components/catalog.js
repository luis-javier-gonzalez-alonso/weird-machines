import { CATEGORIES } from '../data/categories.js';
import { addCustomSpecimen, getSpecimenById, getSpecimens } from '../state/specimensStore.js';
import { hasLabForSpecimen, mountLabForSpecimen } from '../labs/registry.js';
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

function isWeirdMachine(specimen) {
  return specimen.power !== 'Zero Weirdness' && specimen.category !== 'Anti-Weird Formats';
}

export function initCatalog() {
  let activeCategory = 'ALL';
  let activeModalSpecimen = null;
  let activeLabCleanup = null;
  let modalLabMountedId = null;

  const searchInput = document.getElementById('searchInput');
  const powerFilter = document.getElementById('powerFilter');
  const originFilter = document.getElementById('originFilter');
  const sortSelect = document.getElementById('sortSelect');
  const specimenModal = document.getElementById('specimenModal');
  const specimenModalBox = specimenModal.querySelector('.modal');
  const addModal = document.getElementById('addModal');

  const modalTabs = document.getElementById('mModalTabs');
  const overviewPane = document.getElementById('mOverviewPane');
  const labPane = document.getElementById('mLabPane');
  const labMount = document.getElementById('mLabMount');

  function teardownModalLab() {
    if (typeof activeLabCleanup === 'function') {
      activeLabCleanup();
    }
    activeLabCleanup = null;
    modalLabMountedId = null;
    if (labMount) labMount.innerHTML = '';
  }

  function closeSpecimenModal() {
    teardownModalLab();
    specimenModal.classList.remove('open');
    specimenModalBox.classList.remove('modal-wide');
    activeModalSpecimen = null;
  }

  async function setModalTab(tabName) {
    const isLab = tabName === 'lab';
    overviewPane.style.display = isLab ? 'none' : 'flex';
    labPane.style.display = isLab ? 'block' : 'none';
    specimenModalBox.classList.toggle('modal-wide', isLab);

    modalTabs.querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mtab === tabName);
    });

    if (isLab && activeModalSpecimen && modalLabMountedId !== activeModalSpecimen.id) {
      teardownModalLab();
      labMount.innerHTML = '<div style="padding:18px; color:var(--ink-muted); font-size:0.84rem;">Loading interactive lab…</div>';
      modalLabMountedId = activeModalSpecimen.id;
      activeLabCleanup = await mountLabForSpecimen(labMount, activeModalSpecimen, '.');
    }
  }

  modalTabs.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => setModalTab(btn.dataset.mtab));
  });

  function renderCategoryPills() {
    const weirdList = getSpecimens().filter(isWeirdMachine);
    const weirdCats = Object.entries(CATEGORIES).filter(([name]) => name !== 'Anti-Weird Formats');

    const counts = { ALL: weirdList.length };
    weirdCats.forEach(([cat]) => { counts[cat] = 0; });
    weirdList.forEach((s) => { counts[s.category] = (counts[s.category] || 0) + 1; });

    document.getElementById('catPills').innerHTML =
      `<button class="cat-pill ${activeCategory === 'ALL' ? 'active' : ''}" data-cat="ALL">All <span class="mono">(${counts.ALL})</span></button>` +
      weirdCats.map(([name, meta]) => `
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

    document.getElementById('statCount').textContent = weirdList.length;
    document.getElementById('navCatCount').textContent = weirdList.length;
    const ddCount = getSpecimens().filter((s) => Boolean(s.pageUrl)).length;
    const ddStat = document.getElementById('statDeepDives');
    if (ddStat) ddStat.textContent = ddCount;
  }

  function openSpecimenModal(id, initialTab = 'overview') {
    const s = getSpecimenById(id);
    if (!s) return;

    teardownModalLab();
    activeModalSpecimen = s;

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
      const badgeColor = s.pageUrl ? '#4F46E5' : (dp.recommended ? '#059669' : '#7A7368');
      const badgeText = s.pageUrl
        ? 'Dedicated Deep-Dive Live'
        : (dp.recommended ? `Planned Deep-Dive (${dp.priority} priority)` : 'Catalog Card + Modal');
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

    const hasLab = hasLabForSpecimen(s);
    modalTabs.style.display = hasLab ? 'flex' : 'none';

    const pageLinkBtn = document.getElementById('mOpenPage');
    const openLabBtn = document.getElementById('mOpenLabTab');
    if (s.pageUrl) {
      pageLinkBtn.href = s.pageUrl;
      pageLinkBtn.style.display = 'inline-flex';
    } else {
      pageLinkBtn.style.display = 'none';
    }
    openLabBtn.style.display = hasLab ? 'inline-flex' : 'none';
    document.getElementById('mActionsWrap').style.display = (s.pageUrl || hasLab) ? 'flex' : 'none';

    specimenModal.classList.add('open');
    setModalTab(hasLab && initialTab === 'lab' ? 'lab' : 'overview');
  }

  function renderCatalog() {
    const q = searchInput.value.trim().toLowerCase();
    const pf = powerFilter.value;
    const of = originFilter.value;
    const sort = sortSelect.value;

    const list = getSpecimens().filter((s) => {
      if (!isWeirdMachine(s)) return false;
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
      grid.innerHTML = '<div class="card" style="padding:28px; grid-column:1/-1; text-align:center; color:var(--ink-muted);">No weird machines match your filters.</div>';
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

      const actionBadges = [];
      if (s.pageUrl) {
        actionBadges.push(`<a class="pill dd-pill" href="${escapeHtml(s.pageUrl)}">📖 Deep Dive →</a>`);
      }
      if (hasLabForSpecimen(s)) {
        actionBadges.push(`<button type="button" class="pill lab-pill" data-open-lab="${escapeHtml(s.id)}">⚡ Lab</button>`);
      }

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
            <div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">
              <span class="pill" style="background:var(--bg-subtle); border-color:var(--border); color:var(--ink-muted);">${escapeHtml(s.power)}</span>
              ${actionBadges.join('')}
            </div>
            <span class="mono" style="font-size:0.8rem;">${bolts}</span>
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('.spec-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        const labBtn = e.target.closest('[data-open-lab]');
        if (labBtn) {
          e.stopPropagation();
          openSpecimenModal(labBtn.dataset.openLab, 'lab');
          return;
        }
        if (e.target.closest('a')) return;
        openSpecimenModal(card.dataset.id, 'overview');
      });
    });
  }

  function filterByPower(power) {
    if (power === 'Zero Weirdness') {
      document.getElementById('defenses').scrollIntoView({ behavior: 'smooth' });
      return;
    }
    powerFilter.value = power;
    renderCatalog();
    document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
  }

  [searchInput, powerFilter, originFilter, sortSelect].forEach((el) => {
    el.addEventListener('input', renderCatalog);
    el.addEventListener('change', renderCatalog);
  });

  document.getElementById('btnCloseModal').addEventListener('click', closeSpecimenModal);
  specimenModal.addEventListener('click', (e) => {
    if (e.target === specimenModal) closeSpecimenModal();
  });
  document.getElementById('mOpenLabTab').addEventListener('click', () => setModalTab('lab'));

  document.getElementById('btnOpenAddModal').addEventListener('click', () => addModal.classList.add('open'));
  document.getElementById('btnCloseAddModal').addEventListener('click', () => addModal.classList.remove('open'));
  addModal.addEventListener('click', (e) => {
    if (e.target === addModal) addModal.classList.remove('open');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeSpecimenModal();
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
      bibliography: url
        ? [{ title: 'User Reference', authors: 'Contributor', year, venue: 'Web', url, type: 'article' }]
        : [],
      links: url ? [{ label: 'Reference', url, type: 'article' }] : [],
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
