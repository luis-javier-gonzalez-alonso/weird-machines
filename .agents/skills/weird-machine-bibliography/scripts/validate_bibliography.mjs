#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '../../../..');
const specimensPath = path.join(root, 'data/specimens.json');
const checkUrls = process.argv.includes('--check-urls');

const BANNED_HOSTS = [
  'vertexaisearch.cloud.google.com',
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
];

function isPrivateOrUnsafeHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h === '::1' || h.startsWith('[') || h.includes(':')) return true;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(h)) return true;
  return false;
}

const specimens = JSON.parse(fs.readFileSync(specimensPath, 'utf8'));
const errors = [];
const allUrls = new Map();

for (const s of specimens) {
  if (!Array.isArray(s.bibliography) || s.bibliography.length === 0) {
    errors.push(`[${s.id}] No bibliography entries`);
    continue;
  }
  const perSpecimenUrls = new Set();
  for (const [i, entry] of s.bibliography.entries()) {
    let parsed;
    try {
      parsed = new URL(entry.url);
    } catch {
      errors.push(`[${s.id}] bibliography[${i}] invalid URL: ${entry.url}`);
      continue;
    }
    if (!['https:', 'http:'].includes(parsed.protocol)) {
      errors.push(`[${s.id}] bibliography[${i}] non-HTTP URL: ${entry.url}`);
    }
    if (BANNED_HOSTS.some((h) => parsed.hostname === h || parsed.hostname.endsWith('.' + h))) {
      errors.push(`[${s.id}] bibliography[${i}] banned redirect/shortener URL: ${entry.url}`);
    }
    if (isPrivateOrUnsafeHost(parsed.hostname)) {
      errors.push(`[${s.id}] bibliography[${i}] private/local/IP host rejected: ${entry.url}`);
    }
    if (perSpecimenUrls.has(entry.url)) {
      errors.push(`[${s.id}] duplicate URL in bibliography: ${entry.url}`);
    }
    perSpecimenUrls.add(entry.url);
    if (!allUrls.has(entry.url)) allUrls.set(entry.url, []);
    allUrls.get(entry.url).push(s.id);
  }
}

if (checkUrls && errors.length === 0) {
  console.log(`Checking reachability of ${allUrls.size} unique URLs...`);
  const entries = [...allUrls.entries()];
  const concurrency = 8;
  let idx = 0;

  async function worker() {
    while (idx < entries.length) {
      const [url, ids] = entries[idx++];
      try {
        let res = await fetch(url, {
          method: 'HEAD',
          redirect: 'follow',
          signal: AbortSignal.timeout(10000),
          headers: { 'User-Agent': 'WeirdMachinesAtlas-BibCheck/1.0' },
        });
        if (res.status === 405 || res.status === 403) {
          res = await fetch(url, {
            method: 'GET',
            redirect: 'follow',
            signal: AbortSignal.timeout(10000),
            headers: { 'User-Agent': 'WeirdMachinesAtlas-BibCheck/1.0' },
          });
        }
        if (res.status >= 400 && res.status !== 403 && res.status !== 429) {
          errors.push(`HTTP ${res.status} for ${url} (used by: ${ids.join(', ')})`);
        }
      } catch (err) {
        errors.push(`Fetch error for ${url} (${err.message}) (used by: ${ids.join(', ')})`);
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
}

if (errors.length > 0) {
  console.error(`Bibliography validation failed with ${errors.length} issue(s):`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}

console.log(`OK: ${specimens.length} specimens covered with ${allUrls.size} unique canonical URLs.`);
