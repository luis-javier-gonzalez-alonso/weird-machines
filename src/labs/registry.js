import { mountPrintfVmLab } from './printfVm.js';
import { mountCssRule110Lab } from './cssRule110.js';
import { mountPolyglotXrayLab } from './polyglotXray.js';
import { mountGsubLab } from './gsubLab.js';
import { mountGameOfLifeLab } from './gameOfLifeLab.js';
import { mountSvgFilterLab } from './svgFilterLab.js';
import { mountTraceStepper } from './traceStepper.js';

export const CUSTOM_LABS = {
  printfVm: {
    title: 'printf (%n) VM Simulator',
    mount: mountPrintfVmLab,
  },
  cssRule110: {
    title: 'Pure-CSS Rule 110 Gate & 5×4 Runner',
    mount: mountCssRule110Lab,
  },
  polyglotXray: {
    title: 'Polyglot X-Ray (PNG + PDF + ZIP)',
    mount: mountPolyglotXrayLab,
  },
  gsubLab: {
    title: 'OpenType GSUB Ligature Engine (AtlasMon)',
    mount: mountGsubLab,
  },
  gameOfLife: {
    title: 'Conway’s Game of Life Interactive Canvas',
    mount: mountGameOfLifeLab,
  },
  svgFilters: {
    title: 'Live Browser SVG Filter Circuit Lab',
    mount: mountSvgFilterLab,
  },
};

export const SPECIMEN_CUSTOM_LAB_MAP = {
  'printf-pop': 'printfVm',
  'html-css': 'cssRule110',
  mitra: 'polyglotXray',
  doompdf: 'polyglotXray',
  fontemon: 'gsubLab',
  fontleak: 'gsubLab',
  'game-of-life': 'gameOfLife',
  'svg-filters': 'svgFilters',
};

export function hasLabForSpecimen(specimen) {
  if (!specimen) return false;
  if (SPECIMEN_CUSTOM_LAB_MAP[specimen.id]) return true;
  if (specimen.pageUrl) return true;
  return false;
}

export async function mountLabForSpecimen(container, specimen, basePath = '.') {
  const customKey = SPECIMEN_CUSTOM_LAB_MAP[specimen.id];
  if (customKey && CUSTOM_LABS[customKey]) {
    return CUSTOM_LABS[customKey].mount(container);
  }

  // Otherwise load the specimen's deep-dive JSON and mount its configured lab
  try {
    const res = await fetch(`${basePath}/data/deep-dives/${specimen.id}.json`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const doc = await res.json();
    return mountLabFromDeepDive(container, doc);
  } catch {
    container.innerHTML = '<div style="padding:18px; color:var(--ink-muted); font-size:0.86rem;">Interactive lab data is not available for this specimen yet.</div>';
    return () => {};
  }
}

export function mountLabFromDeepDive(container, deepDiveDoc) {
  const lab = deepDiveDoc?.lab;
  if (!lab) {
    container.innerHTML = '<div style="padding:18px; color:var(--ink-muted); font-size:0.86rem;">No lab configured.</div>';
    return () => {};
  }
  if (lab.type === 'custom' && CUSTOM_LABS[lab.labKey]) {
    return CUSTOM_LABS[lab.labKey].mount(container);
  }
  if (lab.type === 'stepper' && lab.stepperConfig) {
    return mountTraceStepper(container, lab.stepperConfig);
  }
  container.innerHTML = '<div style="padding:18px; color:var(--ink-muted); font-size:0.86rem;">Unsupported lab type.</div>';
  return () => {};
}
