const RULE110_ONES = new Set(['110', '101', '011', '010', '001']);

export function mountCssRule110Lab(container) {
  container.innerHTML = `
    <div class="lab-split">
      <div>
        <h3 style="font-size:1.05rem; font-weight:800; margin-bottom:6px;">Rule 110 via CSS Combinators &amp; Blind Clock</h3>
        <p style="font-size:0.84rem; color:var(--ink-muted);">
          Toggle the 3 parent checkboxes (<code>L, M, R</code>). CSS evaluates Rule 110 (<code>110, 101, 011, 010, 001 → 1</code>) and reveals a stacked <code>&lt;label&gt;</code> only when <code>#out</code> must flip to <code>1</code>.
        </p>
        <div class="css-bits">
          <div class="bit-toggle" data-css="bitL">L = 0</div>
          <div class="bit-toggle on" data-css="bitM">M = 1</div>
          <div class="bit-toggle" data-css="bitR">R = 0</div>
        </div>
        <div class="code-block" data-css="selector" style="margin:10px 0;"></div>
        <div class="clock-stage" data-css="stage"></div>
        <div style="margin-top:10px; display:flex; align-items:center; justify-content:space-between; font-size:0.82rem;">
          <span>Output <code>#out</code>: <strong class="mono" data-css="outState">0</strong></span>
          <button data-css="resetOut" class="btn btn-sm">Reset #out</button>
        </div>
      </div>
      <div>
        <h3 style="font-size:1.05rem; font-weight:800; margin-bottom:6px;">5-Cell × 4-Row Mini Rule 110 Runner</h3>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:10px;">
          Click Gen 0 cells to customize the seed, then click the single <strong>Blind Clock Pulse</strong> button to drain the stacked label queue.
        </p>
        <div data-css="board" style="display:flex; flex-direction:column; gap:6px;"></div>
        <div style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px; align-items:center;">
          <button data-css="pulse" class="btn btn-primary btn-sm">⚡ Blind Clock Pulse</button>
          <button data-css="resetBoard" class="btn btn-sm">Reset Rows 1–3</button>
          <span class="mono" style="font-size:0.75rem; color:var(--ink-muted);" data-css="queueInfo"></span>
        </div>
      </div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-css="${k}"]`);
  const cssGate = { L: 0, M: 1, R: 0, out: 0 };

  function renderCssGate() {
    ['L', 'M', 'R'].forEach((k) => {
      const el = q('bit' + k);
      el.textContent = `${k} = ${cssGate[k]}`;
      el.classList.toggle('on', cssGate[k] === 1);
    });
    const pat = `${cssGate.L}${cssGate.M}${cssGate.R}`;
    const match = RULE110_ONES.has(pat);
    q('selector').innerHTML = match
      ? `<strong style="color:var(--cat-games);">✓ MATCH (${pat} → 1):</strong> #L${cssGate.L ? ':checked' : ':not(:checked)'} + #M${cssGate.M ? ':checked' : ':not(:checked)'} + #R${cssGate.R ? ':checked' : ':not(:checked)'} ~ label[for="out"] { display: block; }`
      : `✕ NO MATCH (${pat} → 0): label[for="out"] stays display: none`;

    const stage = q('stage');
    if (match && cssGate.out === 0) {
      stage.innerHTML = '<button data-css="latch" class="btn btn-primary">⚡ Click Stacked &lt;label for="out"&gt;</button>';
      q('latch').addEventListener('click', () => {
        cssGate.out = 1;
        renderCssGate();
      });
    } else if (cssGate.out === 1) {
      stage.innerHTML = '<span class="mono" style="font-size:0.78rem; color:var(--cat-games);">Self-hidden via #out:checked ~ label { display: none }</span>';
    } else {
      stage.innerHTML = '<span class="mono" style="font-size:0.78rem; color:var(--ink-faint);">No visible label on stack</span>';
    }
    q('outState').textContent = cssGate.out ? '1 (checked ✓)' : '0 (unchecked)';
  }

  ['L', 'M', 'R'].forEach((k) => {
    q('bit' + k).addEventListener('click', () => {
      cssGate[k] ^= 1;
      cssGate.out = 0;
      renderCssGate();
    });
  });
  q('resetOut').addEventListener('click', () => {
    cssGate.out = 0;
    renderCssGate();
  });
  renderCssGate();

  const r110 = [
    [0, 0, 0, 1, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0],
  ];

  function getQueue() {
    const queue = [];
    for (let r = 1; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        if (r110[r][c] === 1) continue;
        const L = c > 0 ? r110[r - 1][c - 1] : 0;
        const M = r110[r - 1][c];
        const R = c < 4 ? r110[r - 1][c + 1] : 0;
        if (RULE110_ONES.has(`${L}${M}${R}`)) queue.push([r, c]);
      }
    }
    return queue;
  }

  function renderBoard() {
    const queue = getQueue();
    const pend = new Set(queue.map(([r, c]) => `${r},${c}`));
    const board = q('board');
    board.innerHTML = r110.map((row, r) => `
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="mono" style="font-size:0.72rem; width:44px; color:var(--ink-muted);">Gen ${r}</span>
        <div class="r110-grid">${row.map((v, c) => `
          <button class="r110-cell ${v ? 'on' : ''} ${pend.has(`${r},${c}`) ? 'pending' : ''}" data-r="${r}" data-c="${c}" ${r === 0 ? 'style="cursor:pointer;"' : 'disabled'}>${v}</button>
        `).join('')}</div>
      </div>`).join('');

    board.querySelectorAll('button[data-r="0"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        r110[0][+btn.dataset.c] ^= 1;
        for (let r = 1; r < 4; r++) r110[r].fill(0);
        renderBoard();
      });
    });
    q('queueInfo').textContent = queue.length ? `Queue: ${queue.length} label(s)` : 'HALTED';
  }

  q('pulse').addEventListener('click', () => {
    const queue = getQueue();
    if (queue.length) {
      r110[queue[0][0]][queue[0][1]] = 1;
      renderBoard();
    }
  });
  q('resetBoard').addEventListener('click', () => {
    for (let r = 1; r < 4; r++) r110[r].fill(0);
    renderBoard();
  });

  renderBoard();
  return () => {};
}
