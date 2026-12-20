# Canonical Specimen Schema (`data/specimens.json`)

Every entry in `data/specimens.json` is a JSON object matching the schema below.

## Required Fields

| Field | Type | Constraints |
| :--- | :--- | :--- |
| `id` | `string` | Unique lowercase kebab-case slug (e.g. `printf-pop`, `jbig2`). |
| `name` | `string` | Concise canonical title. |
| `category` | `string` | One of the keys in `src/data/categories.js`: `Libc / Format Strings`, `Images & Media`, `Documents & Fonts`, `Binaries & Hardware`, `Protocols & Compilers`, `Games & Esoterica`, `Anti-Weird Formats`. |
| `year` | `string` | Verified disclosure/publication year or range (e.g. `"2021"`, `"1989 / 2015"`). |
| `yearSort` | `integer` | Primary sortable 4-digit year (e.g. `2021`). |
| `power` | `string` | One of: `Turing-Complete`, `Bounded / Unrolled`, `Finite State`, `Parser Differential`, `Zero Weirdness`. |
| `origin` | `string` | One of: `Accidental`, `Weaponized`, `Intentional PoC`, `Defensive`. |
| `weirdness` | `integer` | Integer `1` to `5` (`1` for defensive/anti-weird formats, `4`–`5` for full weird machines). |
| `hook` | `string` | One-sentence verified summary of the core mechanism. |
| `summary` | `string` | Concise 1–2 sentence technical overview (shown on catalog cards). |
| `explanation` | `string` | Deeper factual explanation (shown in inspection modal). |
| `anatomy` | `object` | Required keys: `memory`, `logic`, `clock` (all non-empty strings). |
| `useCases` | `string` | Verified papers, PoCs, CVEs (with patched versions where known), or deployments. |
| `defenses` | `string` | Concrete mitigations, compiler flags, sandboxes, or format fixes. |
| `bibliography` | `array` | **Mandatory**, length ≥ 1. Array of verified citation objects (see `weird-machine-bibliography`). |
| `dedicatedPage` | `object` | `{ recommended: boolean, priority: "high"\|"medium"\|"low", rationale: string, proposedSections: string[], proposedLab: string }`. |

## Optional Fields

| Field | Type | Notes |
| :--- | :--- | :--- |
| `labId` | `string` | Must match an existing `id="lab..."` panel in `index.html`. |
| `hasGuide` | `boolean` | `true` if a standalone guide section/page already exists (e.g. `printf-pop`). |
| `links` | `array` | Legacy quick-link array derived from `bibliography` (`{ label, url, type }`). |

## Bibliography Object Shape

```json
{
  "title": "Control-Flow Bending: On the Effectiveness of Control-Flow Integrity",
  "authors": "Nicholas Carlini, Antonio Barresi, Mathias Payer, David Wagner, Thomas R. Gross",
  "year": "2015",
  "venue": "USENIX Security 2015",
  "url": "https://www.usenix.org/conference/usenixsecurity15/technical-sessions/presentation/carlini",
  "type": "paper"
}
```

Valid `type` values: `"paper"`, `"repo"`, `"demo"`, `"advisory"`, `"spec"`, `"article"`.
