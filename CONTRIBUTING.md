# Contributing to The Weird Machines Atlas

Contributions of new weird machines, anti-weird defenses, labs, and corrections are welcome.

## Option 1: Submit via the Site or GitHub Issue (Recommended)

1. Click **+ Contribute a Weird Machine** on the website (or open a new issue using the **Submit a Weird Machine** template on GitHub).
2. Provide the machine name, category, core mechanism, and at least one primary reference URL (paper, CVE advisory, specification, repository, or author write-up).
3. A maintainer reviews the submission and applies the `approve-agent` label.
4. The GitHub Actions workflow (`.github/workflows/process-specimen-submission.yml`) runs Gemini CLI without shell execution or persisted GitHub credentials, enforces a deterministic file-allowlist and append-only diff gate (`.github/scripts/verify_submission_diff.mjs`), scaffolds any new deep-dive page deterministically (`.github/scripts/sync_atlas_metadata.mjs`), verifies all bibliography URLs live, and opens a **Draft Pull Request** with a domain-scrutiny summary for maintainer review.

## Option 2: Open a Pull Request Directly

Add a new entry to `data/specimens.json` following `.agents/skills/weird-machine-research/references/schema.md` and `AGENTS.md`, then run all three validators before opening a PR:

```bash
node .agents/skills/weird-machine-research/scripts/validate_specimens.mjs
node .agents/skills/weird-machine-bibliography/scripts/validate_bibliography.mjs --check-urls
node .agents/skills/weird-machine-page-authoring/scripts/validate_deep_dives.mjs
```

## Maintainer Setup (One-Time GitHub Config)

To enable the automated issue-to-PR workflow after pushing to GitHub:

1. Set `GITHUB_REPO` in `src/config.js` to `"<owner>/<repo>"` (optional if hosted on `<owner>.github.io/<repo>/`, where it auto-detects).
2. Add your Google AI Studio API key as a repository secret named `GEMINI_API_KEY` under **Settings → Secrets and variables → Actions**.
3. Enable **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests**.
4. Create the labels `specimen-submission` and `approve-agent` in the repository.
