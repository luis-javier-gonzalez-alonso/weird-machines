// Set this to your GitHub "owner/repo" slug (e.g. "javi/weird-machines").
// When left empty, it auto-detects "<owner>/<repo>" on *.github.io deployments.
export const GITHUB_REPO = 'luis-javier-gonzalez-alonso/weird-machines';

export function getGitHubRepo() {
  if (GITHUB_REPO && GITHUB_REPO.includes('/')) {
    return GITHUB_REPO.trim().replace(/^\/+|\/+$/g, '');
  }
  const { hostname, pathname } = window.location;
  if (hostname.endsWith('.github.io')) {
    const owner = hostname.replace(/\.github\.io$/, '');
    const repo = pathname.split('/').filter(Boolean)[0];
    if (owner && repo) return `${owner}/${repo}`;
  }
  return '';
}

export function buildSubmissionIssueUrl({ name, category, year, summary, references, labIdea }) {
  const repo = getGitHubRepo();
  if (!repo) return null;

  const params = new URLSearchParams({
    template: 'specimen-submission.yml',
    labels: 'specimen-submission',
    title: `[Specimen] ${name}`,
    name,
    category,
    year: year || '',
    summary,
    references,
    lab_idea: labIdea || '',
  });

  return `https://github.com/${repo}/issues/new?${params.toString()}`;
}

export function buildSubmissionMarkdown({ name, category, year, summary, references, labIdea }) {
  return [
    `### Machine Name`,
    name,
    '',
    `### Category`,
    category,
    '',
    `### Year / Era`,
    year || 'Unknown / Not specified',
    '',
    `### What makes it a weird machine?`,
    summary,
    '',
    `### Primary References / Links`,
    references,
    ...(labIdea ? ['', '### Interactive Lab or Deep-Dive Idea', labIdea] : []),
  ].join('\n');
}
