import { initTheme } from './utils/theme.js';
import { initSpecimensStore, onSpecimensChange } from './state/specimensStore.js';
import { initHero } from './components/hero.js';
import { initPrintfGuide } from './components/printfGuide.js';
import { initCatalog } from './components/catalog.js';
import { initTimeline } from './components/timeline.js';
import { activateLab, initLabs } from './labs/index.js';

async function bootstrap() {
  initTheme();
  initLabs();

  initPrintfGuide({
    onLaunchPrintfLab: () => {
      activateLab('lab1');
      document.getElementById('labs').scrollIntoView({ behavior: 'smooth' });
    },
  });

  try {
    await initSpecimensStore();
  } catch (err) {
    console.error(err);
    const grid = document.getElementById('catalogGrid');
    if (grid) {
      grid.innerHTML = `
        <div class="card" style="padding:28px; grid-column:1/-1; text-align:center; color:var(--ink-muted);">
          Could not load <code>data/specimens.json</code>. Serve this directory over HTTP (e.g. <code>python3 -m http.server 8080</code>).
        </div>`;
    }
    return;
  }

  const catalog = initCatalog({
    onLaunchLab: (labId) => {
      activateLab(labId);
      document.getElementById('labs').scrollIntoView({ behavior: 'smooth' });
    },
    onJumpGuide: () => {
      document.getElementById('printf-guide').scrollIntoView({ behavior: 'smooth' });
    },
  });

  initHero({
    onFilterByPower: (power) => catalog.filterByPower(power),
  });

  const timeline = initTimeline({
    onSelectSpecimen: (id) => catalog.openSpecimenModal(id),
  });

  onSpecimensChange(() => {
    catalog.renderAll();
    timeline.render();
  });
}

bootstrap();
