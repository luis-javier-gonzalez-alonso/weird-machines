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

export function initGsubLab() {
  let state = 'frame_meadow';
  let rawStr = '';
  let lastRule = '# Waiting for input...';

  const canvas = document.getElementById('gsubCanvas');
  const ctx = canvas.getContext('2d');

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

    document.getElementById('gsubScreenCaption').textContent = st.caption;
    document.getElementById('gsubStringBox').innerHTML = `Raw Input String (${rawStr.length}): <strong>"${escapeHtml(rawStr)}"</strong>`;
    document.getElementById('gsubRuleBox').innerHTML = `OpenType GSUB Rule: <code>${escapeHtml(lastRule)}</code>`;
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

  document.querySelectorAll('.gsub-key').forEach((btn) => {
    btn.addEventListener('click', () => pushKey(btn.dataset.k));
  });

  document.getElementById('gsubTypeInput').addEventListener('input', (e) => {
    if (e.target.value) {
      pushKey(e.target.value.slice(-1));
      e.target.value = '';
    }
  });

  document.getElementById('gsubReset').addEventListener('click', () => {
    state = 'frame_meadow';
    rawStr = '';
    lastRule = '# Reset';
    render();
  });

  document.getElementById('btnCopyFontemonCss').addEventListener('click', () => {
    copyText(document.getElementById('fontemonCssSnippet').textContent, 'Copied Fontemon CSS!');
  });

  render();
}
