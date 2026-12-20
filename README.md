# ⚡ The Weird Machines Atlas

An interactive field guide to **54 Weird Machines** and **5 Zero-Weirdness Defensive Systems** spanning **1970–2026**, with **23 standalone deep-dive pages**, embedded labs, and **147 bibliography references**.

## Running Locally

Because the app uses native ES modules and loads JSON datasets over HTTP, serve the repository root with any static file server:

```bash
# Python 3
python3 -m http.server 8080

# or Node.js
npx serve .
```

Then open [http://localhost:8080](http://localhost:8080) in your browser.

## Project Structure

```text
weird-machines/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   └── specimen-submission.yml # Structured GitHub Issue form for new submissions
│   └── workflows/
│       ├── deploy-pages.yml        # Builds _site/ and deploys to GitHub Pages on push to main
│       ├── process-specimen-submission.yml # Maintainer-approved Gemini CLI issue-to-PR workflow
│       └── validate-atlas.yml      # Pull-request validation CI
├── AGENTS.md                       # Writing style rules (plain prose, no meta-labels)
├── index.html                      # Main Atlas landing page (Hero, Catalog, LangSec & Defenses, Timeline)
├── assets/
│   └── favicon.svg                 # Custom Weird Machines Atlas SVG icon & favicon
├── docs/
│   └── deep-dive-roadmap.md        # Internal editorial tracker for dedicated deep-dive pages
├── README.md                       # Project overview & quickstart
├── CONTRIBUTING.md                 # Schema & guidelines for adding specimens
├── data/
│   ├── specimens.json              # Canonical dataset (54 weird machines + 5 defensive systems)
│   └── deep-dives/
│       └── <id>.json               # 23 deep-dive chapters & trace-stepper configs
├── pages/
│   └── <id>.html                   # 23 standalone deep-dive pages for all high-priority weird machines
├── guides/
│   └── printf-weird-machine.md     # Markdown reference guide for Printf-Oriented Programming
├── styles/
│   ├── main.css                    # Entry stylesheet (@import bundle)
│   ├── tokens.css                  # Design tokens & base resets
│   ├── layout.css                  # Sticky navbar, container, sections, footer
│   ├── components.css              # Buttons, cards, pills, tables, modals, tabs, bibliography
│   ├── sections.css                # Hero, catalog, timeline, LangSec & Modern Defense Stack
│   ├── labs.css                    # Interactive labs & trace-stepper styles
│   └── deep-dive.css               # Standalone deep-dive chapter layout styles
├── src/
│   ├── config.js                   # GitHub repo slug & pre-filled Issue URL builder
│   ├── main.js                     # Homepage bootstrap & module wiring
│   ├── pages/
│   │   └── deepDivePage.js         # Shared renderer for pages/<id>.html
│   ├── state/
│   │   └── specimensStore.js       # Loads data/specimens.json
│   ├── data/
│   │   ├── categories.js           # Category accent palette & metadata
│   │   └── mentalModel.js          # Mental model steps & Chomsky spectrum tiers
│   ├── utils/
│   │   ├── toast.js                # Ephemeral toast notifications
│   │   ├── clipboard.js            # Clipboard copy helper
│   │   └── html.js                 # HTML escaping helper
│   ├── components/
│   │   ├── hero.js                 # Mental model & Chomsky spectrum controls
│   │   ├── catalog.js              # Filterable weird-machine catalog, modal tabs (Overview / Lab) & GitHub submission modal
│   │   ├── timeline.js             # Chronological timeline (1970–2026) & era filters
│   │   └── defenses.js             # Zero-Weirdness reference cards inside the Modern Defense Stack
│   └── labs/
│       ├── registry.js             # Lab registry mounting bespoke & stepper labs in modals and deep-dive pages
│       ├── traceStepper.js         # Reusable step-by-step execution & hardening simulator engine
│       ├── printfVm.js             # printf (%n) VM simulator
│       ├── cssRule110.js           # Pure-CSS Rule 110 gate & 5×4 runner
│       ├── polyglotXray.js         # Polyglot X-Ray (PNG + PDF + ZIP)
│       ├── gsubLab.js              # OpenType GSUB ligature engine (AtlasMon / Fontemon)
│       ├── gameOfLifeLab.js        # Interactive Conway's Game of Life canvas (Glider Gun, Eater, Clock)
│       └── svgFilterLab.js         # Live browser-native SVG <feConvolveMatrix> + <feComponentTransfer> lab
└── .agents/skills/
    ├── weird-machine-research/     # Zero-hallucination research, schema & validator
    ├── weird-machine-bibliography/ # Mandatory primary-source bibliography & live URL checker
    └── weird-machine-page-authoring/ # Deep-dive chapter schema, page scaffolder & validator
```

## Deploying to GitHub Pages

The repository includes [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) and `.nojekyll`. On every push to `main`, the workflow packages only the public files (`index.html`, `assets/`, `styles/`, `src/`, `data/`, `pages/`, `guides/`) into `_site/`—leaving internal files (`AGENTS.md`, `docs/`, `.agents/`, `.github/`) out of the published site.

1. Push the repository to GitHub.
2. In your GitHub repository, open **Settings → Pages → Build and deployment** and set **Source** to **GitHub Actions**.
3. Push to `main` (or trigger **Actions → Deploy to GitHub Pages → Run workflow**). Your site will publish at `https://<owner>.github.io/<repo>/`.

## Validation Commands

```bash
node .agents/skills/weird-machine-research/scripts/validate_specimens.mjs
node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs
node .agents/skills/weird-machine-page-authoring/scripts/validate_deep_dives.mjs
```
