#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../..');
const notesOut = process.argv[2] || '/tmp/pr_security_notes.md';

const TRUSTED_DOMAINS = [
  'arxiv.org',
  'doi.org',
  'usenix.org',
  'ieee.org',
  'ieeexplore.ieee.org',
  'dl.acm.org',
  'acm.org',
  'nvd.nist.gov',
  'cve.org',
  'cisa.gov',
  'github.com',
  'rfc-editor.org',
  'ietf.org',
  'w3.org',
  'projectzero.google',
  'docs.kernel.org',
  'docs.python.org',
  'openjdk.org',
  'sqlite.org',
  'postgresql.org',
  'httpd.apache.org',
  'gnu.org',
  'learn.microsoft.com',
  'source.android.com',
  'eprint.iacr.org',
  'ioccc.org',
];

const BANNED_STYLE_RE =
  /\b(cleanly|seamlessly|delve|crucial|crucially|elevate|robust|comprehensive|cutting-edge|watershed|landmark|groundbreaking|innovative|game-changing|empower|leverage|tapestry|vibrant|rich|curated|premier|delightful|extraordinary|notoriously|iconic|moreover|furthermore|additionally|ultimately|in conclusion|it is worth noting)\b/gi;

const META_LABEL_RE =
  /(verified bibliography|verified primary|all citations verified|zero external dependencies|modular field guide|dedicated deep-dive page assessment)/gi;

function isPrivateOrUnsafeHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h === '::1' || h.startsWith('[') || h.includes(':')) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return true; // disallow raw IPv4 literals
  return false;
}

function isTrustedDomain(hostname) {
  const h = hostname.toLowerCase();
  return TRUSTED_DOMAINS.some((d) => h === d || h.endsWith('.' + d));
}

function gitOutput(args) {
  return execFileSync('git', args, { cwd: root, encoding: 'utf8' });
}

const errors = [];

// 1. Hard File-Path Allowlist (fail closed)
const statusLines = gitOutput(['status', '--porcelain', '-uall'])
  .split('\n')
  .filter((line) => line.trim().length > 0);

const changedFiles = statusLines.map((line) => {
  const raw = line.slice(3).trim();
  // Handle rename syntax "old -> new"
  const arrow = raw.indexOf(' -> ');
  return arrow >= 0 ? raw.slice(arrow + 4) : raw;
});

const allowedDeepDiveFiles = [];
for (const file of changedFiles) {
  if (file === 'data/specimens.json') continue;
  if (/^data\/deep-dives\/[a-z0-9-]+\.json$/.test(file)) {
    allowedDeepDiveFiles.push(file);
    continue;
  }
  errors.push(`Disallowed file touched by agent: "${file}" (only data/specimens.json and one new data/deep-dives/<id>.json are permitted)`);
}

if (allowedDeepDiveFiles.length > 1) {
  errors.push(`Expected at most 1 deep-dive file, found ${allowedDeepDiveFiles.length}: ${allowedDeepDiveFiles.join(', ')}`);
}

// 2. Append-Only Integrity Check on data/specimens.json
const headSpecimens = JSON.parse(gitOutput(['show', 'HEAD:data/specimens.json']));
const workSpecimens = JSON.parse(fs.readFileSync(path.join(root, 'data/specimens.json'), 'utf8'));

const headById = new Map(headSpecimens.map((s) => [s.id, s]));
const workById = new Map(workSpecimens.map((s) => [s.id, s]));

for (const [id, oldSpec] of headById.entries()) {
  if (!workById.has(id)) {
    errors.push(`Existing specimen "${id}" was deleted`);
    continue;
  }
  const newSpec = workById.get(id);
  if (JSON.stringify(oldSpec) !== JSON.stringify(newSpec)) {
    errors.push(`Existing specimen "${id}" was modified (submissions must be append-only)`);
  }
}

const addedSpecimens = workSpecimens.filter((s) => !headById.has(s.id));
if (addedSpecimens.length !== 1) {
  errors.push(`Expected exactly 1 new specimen added, found ${addedSpecimens.length}`);
}

const newSpec = addedSpecimens[0];
if (newSpec && allowedDeepDiveFiles.length === 1) {
  const expectedDeepDive = `data/deep-dives/${newSpec.id}.json`;
  if (allowedDeepDiveFiles[0] !== expectedDeepDive) {
    errors.push(`Deep-dive file "${allowedDeepDiveFiles[0]}" does not match new specimen id "${newSpec.id}"`);
  }
  if (fs.existsSync(path.join(root, expectedDeepDive))) {
    // Ensure it was not overwriting a pre-existing file in HEAD
    try {
      gitOutput(['cat-file', '-e', `HEAD:${expectedDeepDive}`]);
      errors.push(`Deep-dive file "${expectedDeepDive}" already existed in HEAD`);
    } catch {
      // Expected: file is new
    }
  }
}

