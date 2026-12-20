---
name: weird-machine-page-authoring
description: >-
  Guides authoring dedicated standalone deep-dive pages (`pages/<id>.html` and
  `guides/<id>.md`) for specimens marked `dedicatedPage.recommended: true` in
  `data/specimens.json`. Use when creating a new specimen deep-dive page,
  attaching an interactive lab, or expanding documentation and bibliography.
---

# Dedicated Weird-Machine Page Authoring

Use this skill when promoting a specimen from a catalog card to a dedicated
standalone deep-dive page (such as the `printf (%n)` chapter).

## Prerequisites

1. Confirm `dedicatedPage.recommended === true` in `data/specimens.json` (see
   `weird-machine-research` rubric).
2. Confirm every technical claim and bibliography citation is verified via
   `weird-machine-bibliography`.

## Page Structure

Follow [references/page-template.md](./references/page-template.md) so every
dedicated page maintains consistent editorial styling, navigation, and citation
rigor:

1. **Header & TL;DR Anatomy**: Title, category accent, year, computational power,
   and 3-box anatomy (`Memory / State`, `Logic / Ops`, `Clock / Execution`).
2. **Origin & Mechanism**: Why the feature/format exists and how it accidentally
   (or intentionally) crosses into a weird machine.
3. **ISA / Architecture / Mechanics**: Structured table or diagram showing exact
   primitives (opcodes, gates, headers, or parser rules).
4. **Interactive Lab (when applicable)**: Embed or link the specimen's modular
   lab from `src/labs/<lab>.js` with step-by-step presets and hardening toggles.
5. **Real-World Impact & Mitigations**: Verified CVEs (including fixed versions),
   PoCs, and modern defenses.
6. **Verified Bibliography**: Render directly from the specimen's `bibliography`
   array in `data/specimens.json` so citations never drift out of sync.

## Registration Checklist

- Add `"hasGuide": true` (and `"pageUrl": "./pages/<id>.html"` when created) to
  the specimen in `data/specimens.json`.
- Link the page cleanly from the specimen modal in `src/components/catalog.js`.
- Run both validation scripts before committing:
  ```bash
  node .agents/skills/weird-machine-research/scripts/validate_specimens.mjs
  node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs
  ```
