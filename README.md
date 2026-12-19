# ⚡ The Weird Machines Atlas

An interactive field guide, `printf (%n)` deep-dive, and curated repository of **59 Weird Machines** emerging from file formats, libc functions, fonts, protocols, compilers, CSS stylesheets, video games, and CPU hardware — built with zero external dependencies.

## Running Locally

Because the app uses native ES modules and loads `data/specimens.json` over HTTP, serve the directory with any static file server:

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
├── index.html                    # Semantic HTML entry point
├── README.md                     # Project overview & quickstart
├── CONTRIBUTING.md               # Schema & guidelines for adding specimens
├── data/
│   └── specimens.json            # Canonical dataset of 59 curated specimens
├── guides/
│   └── printf-weird-machine.md   # Standalone Printf-Oriented Programming guide
├── styles/
│   ├── main.css                  # Stylesheet entry point (@import bundle)
│   ├── tokens.css                # Design tokens, light/dark themes, base resets
│   ├── layout.css                # Sticky navbar, container, sections, footer
│   ├── components.css            # Buttons, cards, pills, tables, callouts, modals, toast
│   ├── sections.css              # Hero, printf guide, catalog, timeline, defenses
│   └── labs.css                  # Styles for all 4 interactive weird-machine labs
└── src/
    ├── main.js                   # Application bootstrap & module wiring
    ├── state/
    │   └── specimensStore.js     # Loads specimens.json + localStorage custom specimens
    ├── data/
    │   ├── categories.js         # Category accent palette & metadata
    │   └── mentalModel.js        # Mental model steps & Chomsky spectrum tiers
    ├── utils/
    │   ├── theme.js              # Light/dark theme persistence & toggle
    │   ├── toast.js              # Ephemeral toast notifications
    │   ├── clipboard.js          # Clipboard copy helper
    │   └── html.js               # HTML escaping helper
    ├── components/
    │   ├── hero.js               # Mental model & Chomsky spectrum controls
    │   ├── printfGuide.js        # printf (%n) deep-dive tabs
    │   ├── catalog.js            # Filterable catalog, inspection modal & custom specimen form
    │   └── timeline.js           # Chronological timeline (1970–2026) & era filters
    └── labs/
        ├── index.js              # Lab tab switcher & controller
        ├── printfVm.js           # Lab 1: printf (%n) VM simulator
        ├── cssRule110.js         # Lab 2: Pure-CSS Rule 110 gate & 5×4 runner
        ├── polyglotXray.js       # Lab 3: Polyglot X-Ray (PNG + PDF + ZIP)
        └── gsubLab.js            # Lab 4: OpenType GSUB (AtlasMon / Fontemon)
```

## Features

- **Mental Model & Chomsky Spectrum**: Visual breakdown of mutable state, logic primitives, and feedback clocks from safe canonical streams to Turing-complete weird machines.
- **Featured Deep-Dive (`printf %n`)**: Full Printf-Oriented Programming guide covering the ANSI C origin, POSIX ISA, boolean gates, Control-Flow Bending, and hardening. See also [`guides/printf-weird-machine.md`](guides/printf-weird-machine.md).
- **4 Interactive Labs**:
  1. `printf (%n)` VM Simulator (with glibc `_FORTIFY_SOURCE=2` and MSVC hardening modes)
  2. Pure-CSS Rule 110 Gate & 5×4 Runner
  3. Polyglot X-Ray (PNG + PDF + ZIP)
  4. OpenType `GSUB` Ligature Engine (AtlasMon / Fontemon)
- **Filterable Catalog & Timeline**: Search and filter 59 specimens across 7 categories, inspect their anatomy, or add custom specimens locally.