// 3. URL Safety & Domain Scrutiny on New Specimen
const nonTrustedUrls = [];
const allCheckedUrls = [];

if (newSpec) {
  const urls = [
    ...(newSpec.bibliography || []).map((b) => b.url),
    ...(newSpec.links || []).map((l) => l.url),
  ];

  for (const rawUrl of new Set(urls)) {
    if (typeof rawUrl !== 'string' || /[\s<>]/.test(rawUrl)) {
      errors.push(`Malformed URL in new specimen: "${rawUrl}"`);
      continue;
    }
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      errors.push(`Unparseable URL in new specimen: "${rawUrl}"`);
      continue;
    }
    if (parsed.protocol !== 'https:') {
      errors.push(`Non-HTTPS URL rejected for new submissions: "${rawUrl}"`);
      continue;
    }
    if (isPrivateOrUnsafeHost(parsed.hostname)) {
      errors.push(`Private/local/IP host rejected: "${rawUrl}"`);
      continue;
    }
    allCheckedUrls.push(rawUrl);
    if (!isTrustedDomain(parsed.hostname)) {
      nonTrustedUrls.push({ url: rawUrl, host: parsed.hostname });
    }
  }

  // 4. AGENTS.md Style Audit on New Specimen & Optional Deep-Dive Chapter
  const publicFields = [
    newSpec.hook,
    newSpec.summary,
    newSpec.explanation,
    newSpec.useCases,
    newSpec.defenses,
    newSpec.anatomy?.memory,
    newSpec.anatomy?.logic,
    newSpec.anatomy?.clock,
  ].join(' ');

  for (const m of publicFields.matchAll(BANNED_STYLE_RE)) {
    errors.push(`AGENTS.md banned word "${m[0]}" in new specimen "${newSpec.id}"`);
  }
  for (const m of publicFields.matchAll(META_LABEL_RE)) {
    errors.push(`AGENTS.md meta-label "${m[0]}" in new specimen "${newSpec.id}"`);
  }

  if (allowedDeepDiveFiles.length === 1) {
    const ddTxt = fs.readFileSync(path.join(root, allowedDeepDiveFiles[0]), 'utf8');
    for (const m of ddTxt.matchAll(BANNED_STYLE_RE)) {
      errors.push(`AGENTS.md banned word "${m[0]}" in ${allowedDeepDiveFiles[0]}`);
    }
    for (const m of ddTxt.matchAll(META_LABEL_RE)) {
      errors.push(`AGENTS.md meta-label "${m[0]}" in ${allowedDeepDiveFiles[0]}`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Submission security gate FAILED with ${errors.length} error(s):`);
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

// Write maintainer security review summary for the PR body
const summaryLines = [
  '### Automated Security Gate Summary',
  `- **New specimen**: \`${newSpec.id}\` — ${newSpec.name} (${newSpec.category})`,
  `- **File-path allowlist**: Passed (agent only touched \`${changedFiles.join('`, `')}\`; zero code, HTML, or workflow files modified by the LLM)`,
  `- **Append-only integrity**: Passed (all ${headSpecimens.length} existing specimens unchanged; exactly 1 entry added)`,
  `- **URL safety**: Passed (${allCheckedUrls.length} HTTPS public-host URL(s))`,
  `- **Style gate (\`AGENTS.md\`)**: Passed (0 banned words or meta-labels)`,
];

if (nonTrustedUrls.length > 0) {
  summaryLines.push(
    '',
    '> [!WARNING]',
    '> **Manual Domain Review Required**: The following reference URL(s) are outside the standard academic/CVE/code-host allowlist. Inspect them directly before merging:',
    ...nonTrustedUrls.map((u) => `> - \`${u.host}\`: ${u.url}`),
  );
} else {
  summaryLines.push('- **Domain scrutiny**: All cited URLs are on standard academic, CVE, specification, or GitHub domains.');
}

fs.writeFileSync(notesOut, summaryLines.join('\n') + '\n', 'utf8');
console.log(`SECURITY GATE PASSED for "${newSpec.id}". Wrote review summary to ${notesOut}.`);
