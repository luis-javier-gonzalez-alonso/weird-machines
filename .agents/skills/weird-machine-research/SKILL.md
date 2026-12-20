---
name: weird-machine-research
description: >-
  Standardized procedure for researching, fact-checking, structuring, and adding
  or auditing weird-machine specimens in The Weird Machines Atlas (`data/specimens.json`).
  Use whenever adding new weird machines, auditing existing entries for accuracy,
  updating specimen metadata, or evaluating whether a specimen merits a dedicated page.
---

# Weird Machine Research & Structuring

Use this skill to collect, verify, and structure weird-machine entries into
`data/specimens.json` with zero fabricated claims and mandatory verified citations.

## Core Non-Negotiable Rules

1. **Zero Fabrication / Zero Guessing**: Every year, author name, CVE ID, venue,
   byte/frame/memory figure, and technical claim MUST be verified against a
   primary source before writing it to `data/specimens.json`.
   - If a specific metric (e.g., exact byte size, frame count, or date) cannot
     be confirmed from an authoritative source, omit the unverified number
     rather than guessing.
   - Never rely on secondary summaries alone when a primary paper, RFC,
     advisory, or repository exists.
2. **Mandatory Verified Bibliography**: Every specimen MUST include a non-empty
   `bibliography` array (minimum 1 primary source, ideally 2–3). Follow the
   companion `weird-machine-bibliography` skill for citation rules and URL
   verification.
3. **Dedicated-Page Assessment**: Every specimen MUST include a `dedicatedPage`
   decision object scored against [the Dedicated Page Rubric](./references/dedicated-page-rubric.md).
   This field is internal editorial metadata—never display it in the public UI.
4. **Writing Style**: All user-facing prose must follow `AGENTS.md` at the repo
   root (plain direct language, no marketing buzzwords or filler transitions,
   and no leaked process labels like "Verified" in headings).

## Workflow

1. **Identify Primary Sources First**:
   - Search for original academic papers (USENIX, IEEE S&P, CCS, WOOT, POPL,
     ICNP, arXiv, SIGBOVIK), official CVE advisories (NVD, vendor bulletins,
     Project Zero), canonical GitHub repositories, or official format specs.
2. **Extract Verified Facts**:
   - Confirm exact `year` and `yearSort` (first public disclosure/publication).
   - Confirm exact `power` (`Turing-Complete`, `Bounded / Unrolled`,
     `Finite State`, `Parser Differential`, `Zero Weirdness`) and `origin`
     (`Accidental`, `Weaponized`, `Intentional PoC`, `Defensive`).
   - Confirm the 3-part `anatomy` (`memory`, `logic`, `clock`) using precise
     technical primitives from the primary source.
   - Confirm real-world `useCases` (patched CVE versions when applicable) and
     concrete `defenses`.
3. **Format Against Canonical Schema**:
   - Follow [references/schema.md](./references/schema.md) strictly.
   - Keep `links` synchronized (or derived from `bibliography`) so existing UI
     components stay compatible.
4. **Score Dedicated-Page Suitability**:
   - Apply [references/dedicated-page-rubric.md](./references/dedicated-page-rubric.md)
     and populate `dedicatedPage`.
5. **Run Validation Script**:
   ```bash
   node .agents/skills/weird-machine-research/scripts/validate_specimens.mjs
   ```
   Do not consider the task complete until validation exits with code `0`.
