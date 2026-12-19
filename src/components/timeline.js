import { CATEGORIES } from '../data/categories.js';
import { getSpecimens } from '../state/specimensStore.js';
import { escapeHtml } from '../utils/html.js';

export function initTimeline({ onSelectSpecimen }) {
  let activeEra = 'all';

  function render() {
    const sorted = [...getSpecimens()]
      .sort((a, b) => (a.yearSort || 0) - (b.yearSort || 0))
      .filter((s) => {
        const y = s.yearSort || 2026;
        if (activeEra === 'early') return y <= 2005;
        if (activeEra === 'mid') return y >= 2006 && y <= 2019;
        if (activeEra === 'modern') return y >= 2020;
        return true;
      });

    document.getElementById('timelineList').innerHTML = sorted.map((s) => {
      const accent = (CATEGORIES[s.category] || { color: '#4F46E5' }).color;
      return `
        <div class="card card-interactive tl-item" style="--accent:${accent};" data-id="${escapeHtml(s.id)}">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:2px;">
              <span class="mono" style="font-weight:800; color:${accent};">${escapeHtml(s.year)}</span>
              <strong style="font-size:0.95rem;">${escapeHtml(s.name)}</strong>
            </div>
            <div style="font-size:0.82rem; color:var(--ink-muted);">${escapeHtml(s.hook)}</div>
          </div>
          <span class="pill" style="background:${accent}18; color:${accent}; border-color:${accent}44;">${escapeHtml(s.category)}</span>
        </div>`;
    }).join('');

    document.querySelectorAll('#timelineList .tl-item').forEach((el) => {
      el.addEventListener('click', () => onSelectSpecimen(el.dataset.id));
    });
  }

  document.querySelectorAll('#eraFilters button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeEra = btn.dataset.era;
      document.querySelectorAll('#eraFilters button').forEach((x) => {
        x.classList.toggle('btn-primary', x === btn);
      });
      render();
    });
  });

  render();

  return { render };
}
