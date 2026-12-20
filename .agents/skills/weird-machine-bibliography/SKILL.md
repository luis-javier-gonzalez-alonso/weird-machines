---
name: weird-machine-bibliography
description: >-
  Enforces mandatory, verified, primary-source bibliography standards for all
  entries and pages in The Weird Machines Atlas. Use whenever collecting
  citations, auditing URLs, adding references to `data/specimens.json` or
  `guides/*.md`, or checking for broken, redirected, or unverified links.
---

# Weird Machine Bibliography & Verification

Bibliography is **mandatory** for every specimen and dedicated page in The Weird
Machines Atlas. Every link must point to a real, canonical, verified source.

## Source Hierarchy (Prefer Top to Bottom)

1. **Primary Academic Papers** (`type: "paper"`): USENIX, IEEE Xplore / DOI,
   ACM DL, arXiv, SIGBOVIK, author university PDFs.
2. **Official Security Advisories & CVE Records** (`type: "advisory"`): NVD
   (`nvd.nist.gov`), Google Project Zero, vendor bulletins (Apache, Artifex,
   NGINX/F5, Apple, Red Hat), Codean Labs / discoverer advisories.
3. **Canonical Specifications & RFCs** (`type: "spec"`): IETF RFCs, W3C specs,
   format specs (Farbfeld, QOI, OpenType, PNG, PDF).
4. **Primary Open-Source Repositories & Compilers** (`type: "repo"`): Official
   author GitHub/GitLab repositories.
5. **Primary Interactive Demos** (`type: "demo"`): Author-hosted live demos.
6. **Primary Author Articles / Technical Write-ups** (`type: "article"`):
   Original blog posts or technical breakdowns by the creator/discoverer (only
   use secondary encyclopedias like Wikipedia/LifeWiki when a stable archival
   overview supplements or when no original URL survives).

## Strict Verification Rules

- **Never invent or guess a URL.** Every URL must be confirmed via `search_web`
  or direct HTTP verification.
- **Never store proxy/redirect URLs** (e.g., `vertexaisearch.cloud.google.com`,
  `google.com/url`, URL shorteners like `bit.ly` or `t.co`).
- **Always include full citation metadata**: `title`, `authors`, `year`,
  `venue`, `url`, `type`.
- **Keep `links` and `bibliography` aligned**: The UI renders full citations
  from `bibliography` in the specimen modal and quick-action pills on catalog
  cards. Label the section simply "Bibliography" or "References" in public UI
  (per `AGENTS.md`, do not write "Verified Bibliography").

## Validation

Run the bibliography audit script to verify every specimen has valid, unique,
non-redirect URLs and complete metadata (pass `--check-urls` when running
outside the network-restricted sandbox to perform live HTTP HEAD/GET checks):

```bash
node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs
# Optional live HTTP reachability check (requires network):
node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs --check-urls
```

See [references/citation-standards.md](./references/citation-standards.md) for
field formatting conventions.
