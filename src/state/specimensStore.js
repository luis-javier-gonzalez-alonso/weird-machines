const STORAGE_KEY = 'wm_custom_specimens_v2';

let specimens = [];
const listeners = new Set();

function readCustomSpecimens() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = JSON.parse(raw || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistCustomSpecimens() {
  try {
    const custom = specimens.filter((s) => s.id.startsWith('custom-'));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(custom));
  } catch {
    // Ignore storage quota or private-browsing errors
  }
}

export async function initSpecimensStore() {
  const response = await fetch('./data/specimens.json');
  if (!response.ok) {
    throw new Error(`Failed to load specimens.json (${response.status})`);
  }
  const builtins = await response.json();
  specimens = [...builtins, ...readCustomSpecimens()];
  return specimens;
}

export function getSpecimens() {
  return specimens;
}

export function getSpecimenById(id) {
  return specimens.find((s) => s.id === id);
}

export function addCustomSpecimen(specimen) {
  specimens.push(specimen);
  persistCustomSpecimens();
  listeners.forEach((fn) => fn(specimens));
}

export function onSpecimensChange(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
