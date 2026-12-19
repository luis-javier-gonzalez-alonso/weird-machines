import { initPrintfVmLab } from './printfVm.js';
import { initCssRule110Lab } from './cssRule110.js';
import { initPolyglotXrayLab } from './polyglotXray.js';
import { initGsubLab } from './gsubLab.js';

export function activateLab(labId) {
  document.querySelectorAll('#labTabs .lab-tab').forEach((tab) => {
    tab.classList.toggle('active', tab.dataset.lab === labId);
  });
  document.querySelectorAll('.lab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === labId);
  });
}

export function initLabs() {
  document.querySelectorAll('#labTabs .lab-tab').forEach((tab) => {
    tab.addEventListener('click', () => activateLab(tab.dataset.lab));
  });

  initPrintfVmLab();
  initCssRule110Lab();
  initPolyglotXrayLab();
  initGsubLab();
}
