#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../../../..');

const specimensPath = path.join(root, 'data/specimens.json');
const deepDivesDir = path.join(root, 'data/deep-dives');
const pagesDir = path.join(root, 'pages');

const VALID_CUSTOM_LABS = new Set([
  'printfVm',
  'cssRule110',
  'polyglotXray',
  'gsubLab',
  'gameOfLife',
  'svgFilters',
]);

const VALID_STEP_KINDS = new Set(['read', 'write', 'compute', 'control', 'defense']);

const specimens = JSON.parse(fs.readFileSync(specimensPath, 'utf8'));
const byId = new Map(specimens.map((s) => [s.id, s]));
const errors = [];

const highPriorityIds = specimens
  .filter((s) => s.dedicatedPage?.recommended && s.dedicatedPage?.priority === 'high')
  .map((s) => s.id);

for (const id of highPriorityIds) {
  const s = byId.get(id);
  const jsonPath = path.join(deepDivesDir, `${id}.json`);
  const htmlPath = path.join(pagesDir, `${id}.html`);

  if (!fs.existsSync(jsonPath)) {
    errors.push(`[${id}] High-priority specimen missing data/deep-dives/${id}.json`);
  }
  if (!fs.existsSync(htmlPath)) {
    errors.push(`[${id}] High-priority specimen missing pages/${id}.html`);
  }
  if (s.pageUrl !== `./pages/${id}.html`) {
    errors.push(`[${id}] pageUrl should be "./pages/${id}.html", got "${s.pageUrl}"`);
  }
}

if (fs.existsSync(deepDivesDir)) {
  const files = fs.readdirSync(deepDivesDir).filter((f) => f.endsWith('.json'));
  for (const file of files) {
    const id = file.replace(/\.json$/, '');
    const prefix = `[deep-dive:${id}]`;
    let doc;
    try {
      doc = JSON.parse(fs.readFileSync(path.join(deepDivesDir, file), 'utf8'));
    } catch (err) {
      errors.push(`${prefix} Invalid JSON: ${err.message}`);
      continue;
    }

    if (doc.id !== id) errors.push(`${prefix} doc.id "${doc.id}" does not match filename`);
    if (!byId.has(id)) errors.push(`${prefix} No matching specimen in data/specimens.json`);
    if (!doc.kicker?.trim()) errors.push(`${prefix} Missing kicker`);
    if (!doc.subtitle?.trim()) errors.push(`${prefix} Missing subtitle`);

    if (!doc.originStory?.heading || !Array.isArray(doc.originStory.paragraphs) || doc.originStory.paragraphs.length < 2) {
      errors.push(`${prefix} originStory requires heading and >= 2 paragraphs`);
    }
    if (!doc.originStory?.callout?.title || !doc.originStory?.callout?.body) {
      errors.push(`${prefix} originStory.callout requires title and body`);
    }

    const isa = doc.architecture?.isaTable;
    if (!doc.architecture?.heading || !isa || !Array.isArray(isa.headers) || !Array.isArray(isa.rows) || isa.rows.length < 3) {
      errors.push(`${prefix} architecture.isaTable requires >= 3 rows`);
    } else {
      isa.rows.forEach((row, i) => {
        if (!Array.isArray(row) || row.length !== isa.headers.length) {
          errors.push(`${prefix} isaTable row ${i} column count mismatch`);
        }
      });
    }

    if (!doc.mechanics?.heading || !Array.isArray(doc.mechanics.subsections) || doc.mechanics.subsections.length < 2) {
      errors.push(`${prefix} mechanics requires >= 2 subsections`);
    }

    if (!doc.lab || !doc.lab.title || !doc.lab.description) {
      errors.push(`${prefix} Missing lab metadata`);
    } else if (doc.lab.type === 'custom') {
      if (!VALID_CUSTOM_LABS.has(doc.lab.labKey)) {
        errors.push(`${prefix} Invalid custom labKey "${doc.lab.labKey}"`);
      }
    } else if (doc.lab.type === 'stepper') {
      const cfg = doc.lab.stepperConfig;
      if (!cfg || !Array.isArray(cfg.presets) || cfg.presets.length < 2) {
        errors.push(`${prefix} stepperConfig requires >= 2 presets`);
      } else {
        cfg.presets.forEach((preset, pi) => {
          if (!preset.id || !preset.name || !Array.isArray(preset.steps) || preset.steps.length < 3) {
            errors.push(`${prefix} preset[${pi}] requires id, name, and >= 3 steps`);
          } else {
            preset.steps.forEach((step, si) => {
              if (!step.op || !step.detail || !VALID_STEP_KINDS.has(step.kind)) {
                errors.push(`${prefix} preset[${pi}].steps[${si}] invalid op/detail/kind`);
              }
              if (!Array.isArray(step.state) || step.state.length === 0) {
                errors.push(`${prefix} preset[${pi}].steps[${si}] requires non-empty state array`);
              }
            });
          }
        });
      }
    } else {
      errors.push(`${prefix} Invalid lab.type "${doc.lab.type}"`);
    }

    const sec = doc.securityAndHardening;
    if (!sec?.heading || !Array.isArray(sec.realWorldImpact) || sec.realWorldImpact.length < 1 || !Array.isArray(sec.mitigations) || sec.mitigations.length < 3) {
      errors.push(`${prefix} securityAndHardening requires heading, >= 1 realWorldImpact, and >= 3 mitigations`);
    }

    if (Array.isArray(doc.relatedIds)) {
      for (const rid of doc.relatedIds) {
        if (!byId.has(rid)) errors.push(`${prefix} relatedId "${rid}" not found in specimens.json`);
      }
    }
  }
}

if (errors.length > 0) {
  console.error(`Deep-dive validation failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

console.log(`OK: All ${highPriorityIds.length} high-priority deep-dive chapters & pages are valid.`);
