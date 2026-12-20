import { getSpecimens } from '../state/specimensStore.js';
import { escapeHtml } from '../utils/html.js';

const LINK_TYPE_LABELS = {
  paper: 'Paper ↗',
  repo: 'Repo ↗',
  demo: 'Demo ↗',
  advisory: 'Advisory ↗',
  spec: 'Spec ↗',
  article: 'Article ↗',
};

export function initDefenses({ onSelectSpecimen }) {
  function render() {
    const grid = document.getElementById('defenseSpecimensGrid');
    if (!grid) return;

    const defensiveSpecimens = getSpecimens().filter(
      (s) => s.power === 'Zero Weirdness' || s.category === 'Anti-Weird Formats',
    );

    grid.innerHTML = defensiveSpecimens.map((s) => {
      const bib = s.bibliography || [];
      const linksHtml = bib.length
        ? `<div class="card-links">${bib.slice(0, 3).map((lk) => `
            <a class="ext-pill" href="${escapeHtml(lk.url)}" target="_blank" rel="noopener noreferrer" title="${escapeHtml(lk.title)}">
              ${LINK_TYPE_LABELS[lk.type] || 'Source ↗'}
            </a>`).join('')}</div>`
        : '';

      const deepDiveLink = s.pageUrl
        ? `<a class="pill dd-pill" href="${escapeHtml(s.pageUrl)}">📖 Deep Dive →</a>`
        : '';

      return `
        <article class="card card-interactive spec-card defense-spec-card" style="--accent:var(--cat-defenses);" data-id="${escapeHtml(s.id)}">
          <div class="spec-meta">
            <span class="pill" style="background:#0D948818; color:#0D9488; border-color:#0D948844;">Zero Weirdness</span>
            <span class="mono" style="font-size:0.75rem; color:var(--ink-faint); font-weight:700;">${escapeHtml(s.year)}</span>
          </div>
          <h3 class="spec-title">${escapeHtml(s.name)}</h3>
          <div class="spec-hook" style="color:var(--cat-defenses);">${escapeHtml(s.hook)}</div>
          <p class="spec-desc">${escapeHtml(s.explanation || s.summary)}</p>
          <div class="defense-how-box">
            <strong>How It Works:</strong>
            <span>${escapeHtml(s.anatomy?.logic || s.summary)} · <em>${escapeHtml(s.anatomy?.clock || '')}</em></span>
          </div>
          ${linksHtml}
          <div class="spec-footer">
            <span class="mono" style="font-size:0.74rem; color:var(--ink-muted);">Inspect details &amp; references</span>
            ${deepDiveLink}
          </div>
        </article>`;
    }).join('');

    grid.querySelectorAll('.defense-spec-card').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        onSelectSpecimen(card.dataset.id);
      });
    });
  }

  render();
  return { render };
}
