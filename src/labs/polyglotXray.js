const POLY_BLOCKS = [
  {
    range: '0x0000–0x0020',
    name: 'PNG Signature + IHDR',
    hex: '89 50 4E 47 0D 0A 1A 0A ... IHDR',
    png: ['reads', 'Valid PNG start at byte 0.'],
    pdf: ['ignores', 'Scans first 1,024 bytes for %PDF-.'],
    zip: ['ignores', 'Parses backwards from EOF.'],
  },
  {
    range: '0x0021–0x004C',
    name: 'PNG Chunk (cAvE) → PDF Header',
    hex: '63 41 76 45 25 50 44 46 2D 31 2E 37',
    png: ['hides', 'Lowercase ancillary chunk — skipped.'],
    pdf: ['reads', 'Finds %PDF-1.7; opens object 1 stream.'],
    zip: ['ignores', 'Ignored leading bytes.'],
  },
  {
    range: '0x004D–0x0190',
    name: 'PNG IDAT Pixels + IEND',
    hex: '49 44 41 54 [zlib] 49 45 4E 44',
    png: ['reads', 'Renders image and EXITS at IEND.'],
    pdf: ['hides', 'Swallowed inside object 1 stream.'],
    zip: ['ignores', 'Ignored leading bytes.'],
  },
  {
    range: '0x0191–0x0260',
    name: 'PDF Pages & Document Objects',
    hex: 'endstream endobj /Type /Catalog',
    png: ['stopped', 'Already exited at IEND.'],
    pdf: ['reads', 'Builds visible PDF pages.'],
    zip: ['ignores', 'Ignored gap.'],
  },
  {
    range: '0x0261–0x0390',
    name: 'PDF Stream 2 → ZIP Files + CD',
    hex: '2 0 obj stream 50 4B 03 04 ...',
    png: ['stopped', 'Already exited.'],
    pdf: ['hides', 'Unreferenced binary stream.'],
    zip: ['reads', 'Jumped to from EOCD; extracts files!'],
  },
  {
    range: '0x0391–0x03E9',
    name: 'PDF xref, startxref & %%EOF',
    hex: 'xref trailer startxref %%EOF',
    png: ['stopped', 'Already exited.'],
    pdf: ['reads', 'Resolves object table.'],
    zip: ['ignores', 'Ignored gap.'],
  },
  {
    range: '0x03EA–0x03FF',
    name: 'ZIP EOCD Footer (22 bytes)',
    hex: '50 4B 05 06 [CD -> 0x0340]',
    png: ['stopped', 'Already exited.'],
    pdf: ['ignores', 'Within 1,024-byte tail window.'],
    zip: ['reads', 'ZIP entry point at EOF.'],
  },
];

const POLY_PATHS = {
  all: [0, 1, 2, 3, 4, 5, 6],
  png: [0, 1, 2],
  pdf: [1, 2, 3, 4, 5],
  zip: [6, 4],
};

export function mountPolyglotXrayLab(container) {
  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px; margin-bottom:14px;">
      <div style="display:flex; flex-wrap:wrap; gap:6px;" data-poly="modes">
        <button class="btn btn-sm btn-primary" data-mode="all">Overview (All 3)</button>
        <button class="btn btn-sm" data-mode="png">PNG Parser</button>
        <button class="btn btn-sm" data-mode="pdf">PDF Parser</button>
        <button class="btn btn-sm" data-mode="zip">ZIP Parser</button>
      </div>
      <div style="display:flex; gap:8px;">
        <button data-poly="step" class="btn btn-sm">Step Read-Head →</button>
        <button data-poly="reset" class="btn btn-sm">Reset</button>
      </div>
    </div>
    <div class="lab-split">
      <div class="poly-stack" data-poly="stack"></div>
      <div class="card" style="padding:16px; background:var(--bg-subtle); box-shadow:none;" data-poly="inspector"></div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-poly="${k}"]`);
  let polyMode = 'all';
  let polySelected = 0;
  let polyStepIdx = -1;

  function render() {
    const path = POLY_PATHS[polyMode];
    const head = polyStepIdx >= 0 ? path[polyStepIdx] : -1;
    const stack = q('stack');

    stack.innerHTML = POLY_BLOCKS.map((b, i) => `
      <div class="poly-block ${polyMode !== 'all' ? 'st-' + b[polyMode][0] : ''} ${i === polySelected ? 'selected' : ''} ${i === head ? 'head' : ''}" data-i="${i}">
        <div>
          <div style="font-weight:700;">${i === head ? '▶ ' : ''}${b.name}</div>
          <div class="mono" style="font-size:0.72rem; color:var(--ink-muted);">${b.range}</div>
        </div>
        <span class="pill" style="background:var(--bg-subtle); border-color:var(--border);">${polyMode === 'all' ? b.range : b[polyMode][0].toUpperCase()}</span>
      </div>`).join('');

    stack.querySelectorAll('.poly-block').forEach((el) => {
      el.addEventListener('click', () => {
        polySelected = +el.dataset.i;
        render();
      });
    });

    const cur = POLY_BLOCKS[polySelected];
    q('inspector').innerHTML = `
      <div class="section-kicker" style="margin-bottom:2px;">Byte Segment Inspector</div>
      <h4 style="font-size:1rem; font-weight:800; margin-bottom:6px;">${cur.name}</h4>
      <div class="code-block" style="margin:6px 0 12px;">${cur.hex}</div>
      <div style="display:flex; flex-direction:column; gap:8px; font-size:0.83rem;">
        <div><strong style="color:var(--cat-images);">PNG (${cur.png[0]}):</strong> ${cur.png[1]}</div>
        <div><strong style="color:var(--cat-docs);">PDF (${cur.pdf[0]}):</strong> ${cur.pdf[1]}</div>
        <div><strong style="color:var(--cat-games);">ZIP (${cur.zip[0]}):</strong> ${cur.zip[1]}</div>
      </div>`;
  }

  q('modes').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      polyMode = btn.dataset.mode;
      polyStepIdx = -1;
      q('modes').querySelectorAll('button').forEach((x) => {
        x.classList.toggle('btn-primary', x === btn);
      });
      render();
    });
  });

  q('step').addEventListener('click', () => {
    const path = POLY_PATHS[polyMode];
    polyStepIdx = (polyStepIdx + 1) % path.length;
    polySelected = path[polyStepIdx];
    render();
  });

  q('reset').addEventListener('click', () => {
    polyStepIdx = -1;
    render();
  });

  render();
  return () => {};
}
