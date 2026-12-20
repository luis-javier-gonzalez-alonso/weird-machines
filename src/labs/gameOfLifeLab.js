const COLS = 44;
const ROWS = 28;
const CELL = 11;

const PRESETS = {
  gliderGun: {
    name: 'Gosper Glider Gun',
    desc: 'Bill Gosper’s 1970 infinite-growth oscillator: emits a new glider every 30 generations—the clock source for Game of Life CPUs.',
    cells: [
      [1, 5], [1, 6], [2, 5], [2, 6],
      [11, 5], [11, 6], [11, 7], [12, 4], [12, 8], [13, 3], [13, 9], [14, 3], [14, 9],
      [15, 6], [16, 4], [16, 8], [17, 5], [17, 6], [17, 7], [18, 6],
      [21, 3], [21, 4], [21, 5], [22, 3], [22, 4], [22, 5], [23, 2], [23, 6],
      [25, 1], [25, 2], [25, 6], [25, 7],
      [35, 3], [35, 4], [36, 3], [36, 4],
    ],
  },
  collision: {
    name: 'Glider + Eater Logic Sink',
    desc: 'A glider stream colliding into a fishhook eater—the fundamental signal-absorption primitive behind glider logic gates.',
    cells: [
      // Glider heading SE
      [3, 2], [4, 3], [2, 4], [3, 4], [4, 4],
      // Second glider
      [12, 2], [13, 3], [11, 4], [12, 4], [13, 4],
      // Fishhook eater positioned along diagonal
      [21, 18], [22, 18], [21, 19], [23, 19], [23, 20], [23, 21], [24, 21],
    ],
  },
  pulsar: {
    name: 'Pulsar Period-3 Clock',
    desc: 'Symmetric period-3 oscillator illustrating synchronous timing pulses on a 2D binary grid.',
    cells: (() => {
      const pts = [];
      const cx = 21;
      const cy = 13;
      const offsets = [
        [2, 1], [3, 1], [4, 1],
        [1, 2], [1, 3], [1, 4],
        [6, 2], [6, 3], [6, 4],
        [2, 6], [3, 6], [4, 6],
      ];
      for (const [dx, dy] of offsets) {
        pts.push([cx + dx, cy + dy], [cx - dx, cy + dy], [cx + dx, cy - dy], [cx - dx, cy - dy]);
      }
      return pts;
    })(),
  },
};

export function mountGameOfLifeLab(container) {
  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--border);">
      <div style="display:flex; flex-wrap:wrap; gap:6px;" data-gol="presets">
        <button class="btn btn-sm btn-indigo" data-preset="gliderGun">1. Gosper Glider Gun</button>
        <button class="btn btn-sm" data-preset="collision">2. Glider &amp; Eater</button>
        <button class="btn btn-sm" data-preset="pulsar">3. Period-3 Clock</button>
      </div>
      <div class="mono" style="font-size:0.78rem; color:var(--ink-muted);" data-gol="stats">Gen: 0 · Alive: 0</div>
    </div>

    <div class="lab-split">
      <div style="display:flex; flex-direction:column; align-items:center; gap:10px;">
        <canvas data-gol="canvas" width="${COLS * CELL}" height="${ROWS * CELL}" class="gol-canvas"></canvas>
        <div style="display:flex; flex-wrap:wrap; gap:8px; justify-content:center;">
          <button data-gol="play" class="btn btn-primary btn-sm">▶ Play</button>
          <button data-gol="step" class="btn btn-sm">Step +1</button>
          <button data-gol="reset" class="btn btn-sm">↺ Reset Preset</button>
          <button data-gol="clear" class="btn btn-sm">Clear Grid</button>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="callout" style="margin:0;" data-gol="desc"></div>
        <div class="code-block">Rule B3/S23 (Moore 8-neighborhood):
  • Dead cell with exactly 3 live neighbors  → Born (1)
  • Live cell with 2 or 3 live neighbors     → Survives (1)
  • All other cells                          → Die / Stay 0</div>
        <p style="font-size:0.84rem; color:var(--ink-muted);">
          Click any cell on the canvas to toggle it manually. Combining Gosper Glider Guns with colliding glider streams and eaters yields functionally complete <code>NOT</code> and <code>AND</code> gates—scaling all the way to Brice Due’s 2006 OTCA Metapixel and playable Tetris.
        </p>
      </div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-gol="${k}"]`);
  const canvas = q('canvas');
  const ctx = canvas.getContext('2d');
  const playBtn = q('play');

  let grid = new Uint8Array(COLS * ROWS);
  let nextGrid = new Uint8Array(COLS * ROWS);
  let gen = 0;
  let activePreset = 'gliderGun';
  let timer = null;

  function render() {
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let alive = 0;
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const v = grid[y * COLS + x];
        if (v) {
          alive++;
          ctx.fillStyle = '#1D1A16';
          ctx.fillRect(x * CELL + 1, y * CELL + 1, CELL - 1, CELL - 1);
        } else {
          ctx.strokeStyle = '#ECE7DC';
          ctx.lineWidth = 0.5;
          ctx.strokeRect(x * CELL, y * CELL, CELL, CELL);
        }
      }
    }
    q('stats').textContent = `Gen: ${gen} · Alive: ${alive}`;
  }

  function step() {
    nextGrid.fill(0);
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = x + dx;
            const ny = y + dy;
            if (nx >= 0 && nx < COLS && ny >= 0 && ny < ROWS) {
              n += grid[ny * COLS + nx];
            }
          }
        }
        const cur = grid[y * COLS + x];
        nextGrid[y * COLS + x] = (cur && (n === 2 || n === 3)) || (!cur && n === 3) ? 1 : 0;
      }
    }
    const tmp = grid;
    grid = nextGrid;
    nextGrid = tmp;
    gen++;
    render();
  }

  function stop() {
    if (timer) {
      clearInterval(timer);
      timer = null;
      playBtn.textContent = '▶ Play';
    }
  }

  function loadPreset(key) {
    stop();
    activePreset = key;
    const p = PRESETS[key];
    grid.fill(0);
    for (const [x, y] of p.cells) {
      if (x >= 0 && x < COLS && y >= 0 && y < ROWS) grid[y * COLS + x] = 1;
    }
    gen = 0;
    q('desc').innerHTML = `<strong>${p.name}:</strong> ${p.desc}`;
    q('presets').querySelectorAll('button').forEach((b) => {
      b.classList.toggle('btn-indigo', b.dataset.preset === key);
    });
    render();
  }

  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * COLS);
    const y = Math.floor(((e.clientY - r.top) / r.height) * ROWS);
    if (x >= 0 && x < COLS && y >= 0 && y < ROWS) {
      grid[y * COLS + x] ^= 1;
      render();
    }
  });

  playBtn.addEventListener('click', () => {
    if (timer) {
      stop();
    } else {
      timer = setInterval(step, 95);
      playBtn.textContent = '⏸ Pause';
    }
  });
  q('step').addEventListener('click', step);
  q('reset').addEventListener('click', () => loadPreset(activePreset));
  q('clear').addEventListener('click', () => {
    stop();
    grid.fill(0);
    gen = 0;
    render();
  });
  q('presets').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
  });

  loadPreset('gliderGun');
  return stop;
}
