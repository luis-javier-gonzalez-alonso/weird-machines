---
name: weird-machine-page-authoring
description: >-
  Complete workflow and tooling for building standalone deep-dive pages
  (`pages/<id>.html` + `data/deep-dives/<id>.json`) for weird machines marked
  `dedicatedPage.recommended: true` in `data/specimens.json`. Use whenever
  creating or updating a specimen deep-dive page, attaching a bespoke or
  trace-stepper interactive lab, or validating deep-dive chapters.
---

# Dedicated Weird-Machine Deep-Dive Page Authoring

Use this skill to build rich, consistent, factually verified standalone pages
for weird machines (`pages/<id>.html`) backed by structured chapter data
(`data/deep-dives/<id>.json`) and mountable interactive labs (`src/labs/`).

## Architecture

Each deep-dive page separates **verified content** from **shared presentation**:

1. **`data/deep-dives/<id>.json`** — Canonical chapter data (origin story, ISA /
   architecture table, deep mechanics, real-world impact & hardening, and
   interactive lab configuration). See [references/deep-dive-schema.md](./references/deep-dive-schema.md).
2. **`pages/<id>.html`** — Thin, self-contained HTML entry point importing
   `../styles/main.css`, `../styles/deep-dive.css`, and `../src/pages/deepDivePage.js`.
   Generated deterministically via [scripts/scaffold_deep_dive.mjs](./scripts/scaffold_deep_dive.mjs).
3. **Mountable Labs (`src/labs/`)** — Registered in `src/labs/registry.js` so
   the exact same interactive lab renders both inside `pages/<id>.html` and
   inside the specimen modal's **Interactive Lab** tab on `index.html`.
   - Use a bespoke lab (`printfVm`, `cssRule110`, `polyglotXray`, `gsubLab`,
     `gameOfLife`, `svgFilters`) when the machine benefits from a custom canvas
     or live DOM/SVG widget.
   - Use the reusable `traceStepper` engine (`lab.type: "stepper"` with
     `lab.stepperConfig`) for ISA/VM/protocol/exploit execution walkthroughs
     (presets, Step/Run/Reset, live register/memory state, trace log, and
     hardening toggle).
4. **Bibliography Synchronization** — `deepDivePage.js` renders verified
   citations directly from `data/specimens.json` (`bibliography[]`) so primary
   sources never drift between the catalog and deep-dive pages.

## Strict Accuracy & Verification Rules

- **Zero Fabrication**: Every opcode, register name, CVE number, patched version,
  date, author, and performance metric in `data/deep-dives/<id>.json` MUST be
  verified against primary sources (following `weird-machine-research` and
  `weird-machine-bibliography`).
- **Real Mechanics in Steppers**: Interactive stepper presets must faithfully
  model the real primitives (real opcodes, real headers, real memory transitions,
  and real hardening behaviors like `_FORTIFY_SOURCE`, `JEP 290`, `Full RELRO`,
  or `BlastDoor` bypasses). Never invent fake instructions or fake CVEs.
- **No Duplicated Unverified Links**: Do not add raw external URLs inside prose
  fields; all external references belong in the specimen's verified
  `bibliography[]` in `data/specimens.json`.
- **Writing Style (`AGENTS.md`)**: Write plain, concrete technical prose. No
  buzzwords ("landmark", "watershed", "cutting-edge", "robust", "cleanly",
  "seamlessly"), no transitional filler ("Moreover", "Furthermore"), no
  concluding summary paragraphs, and no meta-labels ("Verified Bibliography",
  "Hands-On", "Zero external dependencies") in public UI headings or footers.

## Step-by-Step Procedure

1. **Verify Eligibility & Bibliography**:
   - Confirm `dedicatedPage.recommended === true` in `data/specimens.json`.
   - Confirm the specimen has ≥ 1 verified primary entry in `bibliography[]`.
2. **Author `data/deep-dives/<id>.json`**:
   - Follow [references/deep-dive-schema.md](./references/deep-dive-schema.md)
     and [references/page-template.md](./references/page-template.md).
   - Include concrete `originStory`, `architecture.isaTable`, `mechanics`,
     `securityAndHardening`, and `lab` (either `labKey` for a bespoke lab or a
     rich 2–3 preset `stepperConfig`).
3. **Scaffold `pages/<id>.html` and Register `pageUrl`**:
   ```bash
   node .agents/skills/weird-machine-page-authoring/scripts/scaffold_deep_dive.mjs <id>
   # Or scaffold all JSON files under data/deep-dives/:
   node .agents/skills/weird-machine-page-authoring/scripts/scaffold_deep_dive.mjs --all
   ```
   This generates `pages/<id>.html` and ensures `pageUrl: "./pages/<id>.html"`
   and `hasGuide: true` are set on the specimen in `data/specimens.json`.
4. **Validate Everything**:
   ```bash
   node .agents/skills/weird-machine-page-authoring/scripts/validate_deep_dives.mjs
   node .agents/skills/weird-machine-research/scripts/validate_specimens.mjs
   node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs
   ```
   All three scripts must exit with code `0`.
