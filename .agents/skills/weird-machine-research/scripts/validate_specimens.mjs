#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../../../..');

const specimensPath = path.join(root, 'data/specimens.json');
const indexPath = path.join(root, 'index.html');
const categoriesPath = path.join(root, 'src/data/categories.js');

const VALID_POWERS = new Set([
  'Turing-Complete',
  'Bounded / Unrolled',
  'Finite State',
  'Parser Differential',
  'Zero Weirdness',
]);

const VALID_ORIGINS = new Set([
  'Accidental',
  'Weaponized',
  'Intentional PoC',
  'Defensive',
]);

const VALID_BIB_TYPES = new Set([
  'paper',
  'repo',
  'demo',
  'advisory',
  'spec',
  'article',
]);

const VALID_PRIORITIES = new Set(['high', 'medium', 'low']);

const VALID_LAB_KEYS = new Set([
  'printfVm',
  'cssRule110',
  'polyglotXray',
  'gsubLab',
  'gameOfLife',
  'svgFilters',
]);

const specimens = JSON.parse(fs.readFileSync(specimensPath, 'utf8'));
const categoriesSrc = fs.readFileSync(categoriesPath, 'utf8');

const validCategories = new Set(
  [...categoriesSrc.matchAll(/'([^']+)':\s*\{/g)].map((m) => m[1]),
);

const errors = [];
const seenIds = new Set();

for (const s of specimens) {
  const prefix = `[${s.id || 'UNKNOWN'}]`;
  if (!s.id || !/^[a-z0-9-]+$/.test(s.id)) {
    errors.push(`${prefix} Invalid or missing kebab-case id`);
  } else if (seenIds.has(s.id)) {
    errors.push(`${prefix} Duplicate specimen id`);
  }
  seenIds.add(s.id);

  for (const field of ['name', 'year', 'hook', 'summary', 'explanation', 'useCases', 'defenses']) {
    if (typeof s[field] !== 'string' || !s[field].trim()) {
      errors.push(`${prefix} Missing or empty string field "${field}"`);
    }
  }

  if (typeof s.yearSort !== 'number' || !Number.isInteger(s.yearSort) || s.yearSort < 1930 || s.yearSort > 2030) {
    errors.push(`${prefix} Invalid yearSort: ${s.yearSort}`);
  }
  if (!validCategories.has(s.category)) {
    errors.push(`${prefix} Invalid category: ${s.category}`);
  }
  if (!VALID_POWERS.has(s.power)) {
    errors.push(`${prefix} Invalid power: ${s.power}`);
  }
  if (!VALID_ORIGINS.has(s.origin)) {
    errors.push(`${prefix} Invalid origin: ${s.origin}`);
  }
  if (typeof s.weirdness !== 'number' || s.weirdness < 1 || s.weirdness > 5) {
    errors.push(`${prefix} Invalid weirdness: ${s.weirdness}`);
  }

  if (!s.anatomy || !s.anatomy.memory?.trim() || !s.anatomy.logic?.trim() || !s.anatomy.clock?.trim()) {
    errors.push(`${prefix} Incomplete anatomy (memory, logic, clock required)`);
  }

  if (s.labKey && !VALID_LAB_KEYS.has(s.labKey)) {
    errors.push(`${prefix} labKey "${s.labKey}" is not registered in src/labs/registry.js`);
  }
  if (s.pageUrl) {
    const resolvedPage = path.resolve(root, s.pageUrl);
    if (!fs.existsSync(resolvedPage)) {
      errors.push(`${prefix} pageUrl "${s.pageUrl}" does not exist on disk`);
    }
  }

  if (!Array.isArray(s.bibliography) || s.bibliography.length === 0) {
    errors.push(`${prefix} Missing mandatory bibliography (must have >= 1 verified entry)`);
  } else {
    s.bibliography.forEach((b, idx) => {
      for (const bf of ['title', 'authors', 'year', 'venue', 'url', 'type']) {
        if (typeof b[bf] !== 'string' || !b[bf].trim()) {
          errors.push(`${prefix} bibliography[${idx}] missing "${bf}"`);
        }
      }
      if (!VALID_BIB_TYPES.has(b.type)) {
        errors.push(`${prefix} bibliography[${idx}] invalid type "${b.type}"`);
      }
      if (b.url && (!/^https?:\/\//.test(b.url) || b.url.includes('vertexaisearch.cloud.google.com'))) {
        errors.push(`${prefix} bibliography[${idx}] invalid or redirect URL "${b.url}"`);
      }
    });
  }

  if (!s.dedicatedPage || typeof s.dedicatedPage.recommended !== 'boolean') {
    errors.push(`${prefix} Missing dedicatedPage.recommended boolean`);
  } else {
    if (!VALID_PRIORITIES.has(s.dedicatedPage.priority)) {
      errors.push(`${prefix} Invalid dedicatedPage.priority "${s.dedicatedPage.priority}"`);
    }
    if (!s.dedicatedPage.rationale?.trim()) {
      errors.push(`${prefix} Missing dedicatedPage.rationale`);
    }
    if (!Array.isArray(s.dedicatedPage.proposedSections)) {
      errors.push(`${prefix} dedicatedPage.proposedSections must be an array`);
    }
    if (typeof s.dedicatedPage.proposedLab !== 'string') {
      errors.push(`${prefix} dedicatedPage.proposedLab must be a string`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Specimen validation failed with ${errors.length} error(s):`);
  for (const err of errors) console.error(' -', err);
  process.exit(1);
}

const dedicatedCount = specimens.filter((s) => s.dedicatedPage.recommended).length;
const totalCitations = specimens.reduce((sum, s) => sum + s.bibliography.length, 0);
console.log(
  `OK: ${specimens.length} specimens valid | ${totalCitations} verified bibliography entries | ${dedicatedCount} dedicated pages recommended.`,
);
