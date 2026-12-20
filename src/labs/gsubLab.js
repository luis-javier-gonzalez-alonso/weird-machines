import { copyText } from '../utils/clipboard.js';
import { escapeHtml } from '../utils/html.js';

const GSUB_STATES = {
  frame_meadow: {
    caption: 'MEADOW — Press W to enter Tall Grass',
    art: ['..........', '....oo....', '...oooo...', '....||....', '..@.......', '//////////', '//////////'],
    next: { w: 'frame_grass', d: 'frame_shrine' },
  },
  frame_grass: {
    caption: 'TALL GRASS — Press W or E to search!',
    art: ['v.v.v.v.v.', '.v.v.v.v.v', 'v.v.?.v.v.', '..v.@.v...', 'v.v.v.v.v.', '.v.v.v.v.v', '//////////'],
    next: { w: 'frame_wild', e: 'frame_wild', s: 'frame_meadow' },
  },
  frame_wild: {
    caption: 'WILD GLITCHMON! Press E to Catch!',
    art: ['....####..', '...#o..o#.', '...######.', '....#..#..', '.@........', '..........', '=========='],
    next: { e: 'frame_caught', s: 'frame_grass', a: 'frame_meadow' },
  },
  frame_caught: {
    caption: 'GOTCHA! Press D to visit Shrine.',
    art: ['..........', '....oo....', '...o--o...', '....oo....', '..*....*..', '....@.....', '=========='],
    next: { d: 'frame_shrine', w: 'frame_shrine', s: 'frame_meadow' },
  },
  frame_shrine: {
    caption: 'LANGSEC SHRINE — Victory! Press S.',
    art: ['.../..\\...', '..|####|..', '..|#..#|..', '..|####|..', '....@.....', '**********', '=========='],
    next: { s: 'frame_meadow', a: 'frame_meadow' },
  },
};

const FONTEMON_CSS = `@font-face {
  font-family: "Fontemon";
  src: url("fontemon_web.otf") format("opentype");
}
.fontemon-box { font-family: "Fontemon"; font-variant-ligatures: discretionary-ligatures; }`;

export function mountGsubLab(container) {
  container.innerHTML = `
    <div class="lab-split">
      <div style="display:flex; flex-direction:column; gap:12px; align-items:center;">
        <div class="gsub-lcd-wrap">
          <canvas data-gsub="canvas" class="gsub-canvas" width="260" height="182"></canvas>
          <div class="gsub-status" data-gsub="caption">MEADOW — Press W to enter Tall Grass</div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
          <button class="btn btn-sm" data-k="w">W (North)</button>
          <button class="btn btn-sm" data-k="a">A (West)</button>
          <button class="btn btn-sm" data-k="s">S (South)</button>
          <button class="btn btn-sm" data-k="d">D (East)</button>
          <button class="btn btn-sm btn-primary" data-k="e">E (Action)</button>
          <button class="btn btn-sm" data-gsub="reset">↺ Reset</button>
        </div>
        <input data-gsub="typeInput" class="input mono" placeholder="Or type w/a/s/d/e here..." style="max-width:300px;" />
      </div>
      <div>
        <h3 style="font-size:1.05rem; font-weight:800; margin-bottom:6px;">AtlasMon: OpenType <code>GSUB</code> Ligature Engine</h3>
        <p style="font-size:0.84rem; color:var(--ink-muted); margin-bottom:8px;">
          Every keypress appends a character; OpenType <code>GSUB</code> merges the current frame glyph + key into the next frame glyph—zero JS!
        </p>
        <div class="code-block" data-gsub="strBox" style="margin-bottom:8px;"></div>
        <div class="code-block" data-gsub="ruleBox" style="margin-bottom:10px;"></div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <strong style="font-size:0.8rem;">Embed <code>fontemon_web.otf</code> CSS:</strong>
          <button data-gsub="copyCss" class="btn btn-sm">📋 Copy CSS</button>
        </div>
        <div class="code-block" style="font-size:0.74rem;">${escapeHtml(FONTEMON_CSS)}</div>
      </div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-gsub="${k}"]`);
  const canvas = q('canvas');
  const ctx = canvas.getContext('2d');

  let state = 'frame_meadow';
  let rawStr = '';
  let lastRule = '# Waiting for input...';

  function render() {
    const st = GSUB_STATES[state];
    ctx.fillStyle = '#9BBC0F';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    st.art.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.') continue;
        ctx.fillStyle = (ch === '#' || ch === '@') ? '#0F380F' : (ch === 'o' || ch === '?' || ch === '*') ? '#306230' : '#5B8A2F';
        ctx.fillRect(x * 26 + 2, y * 26 + 2, 22, 22);
      }
    });

    q('caption').textContent = st.caption;
    q('strBox').innerHTML = `Raw Input String (${rawStr.length}): <strong>"${escapeHtml(rawStr)}"</strong>`;
    q('ruleBox').innerHTML = `OpenType GSUB Rule: <code>${escapeHtml(lastRule)}</code>`;
  }

  function pushKey(k) {
    const key = k.toLowerCase();
    if (!['w', 'a', 's', 'd', 'e'].includes(key)) return;
    rawStr += key;
    const nextState = GSUB_STATES[state].next[key];
    if (nextState) {
      lastRule = `sub ${state} key_${key} by ${nextState};`;
      state = nextState;
    } else {
      lastRule = `sub ${state} key_${key} by ${state}; # self-loop`;
    }
    render();
  }

  container.querySelectorAll('[data-k]').forEach((btn) => {
    btn.addEventListener('click', () => pushKey(btn.dataset.k));
  });

  q('typeInput').addEventListener('input', (e) => {
    if (e.target.value) {
      pushKey(e.target.value.slice(-1));
      e.target.value = '';
    }
  });

  q('reset').addEventListener('click', () => {
    state = 'frame_meadow';
    rawStr = '';
    lastRule = '# Reset';
    render();
  });

  q('copyCss').addEventListener('click', () => {
    copyText(FONTEMON_CSS, 'Copied Fontemon CSS!');
  });

  render();
  return () => {};
}
