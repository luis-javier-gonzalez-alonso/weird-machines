# Citation Formatting Standards

Each entry in a specimen's `bibliography` array uses this exact structure:

```json
{
  "title": "Exact Paper, Repo, or Advisory Title",
  "authors": "First Author, Second Author (or Organization)",
  "year": "2015",
  "venue": "Conference, Journal, GitHub, NVD, or Publisher",
  "url": "https://canonical-direct-url.example/...",
  "type": "paper | repo | demo | advisory | spec | article"
}
```

## Guidelines by Field

- **`title`**: Use the exact title of the paper, advisory, specification, or
  repository (`owner/repo — Short Description`).
- **`authors`**: List real author names when known (up to 5 names, or first 3 +
  `et al.` for large teams). For repos or vendor advisories, use the maintainer
  handle/name or organization (e.g., `Google Project Zero`, `Artifex Software`).
- **`year`**: 4-digit publication year (e.g., `"2021"`), or `"Ongoing"` only for
  living documentation portals.
- **`venue`**: Conference + year (e.g., `"USENIX Security 2015"`, `"IEEE S&P 2014"`,
  `"WOOT '23"`), `"arXiv"`, `"GitHub"`, `"NVD"`, or `"Technical Blog"`.
- **`url`**: Canonical HTTPS URL. Prefer `https://doi.org/...`,
  `https://arxiv.org/abs/...`, `https://www.usenix.org/...`,
  `https://github.com/...`, or `https://nvd.nist.gov/vuln/detail/CVE-...`.
- **`type`**:
  - `paper` — peer-reviewed paper, preprint, or academic workshop PDF
  - `advisory` — CVE record, vendor security bulletin, or exploit write-up
  - `spec` — formal RFC, standard, or format specification
  - `repo` — source code repository
  - `demo` — live playable browser demo or official showcase
  - `article` — primary technical blog post, documentation, or archival wiki
