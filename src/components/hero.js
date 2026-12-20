import { MENTAL_STEPS, SPECTRUM_NODES } from '../data/mentalModel.js';
import { escapeHtml } from '../utils/html.js';

export function initHero({ onFilterByPower }) {
  function renderMentalStep(idx) {
    const step = MENTAL_STEPS[idx];
    document.getElementById('mentalDetail').innerHTML = `
      <h4>${escapeHtml(step.title)}</h4>
      <p style="color:var(--ink-muted);">${escapeHtml(step.body)}</p>
    `;
    document.querySelectorAll('#mentalTabs .step-btn').forEach((btn, i) => {
      btn.classList.toggle('active', i === idx);
    });
  }

  document.querySelectorAll('#mentalTabs .step-btn').forEach((btn) => {
    btn.addEventListener('click', () => renderMentalStep(Number(btn.dataset.step)));
  });
  renderMentalStep(0);

  function renderSpectrum(activeIdx) {
    const bar = document.getElementById('spectrumBar');
    bar.innerHTML = SPECTRUM_NODES.map((node, i) => `
      <button class="spec-node ${i === activeIdx ? 'active' : ''}" data-idx="${i}">
        <div class="sn-top"><span style="color:${node.color};">${escapeHtml(node.tier)}</span><span>●</span></div>
        <div class="sn-name">${escapeHtml(node.name)}</div>
      </button>
    `).join('');

    const cur = SPECTRUM_NODES[activeIdx];
    const btnLabel = cur.power === 'Zero Weirdness'
      ? 'Explore Modern Defense Stack & LangSec ↓'
      : `Filter Catalog to "${cur.power}" ↓`;

    document.getElementById('spectrumReadout').innerHTML = `
      <span><strong style="color:${cur.color};">${escapeHtml(cur.name)}:</strong> ${escapeHtml(cur.desc)}</span>
      <button class="btn btn-sm" id="btnFilterBySpectrum">${escapeHtml(btnLabel)}</button>
    `;

    document.getElementById('btnFilterBySpectrum').addEventListener('click', () => {
      onFilterByPower(cur.power);
    });

    bar.querySelectorAll('.spec-node').forEach((btn) => {
      btn.addEventListener('click', () => renderSpectrum(Number(btn.dataset.idx)));
    });
  }

  renderSpectrum(3);
}
