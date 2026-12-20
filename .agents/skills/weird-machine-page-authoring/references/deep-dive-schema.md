# Deep-Dive Chapter JSON Schema (`data/deep-dives/<id>.json`)

Every standalone deep-dive page loads its structured content from
`data/deep-dives/<id>.json` and merges it with the canonical metadata and
verified bibliography in `data/specimens.json`.

## Top-Level Fields

```json
{
  "id": "specimen-slug",
  "kicker": "Deep-Dive Chapter · Subdomain Label",
  "subtitle": "1-2 sentence verified framing of the chapter.",
  "originStory": {
    "heading": "Why This Feature / Format Exists",
    "paragraphs": ["Paragraph 1...", "Paragraph 2..."],
    "callout": {
      "title": "The Weird-Machine Threshold",
      "body": "Key insight explaining the jump from data/feature to unintended computation."
    },
    "codeExample": {
      "caption": "Minimal verified illustration",
      "code": "..."
    }
  },
  "architecture": {
    "heading": "The Weird ISA / Architecture",
    "intro": "How computational primitives map onto the host substrate.",
    "isaTable": {
      "headers": ["Primitive", "Host Mechanism", "How It Works"],
      "rows": [
        ["...", "...", "..."]
      ]
    }
  },
  "mechanics": {
    "heading": "Step-by-Step Mechanics & Constructions",
    "subsections": [
      {
        "title": "Subsection Title",
        "body": "Clear technical explanation.",
        "code": "Optional monospace snippet or diagram"
      }
    ]
  },
  "lab": {
    "type": "custom | stepper",
    "labKey": "printfVm | cssRule110 | polyglotXray | gsubLab | gameOfLife | svgFilters",
    "title": "Interactive Lab Title",
    "description": "What the user can experiment with.",
    "stepperConfig": {
      "modeLabel": "Optional hardening/mode toggle label (e.g. Defense Mode)",
      "modes": [
        { "id": "vulnerable", "label": "Unmitigated / Baseline" },
        { "id": "hardened", "label": "Hardened / Patched" }
      ],
      "presets": [
        {
          "id": "preset-1",
          "name": "Preset Name",
          "summary": "1-line description of what this trace demonstrates.",
          "steps": [
            {
              "op": "Step / Opcode / Event Label",
              "kind": "read | write | compute | control | defense",
              "detail": "What happens in this step.",
              "hardenedAbort": "Optional message if this step is blocked in hardened mode.",
              "state": [
                { "slot": "Register / Buffer", "value": "Value", "note": "Decoded meaning" }
              ]
            }
          ]
        }
      ]
    }
  },
  "securityAndHardening": {
    "heading": "Real-World Impact & Defenses",
    "intro": "Summary of real CVEs, PoCs, or LangSec implications.",
    "realWorldImpact": [
      "Verified incident, CVE (with patched version), or landmark paper."
    ],
    "mitigations": [
      {
        "layer": "COMPILER | LIBC | SANDBOX | SPEC | PARSER | HARDWARE",
        "name": "Mitigation Name",
        "detail": "Concrete explanation of how it blocks or bounds this weird machine."
      }
    ]
  },
  "relatedIds": ["sibling-id-1", "sibling-id-2"]
}
```

## Constraints

- `id` must match an entry in `data/specimens.json`.
- `originStory.paragraphs` must have ≥ 2 entries.
- `architecture.isaTable.rows` must have ≥ 3 rows matching `headers.length`.
- `mechanics.subsections` must have ≥ 2 subsections.
- `securityAndHardening.mitigations` must have ≥ 3 concrete mitigations.
- If `lab.type === "custom"`, `lab.labKey` must exist in `src/labs/registry.js`.
- If `lab.type === "stepper"`, `lab.stepperConfig.presets` must have ≥ 2 presets, each with ≥ 3 steps.
