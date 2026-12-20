#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../../../..');

const specimensPath = path.join(root, 'data/specimens.json');
const deepDivesDir = path.join(root, 'data/deep-dives');
const pagesDir = path.join(root, 'pages');

const specimens = JSON.parse(fs.readFileSync(specimensPath, 'utf8'));
const byId = new Map(specimens.map((s) => [s.id, s]));

const args = process.argv.slice(2);
let targetIds = [];

if (args.includes('--all')) {
  if (fs.existsSync(deepDivesDir)) {
    targetIds = fs
      .readdirSync(deepDivesDir)
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort();
  }
} else {
  targetIds = args.filter((a) => !a.startsWith('-'));
}

if (targetIds.length === 0) {
  console.error('Usage: node scaffold_deep_dive.mjs <id> [id2 ...] | --all');
  process.exit(1);
}

fs.mkdirSync(pagesDir, { recursive: true });

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtml(specimen) {
  const title = `${specimen.name} — Deep Dive | The Weird Machines Atlas`;
  const desc = specimen.hook || specimen.summary;
  return `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(desc)}" />
  <link rel="stylesheet" href="../styles/main.css" />
  <link rel="stylesheet" href="../styles/deep-dive.css" />
</head>
<body data-specimen-id="${escapeHtml(specimen.id)}">
  <nav class="navbar">
    <div class="nav-inner">
      <a href="../index.html" class="brand">
        <span class="brand-icon">⚡</span>
        <span>Weird Machines Atlas</span>
      </a>
      <div class="nav-links">
        <a href="../index.html#catalog">← All Specimens</a>
        <a href="#origin">Origin</a>
        <a href="#architecture">Architecture</a>
        <a href="#mechanics">Mechanics</a>
        <a href="#lab">Interactive Lab</a>
        <a href="#hardening">Hardening</a>
        <a href="#bibliography">Bibliography</a>
      </div>
      <div class="nav-actions">
        <button id="btnTheme" class="btn btn-sm" title="Toggle Light/Dark Theme">🌙 Dark</button>
      </div>
    </div>
  </nav>

  <main id="deepDiveRoot" class="container deep-dive-main">
    <div class="card" style="padding:32px; text-align:center; color:var(--ink-muted); margin-top:32px;">
      Loading deep-dive chapter…
    </div>
  </main>

  <footer>
    <div class="container">
      <strong>The Weird Machines Atlas</strong> · <a href="../index.html" style="text-decoration:underline;">Back to Atlas</a> · Verified primary-source field guide.
    </div>
  </footer>

  <div class="toast" id="toast">Copied!</div>

  <script type="module" src="../src/pages/deepDivePage.js"></script>
</body>
</html>
`;
}

let updatedSpecimens = false;
for (const id of targetIds) {
  const specimen = byId.get(id);
  if (!specimen) {
    console.error(`Unknown specimen id: ${id}`);
    process.exit(1);
  }
  const ddPath = path.join(deepDivesDir, `${id}.json`);
  if (!fs.existsSync(ddPath)) {
    console.error(`Missing deep-dive JSON: ${ddPath}`);
    process.exit(1);
  }
  const outHtml = path.join(pagesDir, `${id}.html`);
  fs.writeFileSync(outHtml, buildHtml(specimen), 'utf8');

  const expectedPageUrl = `./pages/${id}.html`;
  if (specimen.pageUrl !== expectedPageUrl || specimen.hasGuide !== true) {
    specimen.hasGuide = true;
    specimen.pageUrl = expectedPageUrl;
    updatedSpecimens = true;
  }
}

if (updatedSpecimens) {
  fs.writeFileSync(specimensPath, JSON.stringify(specimens, null, 2) + '\n', 'utf8');
}

console.log(`Scaffolded ${targetIds.length} deep-dive page(s) in pages/.`);
