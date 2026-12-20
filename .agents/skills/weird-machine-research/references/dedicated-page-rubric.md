# Dedicated Page Decision Rubric

Not every weird machine should have its own standalone page. Use this rubric to
decide whether a specimen belongs on a **dedicated deep-dive page** (`recommended: true`)
or remains a **catalog card + modal entry** (`recommended: false`).

## Scoring Criteria (0–2 points each, max 10)

1. **Architectural & ISA Depth (0–2)**
   - `2`: Distinct unintended ISA, virtual machine, bytecode, or multi-stage exploit architecture requiring diagrams/tables to understand (e.g., `printf %n`, `JBIG2`, `ROP`, `DWARF`, `x86 MMU`, `TrueType`).
   - `1`: Moderate technical mechanics that fit comfortably in 2–3 paragraphs.
   - `0`: Simple single-concept curiosity or canonical minimal format.
2. **Interactive Lab / Visualizer Potential (0–2)**
   - `2`: Already has a playable browser lab OR naturally supports a rich interactive simulator/step-through visualizer.
   - `1`: Could have a minor widget or diagram.
   - `0`: Not suited to a browser-native interactive lab.
3. **Primary Literature & Artifact Richness (0–2)**
   - `2`: Multiple landmark papers, CVEs, compilers, or live PoC repos worth organizing into an annotated bibliography.
   - `1`: One solid primary paper/repo.
   - `0`: Minimal primary documentation.
4. **Pedagogical & Security Impact (0–2)**
   - `2`: Foundational LangSec/security concept or watershed real-world exploit class that teaches generalizable lessons.
   - `1`: Useful illustration of a known class.
   - `0`: Primarily trivia or niche variant of another specimen.
5. **Uniqueness vs. Sibling Consolidation (0–2)**
   - `2`: Standalone archetype with no close duplicate in the atlas.
   - `1`: Distinct angle on a shared host format.
   - `0`: Closely overlaps a sibling entry and is better cross-linked from the sibling's dedicated page (e.g., `pdftris` / `linuxpdf` can be cross-referenced from a broader PDF Weird Machines page or kept concise).

## Decision Thresholds

- **Score ≥ 7 → `recommended: true` (`priority: "high"` if 9–10, `"medium"` if 7–8)**:
  Warrants a dedicated page with extended walkthrough, anatomy diagram,
  related lab, security/hardening guide, and verified bibliography.
- **Score ≤ 6 → `recommended: false` (`priority: "low"` or `"medium"` if borderline at 6)**:
  Keep as a rich catalog card + inspection modal with mandatory verified
  bibliography; cross-link to related dedicated pages where appropriate.
