# Contributing to The Weird Machines Atlas

Contributions of new specimens, interactive labs, references, and hardening notes are welcome!

## Adding a Specimen

Add a new entry to `data/specimens.json` following this schema:

```json
{
  "id": "unique-slug",
  "name": "Specimen Name",
  "category": "Libc / Format Strings | Images & Media | Documents & Fonts | Binaries & Hardware | Protocols & Compilers | Games & Esoterica | Anti-Weird Formats",
  "year": "2026",
  "yearSort": 2026,
  "power": "Turing-Complete | Bounded / Unrolled | Finite State | Parser Differential | Zero Weirdness",
  "origin": "Accidental | Weaponized | Intentional PoC | Defensive",
  "weirdness": 5,
  "hook": "Short 1-line summary of the core trick.",
  "summary": "Concise technical description.",
  "explanation": "Deeper explanation shown in the specimen modal.",
  "anatomy": {
    "memory": "Where mutable state lives",
    "logic": "How conditional/boolean logic is computed",
    "clock": "What drives execution or iteration"
  },
  "useCases": "Notable PoCs, papers, or real-world incidents.",
  "defenses": "How defenders mitigate or eliminate it.",
  "links": [
    {
      "label": "Reference Title",
      "url": "https://example.com",
      "type": "paper | repo | demo"
    }
  ]
}
```

You can also preview custom entries locally in the browser via **+ Add Custom Specimen**.
