let specimens = [];

export async function initSpecimensStore() {
  const response = await fetch('./data/specimens.json');
  if (!response.ok) {
    throw new Error(`Failed to load specimens.json (${response.status})`);
  }
  specimens = await response.json();
  return specimens;
}

export function getSpecimens() {
  return specimens;
}

export function getSpecimenById(id) {
  return specimens.find((s) => s.id === id);
}
