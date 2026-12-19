const RULE110_ONES = new Set(['110', '101', '011', '010', '001']);

export function initCssRule110Lab() {
  const cssGate = { L: 0, M: 1, R: 0, out: 0 };

  function renderCssGate() {
    ['L', 'M', 'R'].forEach((k) => {
      const el = document.getElementById('cssBit' + k);
      el.textContent = `${k} = ${cssGate[k]}`;
      el.classList.toggle('on', cssGate[k] === 1);
    });
    const pat = `${cssGate.L}${cssGate.M}${cssGate.R}`;
    const match = RULE110_ONES.has(pat);
    document.getElementById('cssSelectorOut').innerHTML = match
      ? `<strong style="color:var(--cat-games);">✓ MATCH (${pat} → 1):</strong> #L${cssGate.L ? ':checked' : ':not(:checked)'} + #M${cssGate.M ? ':checked' : ':not(:checked)'} + #R${cssGate.R ? ':checked' : ':not(:checked)'} ~ label[for="out"] { display: block; }`
      : `✕ NO MATCH (${pat} → 0): label[for="out"] stays display: none`;

    const stage = document.getElementById('cssClockStage');
    if (match && cssGate.out === 0) {
      stage.innerHTML = '<button id="btnCssLatch" class="btn btn-primary">⚡ Click Stacked &lt;label for="out"&gt;</button>';
      document.getElementById('btnCssLatch').addEventListener('click', () => {
        cssGate.out = 1;
        renderCssGate();
      });
    } else if (cssGate.out === 1) {
      stage.innerHTML = '<span class="mono" style="font-size:0.78rem; color:var(--cat-games);">Self-hidden via #out:checked ~ label { display: none }</span>';
    } else {
      stage.innerHTML = '<span class="mono" style="font-size:0.78rem; color:var(--ink-faint);">No visible label on stack</span>';
    }
    document.getElementById('cssOutState').textContent = cssGate.out ? '1 (checked ✓)' : '0 (unchecked)';
  }

  ['L', 'M', 'R'].forEach((k) => {
    document.getElementById('cssBit' + k).addEventListener('click', () => {
      cssGate[k] ^= 1;
      cssGate.out = 0;
      renderCssGate();
    });
  });
  document.getElementById('cssResetOut').addEventListener('click', () => {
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
    const q = [];
    for (let r = 1; r < 4; r++) {
      for (let c = 0; c < 5; c++) {
        if (r110[r][c] === 1) continue;
        const L = c > 0 ? r110[r - 1][c - 1] : 0;
        const M = r110[r - 1][c];
        const R = c < 4 ? r110[r - 1][c + 1] : 0;
        if (RULE110_ONES.has(`${L}${M}${R}`)) q.push([r, c]);
      }
    }
    return q;
  }

  function renderBoard() {
    const q = getQueue();
    const pend = new Set(q.map(([r, c]) => `${r},${c}`));
    document.getElementById('r110Board').innerHTML = r110.map((row, r) => `
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="mono" style="font-size:0.72rem; width:44px; color:var(--ink-muted);">Gen ${r}</span>
        <div class="r110-grid">${row.map((v, c) => `
          <button class="r110-cell ${v ? 'on' : ''} ${pend.has(`${r},${c}`) ? 'pending' : ''}" data-r="${r}" data-c="${c}" ${r === 0 ? 'style="cursor:pointer;"' : 'disabled'}>${v}</button>
        `).join('')}</div>
      </div>`).join('');

    document.querySelectorAll('#r110Board button[data-r="0"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        r110[0][+btn.dataset.c] ^= 1;
        for (let r = 1; r < 4; r++) r110[r].fill(0);
        renderBoard();
      });
    });
    document.getElementById('r110QueueInfo').textContent = q.length ? `Queue: ${q.length} label(s)` : 'HALTED';
  }

  document.getElementById('r110Pulse').addEventListener('click', () => {
    const q = getQueue();
    if (q.length) {
      r110[q[0][0]][q[0][1]] = 1;
      renderBoard();
    }
  });
  document.getElementById('r110Reset').addEventListener('click', () => {
    for (let r = 1; r < 4; r++) r110[r].fill(0);
    renderBoard();
  });

  renderBoard();
}
