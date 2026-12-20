# Dedicated Page Layout Template

Every dedicated page under `pages/<id>.html` reuses the shared design system
(`../styles/main.css`) and follows this 6-part structure:

```text
1. Breadcrumb & Hero
   - Back to Atlas (../index.html)
   - Category pill, Year, Computational Power, Origin
   - Title & Verified 1-sentence Hook

2. Origin Story & Mental Model
   - Intended specification / feature purpose
   - Exact mechanism that turns data/rules into computation

3. Technical Architecture / Weird ISA
   - Structured table mapping CPU primitives -> format/parser primitives
   - Concrete minimal example (verified syntax/bytes)

4. Interactive Lab / Walkthrough (if `proposedLab !== "None"`)
   - Modular JS controller in `src/labs/<id>.js`
   - Step-by-step execution + defensive hardening mode when applicable

5. Real-World Exploits, PoCs & Hardening
   - Verified CVEs with patched version numbers
   - Concrete LangSec / compiler / sandbox mitigations

6. Verified Bibliography
   - Rendered from `data/specimens.json` -> `bibliography[]`
   - Shows Title, Authors, Year, Venue, Type badge, and canonical URL
```
