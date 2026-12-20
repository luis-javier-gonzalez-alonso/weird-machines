# Writing Style Rules

Apply these rules to all user-facing text in this repository: HTML pages, JS UI strings, `data/specimens.json`, `data/deep-dives/*.json`, and `guides/*.md`.

## Plain, Direct Prose
- Write in plain, direct language.
- Do not use marketing fluff, corporate buzzwords, or vague praise. Avoid words such as:
  - `cleanly`, `seamlessly`, `delve`, `crucial`, `elevate`, `robust`, `comprehensive`, `cutting-edge`, `watershed`, `landmark`, `groundbreaking`, `innovative`, `game-changing`, `empower`, `leverage`, `tapestry`, `vibrant`, `rich`, `curated`, `premier`, `delightful`, `extraordinary`, `notoriously`, `iconic`, `modern` (as empty praise).
- Replace subjective adjectives with concrete facts: dates, byte counts, opcodes, CVE IDs, patched versions, or observable behavior.
- Vary sentence lengths.
- Do not use transitional filler (`Moreover`, `Furthermore`, `Additionally`, `Ultimately`, `In conclusion`, `It is worth noting`).
- Do not include concluding summary paragraphs that restate earlier points.

## No Leaked Process or Meta-Labels
- Never expose internal workflow, verification status, or implementation choices in public copy:
  - Use **Bibliography** or **References** — never "Verified Bibliography", "Verified Primary Sources", or "All citations verified".
  - Do not advertise implementation details ("modular", "zero external dependencies", "single-file", "hands-on") in footers, headers, or descriptions.
  - Keep internal editorial metadata (such as `dedicatedPage` priority/rubric assessments in `data/specimens.json`) out of the public UI.
