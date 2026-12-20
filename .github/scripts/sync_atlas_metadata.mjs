#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');

const specimensPath = path.join(root, 'data/specimens.json');
const indexPath = path.join(root, 'index.html');
const readmePath = path.join(root, 'README.md');
const roadmapPath = path.join(root, 'docs/deep-dive-roadmap.md');
const scaffoldScript = path.join(
  root,
  '.agents/skills/weird-machine-page-authoring/scripts/scaffold_deep_dive.mjs',
);

// 1. Deterministically scaffold all pages/<id>.html from data/deep-dives/*.json
execFileSync('node', [scaffoldScript, '--all'], { cwd: root, stdio: 'inherit' });

// 2. Re-read specimens.json (scaffold may have added pageUrl/hasGuide)
const specimens = JSON.parse(fs.readFileSync(specimensPath, 'utf8'));
const weirdCount = specimens.filter(
  (s) => s.power !== 'Zero Weirdness' && s.category !== 'Anti-Weird Formats',
).length;
const defenseCount = specimens.length - weirdCount;
const deepDiveCount = specimens.filter((s) => Boolean(s.pageUrl)).length;
const bibCount = specimens.reduce((sum, s) => sum + (s.bibliography?.length || 0), 0);

// 3. Sync counts in index.html deterministically
let indexHtml = fs.readFileSync(indexPath, 'utf8');
indexHtml = indexHtml
  .replace(/(<span id="navCatCount">)\d+(<\/span>)/, `$1${weirdCount}$2`)
  .replace(/(<div class="stat-val" id="statCount">)\d+(<\/div>)/, `$1${weirdCount}$2`)
  .replace(/(<div class="stat-val" id="statDeepDives">)\d+(<\/div>)/, `$1${deepDiveCount}$2`)
  .replace(/Browse \d+ Weird Machines/, `Browse ${weirdCount} Weird Machines`)
  .replace(/Filter \d+ weird machines/, `Filter ${weirdCount} weird machines`);
fs.writeFileSync(indexPath, indexHtml, 'utf8');

// 4. Sync counts in README.md deterministically
let readme = fs.readFileSync(readmePath, 'utf8');
readme = readme
  .replace(/\*\*\d+ Weird Machines\*\*/, `**${weirdCount} Weird Machines**`)
  .replace(/\*\*\d+ Zero-Weirdness Defensive Systems\*\*/, `**${defenseCount} Zero-Weirdness Defensive Systems**`)
  .replace(/\*\*\d+ standalone deep-dive pages\*\*/, `**${deepDiveCount} standalone deep-dive pages**`)
  .replace(/\*\*\d+ bibliography references\*\*/, `**${bibCount} bibliography references**`)
  .replace(/Canonical dataset \(\d+ weird machines \+ \d+ defensive systems\)/, `Canonical dataset (${weirdCount} weird machines + ${defenseCount} defensive systems)`)
  .replace(/\d+ deep-dive chapters & trace-stepper configs/, `${deepDiveCount} deep-dive chapters & trace-stepper configs`)
  .replace(/\d+ standalone deep-dive pages for all high-priority weird machines/, `${deepDiveCount} standalone deep-dive pages for all high-priority weird machines`);
fs.writeFileSync(readmePath, readme, 'utf8');

// 5. Regenerate internal docs/deep-dive-roadmap.md
const done = specimens.filter((s) => s.pageUrl);
const planned = specimens.filter((s) => !s.pageUrl && s.dedicatedPage?.recommended);
const catalogOnly = specimens.filter((s) => !s.dedicatedPage?.recommended);

const roadmapLines = [
  '# Deep-Dive Page Editorial Roadmap (Internal)',
  '',
  'This file tracks dedicated deep-dive page decisions stored in `data/specimens.json` (`dedicatedPage`). It is an internal planning reference and is not shown in the public UI.',
  '',
  `## Built (${done.length})`,
  '',
  '| ID | Specimen | Priority | Page | Lab |',
  '| :--- | :--- | :--- | :--- | :--- |',
  ...done.map((s) => `| \`${s.id}\` | ${s.name} | ${s.dedicatedPage?.priority || 'high'} | \`${s.pageUrl}\` | ${s.labKey || 'traceStepper'} |`),
  '',
  `## Planned Next (${planned.length})`,
  '',
  '| ID | Specimen | Priority | Proposed Lab | Rationale |',
  '| :--- | :--- | :--- | :--- | :--- |',
  ...planned.map((s) => `| \`${s.id}\` | ${s.name} | ${s.dedicatedPage.priority} | ${s.dedicatedPage.proposedLab.replace(/\|/g, '/')} | ${s.dedicatedPage.rationale.replace(/\|/g, '/')} |`),
  '',
  `## Catalog Card + Modal Only (${catalogOnly.length})`,
  '',
  '| ID | Specimen | Rationale |',
  '| :--- | :--- | :--- |',
  ...catalogOnly.map((s) => `| \`${s.id}\` | ${s.name} | ${s.dedicatedPage.rationale.replace(/\|/g, '/')} |`),
  '',
];

fs.mkdirSync(path.dirname(roadmapPath), { recursive: true });
fs.writeFileSync(roadmapPath, roadmapLines.join('\n'), 'utf8');

console.log('Synced atlas metadata:', { weirdCount, defenseCount, deepDiveCount, bibCount });
