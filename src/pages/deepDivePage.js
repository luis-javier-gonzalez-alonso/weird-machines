import { CATEGORIES } from '../data/categories.js';
import { initTheme } from '../utils/theme.js';
import { escapeHtml } from '../utils/html.js';
import { mountLabFromDeepDive } from '../labs/registry.js';

async function initDeepDivePage() {
  initTheme();
  const root = document.getElementById('deepDiveRoot');
  const specimenId = document.body.dataset.specimenId;
  if (!root || !specimenId) return;

  try {
    const [specRes, ddRes] = await Promise.all([
      fetch('../data/specimens.json'),
      fetch(`../data/deep-dives/${specimenId}.json`),
    ]);
    if (!specRes.ok || !ddRes.ok) {
      throw new Error(`Failed to load deep-dive data (${specRes.status} / ${ddRes.status})`);
    }
    const specimens = await specRes.json();
    const doc = await ddRes.json();
    const specimen = specimens.find((s) => s.id === specimenId);
    if (!specimen) throw new Error(`Specimen "${specimenId}" not found`);

    const accent = (CATEGORIES[specimen.category] || { color: '#4F46E5' }).color;
    document.documentElement.style.setProperty('--dd-accent', accent);

    const related = (doc.relatedIds || [])
      .map((id) => specimens.find((s) => s.id === id))
      .filter(Boolean);

    const bib = specimen.bibliography || [];

    root.innerHTML = `
      <header class="card dd-hero" style="--dd-accent:${accent};">
        <div class="dd-breadcrumb">
          <a href="../index.html">Atlas Home</a>
          <span>/</span>
          <a href="../index.html#${specimen.power === 'Zero Weirdness' ? 'defenses' : 'catalog'}">${escapeHtml(specimen.category)}</a>
          <span>/</span>
          <span>${escapeHtml(specimen.id)}</span>
        </div>

        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:6px;">
          <span class="pill" style="background:${accent}18; color:${accent}; border-color:${accent}44;">${escapeHtml(specimen.category)}</span>
          <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong);">${escapeHtml(specimen.power)}</span>
          <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong);">${escapeHtml(specimen.origin)}</span>
          <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong);">${escapeHtml(specimen.year)}</span>
        </div>

        <div class="section-kicker" style="color:${accent}; margin-top:8px;">${escapeHtml(doc.kicker)}</div>
        <h1 class="dd-title">${escapeHtml(specimen.name)}</h1>
        <p class="dd-subtitle">${escapeHtml(doc.subtitle)}</p>

        <div class="anatomy-grid">
          <div class="anatomy-box"><strong>Memory / State</strong><span>${escapeHtml(specimen.anatomy.memory)}</span></div>
          <div class="anatomy-box"><strong>Logic / Ops</strong><span>${escapeHtml(specimen.anatomy.logic)}</span></div>
          <div class="anatomy-box"><strong>Clock / Execution</strong><span>${escapeHtml(specimen.anatomy.clock)}</span></div>
        </div>
      </header>

      <article id="origin" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">01 · Origin &amp; Mental Model</div>
          <h2>${escapeHtml(doc.originStory.heading)}</h2>
        </div>
        <div class="guide-grid-2">
          <div class="dd-prose">
            ${doc.originStory.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
          <div>
            <div class="callout" style="margin-top:0; border-left-color:${accent};">
              <strong>${escapeHtml(doc.originStory.callout.title)}:</strong><br />
              ${escapeHtml(doc.originStory.callout.body)}
            </div>
            ${doc.originStory.codeExample ? `
              <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted); margin:12px 0 4px;">${escapeHtml(doc.originStory.codeExample.caption)}</div>
              <pre class="code-block">${escapeHtml(doc.originStory.codeExample.code)}</pre>
            ` : ''}
          </div>
        </div>
      </article>

      <article id="architecture" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">02 · Computational Architecture</div>
          <h2>${escapeHtml(doc.architecture.heading)}</h2>
        </div>
        <p style="font-size:0.9rem; color:var(--ink-muted); margin-bottom:14px;">${escapeHtml(doc.architecture.intro)}</p>
        <div style="overflow-x:auto;">
          <table class="atlas-table">
            <thead>
              <tr>${doc.architecture.isaTable.headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr>
            </thead>
            <tbody>
              ${doc.architecture.isaTable.rows.map((row) => `
                <tr>${row.map((cell, i) => `<td>${i === 0 ? `<strong>${escapeHtml(cell)}</strong>` : escapeHtml(cell)}</td>`).join('')}</tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </article>

      <article id="mechanics" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">03 · Deep Mechanics</div>
          <h2>${escapeHtml(doc.mechanics.heading)}</h2>
        </div>
        <div class="dd-mechanics-grid">
          ${doc.mechanics.subsections.map((sub) => `
            <div class="dd-mech-card">
              <h3>${escapeHtml(sub.title)}</h3>
              <p>${escapeHtml(sub.body)}</p>
              ${sub.code ? `<pre class="code-block" style="font-size:0.75rem; margin-top:4px;">${escapeHtml(sub.code)}</pre>` : ''}
            </div>
          `).join('')}
        </div>
      </article>

      <article id="lab" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">04 · Hands-On Interactive Lab</div>
          <h2>${escapeHtml(doc.lab.title)}</h2>
          <p style="font-size:0.88rem; color:var(--ink-muted); margin-top:4px;">${escapeHtml(doc.lab.description)}</p>
        </div>
        <div id="ddLabMount"></div>
      </article>

      <article id="hardening" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">05 · Real-World Impact &amp; Defenses</div>
          <h2>${escapeHtml(doc.securityAndHardening.heading)}</h2>
        </div>
        <p style="font-size:0.9rem; color:var(--ink-muted);">${escapeHtml(doc.securityAndHardening.intro)}</p>
        <ul class="dd-impact-list">
          ${doc.securityAndHardening.realWorldImpact.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
        <div class="defense-grid">
          ${doc.securityAndHardening.mitigations.map((m) => `
            <div class="card defense-card" style="box-shadow:none; background:var(--bg-subtle);">
              <div class="defense-num">${escapeHtml(m.layer)}</div>
              <strong>${escapeHtml(m.name)}</strong>
              <p style="font-size:0.82rem; color:var(--ink-muted);">${escapeHtml(m.detail)}</p>
            </div>
          `).join('')}
        </div>
      </article>

      <article id="bibliography" class="card dd-section">
        <div class="dd-section-head">
          <div class="section-kicker">06 · Verified Primary Bibliography</div>
          <h2>Primary Papers, Advisories, Specifications &amp; Repositories</h2>
        </div>
        <div class="bib-list">
          ${bib.map((item) => `
            <a class="bib-item" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer">
              <div class="bib-top">
                <span class="bib-title">${escapeHtml(item.title)} ↗</span>
                <span class="pill" style="background:var(--surface); border-color:var(--border-strong); color:var(--ink-muted);">${escapeHtml(item.type.toUpperCase())} · ${escapeHtml(item.year)}</span>
              </div>
              <div class="bib-meta">${escapeHtml(item.authors)} — ${escapeHtml(item.venue)}</div>
            </a>
          `).join('')}
        </div>
      </article>

      ${related.length ? `
        <article class="card dd-section">
          <div class="dd-section-head">
            <div class="section-kicker">Explore Further</div>
            <h2>Related Specimens in the Atlas</h2>
          </div>
          <div class="dd-related-grid">
            ${related.map((r) => {
              const rAccent = (CATEGORIES[r.category] || { color: '#4F46E5' }).color;
              const href = r.pageUrl ? `./${r.id}.html` : `../index.html#catalog`;
              const cta = r.pageUrl ? 'Open Deep-Dive Page →' : 'View in Atlas Catalog →';
              return `
                <a class="dd-related-card" href="${escapeHtml(href)}">
                  <span class="pill" style="background:${rAccent}18; color:${rAccent}; width:fit-content;">${escapeHtml(r.category)}</span>
                  <strong style="font-size:0.94rem;">${escapeHtml(r.name)}</strong>
                  <span style="font-size:0.8rem; color:var(--ink-muted);">${escapeHtml(r.hook)}</span>
                  <span class="mono" style="font-size:0.74rem; font-weight:700; color:${rAccent}; margin-top:auto;">${cta}</span>
                </a>`;
            }).join('')}
          </div>
        </article>
      ` : ''}
    `;

    const labHost = document.getElementById('ddLabMount');
    if (labHost) {
      mountLabFromDeepDive(labHost, doc);
    }
  } catch (err) {
    console.error(err);
    root.innerHTML = `
      <div class="card" style="padding:32px; text-align:center; color:var(--ink-muted); margin-top:32px;">
        Could not load deep-dive chapter for <code>${escapeHtml(specimenId)}</code>. Serve the repository root over HTTP (e.g. <code>python3 -m http.server 8080</code>).
      </div>`;
  }
}

initDeepDivePage();
