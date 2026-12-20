import { escapeHtml } from '../utils/html.js';

const PF_PRESETS = {
  or: {
    name: 'OR Gate',
    note: '2-byte bit cells: strlen(A) + strlen(B) → *C',
    fmt: '%1$s%2$s%3$hhn',
    args: [
      { slot: 1, role: 'Bit A (in)', type: 'bit', val: 1 },
      { slot: 2, role: 'Bit B (in)', type: 'bit', val: 0 },
      { slot: 3, role: '*C (out)', type: 'bit', val: 0 },
    ],
  },
  not: {
    name: 'NOT Gate (Mod-256 Wrap)',
    note: '(255 + strlen(A)) mod 256 flips 0→0xFF, 1→0x00',
    fmt: '%4$255d%1$s%2$hhn',
    args: [
      { slot: 1, role: 'Bit A (in)', type: 'bit', val: 1 },
      { slot: 2, role: '*Out (out)', type: 'bit', val: 0 },
      { slot: 3, role: '(unused)', type: 'int', val: 0 },
      { slot: 4, role: 'Zero pad', type: 'int', val: 0 },
    ],
  },
  nor: {
    name: 'NOR Universal Gate (2-Pass)',
    note: 'Pass 1: T = A OR B ; Pass 2 (cnt resets to 0): Out = NOT(T)',
    fmt: '%1$s%2$s%3$hhn;%4$255d%3$s%5$hhn',
    args: [
      { slot: 1, role: 'Bit A (in)', type: 'bit', val: 0 },
      { slot: 2, role: 'Bit B (in)', type: 'bit', val: 0 },
      { slot: 3, role: '*Temp T', type: 'bit', val: 0 },
      { slot: 4, role: 'Zero pad', type: 'int', val: 0 },
      { slot: 5, role: '*Out (NOR)', type: 'bit', val: 0 },
    ],
  },
  adder: {
    name: 'Register Adder (Dynamic Precision)',
    note: 'Adds R1 + R2 via dynamic precision .*1$ and .*2$, stores mod 256',
    fmt: '%4$.*1$d%4$.*2$d%3$hhn',
    args: [
      { slot: 1, role: 'Reg R1 (int)', type: 'int', val: 42 },
      { slot: 2, role: 'Reg R2 (int)', type: 'int', val: 15 },
      { slot: 3, role: '*Result (byte)', type: 'byte', val: 0 },
      { slot: 4, role: 'Zero pad', type: 'int', val: 0 },
    ],
  },
  tictac: {
    name: 'printf-tac-toe ASCII Cell',
    note: '32 + 47*P1 + 56*P2 → 32(" "), 79("O"), or 88("X")',
    fmt: '%1$s'.repeat(47) + '%2$s'.repeat(56) + '%4$32d%3$hhn',
    args: [
      { slot: 1, role: 'P1 owns (O)', type: 'bit', val: 1 },
      { slot: 2, role: 'P2 owns (X)', type: 'bit', val: 0 },
      { slot: 3, role: '*Cell (ASCII)', type: 'ascii', val: 32 },
      { slot: 4, role: 'Zero pad', type: 'int', val: 0 },
    ],
  },
};

function tokenizePrintf(fmt) {
  const tokens = [];
  let i = 0;
  const re = /%(?:(\d+)\$)?(?:(\d+)|\.\*(\d+)\$)?(hhn|hn|n|d|s)/y;
  while (i < fmt.length) {
    if (fmt[i] === ';') {
      tokens.push({ kind: 'sep', raw: ';' });
      i++;
      continue;
    }
    if (fmt[i] === '%') {
      re.lastIndex = i;
      const m = re.exec(fmt);
      if (m) {
        tokens.push({
          kind: 'spec',
          raw: m[0],
          pos: m[1] ? parseInt(m[1], 10) : null,
          width: m[2] ? parseInt(m[2], 10) : null,
          dynWidthPos: m[3] ? parseInt(m[3], 10) : null,
          conv: m[4],
        });
        i = re.lastIndex;
        continue;
      }
    }
    const start = i;
    while (i < fmt.length && fmt[i] !== '%' && fmt[i] !== ';') i++;
    if (i === start) i++;
    tokens.push({ kind: 'lit', raw: fmt.slice(start, i) });
  }
  return tokens;
}

export function mountPrintfVmLab(container) {
  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--border);">
      <div style="display:flex; flex-wrap:wrap; gap:6px;" data-pf="presets">
        <button class="btn btn-sm btn-indigo" data-preset="or">1. OR Gate</button>
        <button class="btn btn-sm" data-preset="not">2. NOT Gate (Mod-256)</button>
        <button class="btn btn-sm" data-preset="nor">3. NOR Universal (2-Pass)</button>
        <button class="btn btn-sm" data-preset="adder">4. Register Adder</button>
        <button class="btn btn-sm" data-preset="tictac">5. printf-tac-toe Cell</button>
      </div>
      <div style="display:flex; align-items:center; gap:8px; font-size:0.78rem;">
        <label style="font-weight:700; color:var(--ink-muted);">Libc Mode:</label>
        <select data-pf="hardening" class="select" style="width:auto; padding:5px 10px; font-size:0.78rem;">
          <option value="unprotected">Unprotected libc (%n allowed)</option>
          <option value="fortify">glibc _FORTIFY_SOURCE=2 (blocks writable %n)</option>
          <option value="msvc">MSVC Default (%n disabled)</option>
        </select>
      </div>
    </div>
    <div class="lab-split">
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div data-pf="inputs" style="background:var(--bg-subtle); border:1.5px solid var(--border); border-radius:10px; padding:12px;"></div>
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; gap:8px; flex-wrap:wrap;">
            <label style="font-size:0.8rem; font-weight:700;">POSIX Format String (use <code>;</code> for multi-pass):</label>
            <span class="mono" style="font-size:0.72rem; color:var(--ink-faint);" data-pf="note"></span>
          </div>
          <textarea data-pf="format" class="input mono" rows="3" spellcheck="false" style="font-size:0.78rem; background:var(--code-bg);"></textarea>
        </div>
        <div>
          <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted); margin-bottom:4px;">Tokenized Specifier Strip (red = memory write):</div>
          <div class="pf-token-strip" data-pf="tokens"></div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button data-pf="step" class="btn btn-indigo">Step +1 Specifier</button>
          <button data-pf="run" class="btn btn-primary">▶ Run All</button>
          <button data-pf="reset" class="btn">↺ Reset</button>
        </div>
      </div>
      <div>
        <div data-pf="abort" class="pf-abort-banner"></div>
        <div class="pf-counters">
          <div class="pf-stat"><div class="pf-stat-lbl">Printed Counter (cnt)</div><div class="pf-stat-val" data-pf="cnt">0</div></div>
          <div class="pf-stat"><div class="pf-stat-lbl">cnt mod 256</div><div class="pf-stat-val" data-pf="mod">0 (0x00)</div></div>
          <div class="pf-stat"><div class="pf-stat-lbl">Pass / Token</div><div class="pf-stat-val" data-pf="pass">P1 · 0/0</div></div>
        </div>
        <div style="overflow-x:auto; margin-bottom:10px;">
          <table class="atlas-table" style="margin:0;">
            <thead><tr><th>Arg</th><th>Role</th><th>2-Byte Cell / Value</th><th>Decoded</th></tr></thead>
            <tbody data-pf="mem"></tbody>
          </table>
        </div>
        <div data-pf="tictacBox" style="display:none; align-items:center; gap:12px; padding:10px; background:var(--bg-subtle); border:1.5px solid var(--border); border-radius:8px; margin-bottom:10px;">
          <div class="pf-tictac-box" data-pf="tictacChar"> </div>
          <div style="font-size:0.8rem; color:var(--ink-muted);">
            <strong>Tic-Tac-Toe Board Cell (<code>*arg3</code>):</strong><br />
            <span data-pf="tictacDesc">ASCII 32 (' ') — Empty square</span>
          </div>
        </div>
        <div style="font-size:0.74rem; font-weight:700; color:var(--ink-muted); margin-bottom:4px;">Virtual <code>stdout</code> Stream &amp; Execution Trace:</div>
        <div class="pf-trace" data-pf="trace"></div>
      </div>
    </div>
  `;

  const q = (sel) => container.querySelector(`[data-pf="${sel}"]`);
  const formatInput = q('format');
  const hardeningSelect = q('hardening');

  const pfState = {
    presetKey: 'or',
    args: [],
    tokens: [],
    pc: 0,
    pass: 1,
    cnt: 0,
    aborted: false,
    abortMsg: '',
    trace: [],
  };

  function renderUI() {
    const strip = q('tokens');
    const maxDisplay = 40;
    const toks = pfState.tokens;
    let html = '';
    for (let i = 0; i < Math.min(toks.length, maxDisplay); i++) {
      const t = toks[i];
      const cls = [
        'pf-tok',
        t.kind === 'sep' ? 'tok-sep' : '',
        (t.conv === 'hhn' || t.conv === 'hn' || t.conv === 'n') ? 'tok-write' : '',
        i === pfState.pc ? 'tok-active' : (i < pfState.pc ? 'tok-done' : ''),
      ].join(' ');
      html += `<span class="${cls}">${escapeHtml(t.raw)}</span>`;
    }
    if (toks.length > maxDisplay) {
      html += `<span class="pf-tok">… +${toks.length - maxDisplay} more tokens (current: #${pfState.pc})</span>`;
    }
    strip.innerHTML = html;

    const mod256 = pfState.cnt % 256;
    q('cnt').textContent = pfState.cnt;
    q('mod').textContent = `${mod256} (0x${mod256.toString(16).toUpperCase().padStart(2, '0')})`;
    q('pass').textContent = `P${pfState.pass} · ${pfState.pc}/${toks.length}`;

    const banner = q('abort');
    banner.textContent = pfState.abortMsg;
    banner.classList.toggle('show', pfState.aborted);

    q('mem').innerHTML = pfState.args.map((a) => {
      const hex = (a.val & 0xFF).toString(16).toUpperCase().padStart(2, '0');
      let cellHtml = `<code>${a.val}</code>`;
      let decoded = `int ${a.val}`;
      if (a.type === 'bit') {
        const isOne = (a.val & 0xFF) !== 0;
        cellHtml = `<span class="bit-cell-demo ${isOne ? 'one' : ''}"><span>0x${hex}</span><span>0x00</span></span>`;
        decoded = isOne ? 'Bit <strong>1</strong> (strlen=1)' : 'Bit <strong>0</strong> (strlen=0)';
      } else if (a.type === 'ascii') {
        const ch = (a.val >= 32 && a.val <= 126) ? String.fromCharCode(a.val) : '?';
        cellHtml = `<code>0x${hex} (${a.val})</code>`;
        decoded = `ASCII <strong>'${escapeHtml(ch)}'</strong>`;
      } else if (a.type === 'byte') {
        cellHtml = `<code>0x${hex} (${a.val})</code>`;
        decoded = `byte = <strong>${a.val}</strong>`;
      }
      return `<tr><td class="mono"><strong>${a.slot}$</strong></td><td>${escapeHtml(a.role)}</td><td>${cellHtml}</td><td>${decoded}</td></tr>`;
    }).join('');

    const ttBox = q('tictacBox');
    if (pfState.presetKey === 'tictac') {
      ttBox.style.display = 'flex';
      const val = pfState.args[2].val;
      const ch = (val >= 32 && val <= 126) ? String.fromCharCode(val) : '?';
      q('tictacChar').textContent = ch;
      q('tictacDesc').textContent = `ASCII ${val} ('${ch}') — ${val === 79 ? 'Player 1 (O)' : val === 88 ? 'Player 2 (X)' : 'Empty Square'}`;
    } else {
      ttBox.style.display = 'none';
    }

    const traceEl = q('trace');
    traceEl.innerHTML = pfState.trace.slice(-30).map((line) => `<div>${escapeHtml(line)}</div>`).join('');
    traceEl.scrollTop = traceEl.scrollHeight;
  }

  function resetSim() {
    pfState.args.forEach((a) => {
      if (a.role.includes('out') || a.role.includes('Temp') || a.role.includes('Result')) a.val = 0;
      if (a.type === 'ascii') a.val = 32;
    });
    pfState.tokens = tokenizePrintf(formatInput.value);
    pfState.pc = 0;
    pfState.pass = 1;
    pfState.cnt = 0;
    pfState.aborted = false;
    pfState.abortMsg = '';
    pfState.trace = ['Ready. Click "Step +1 Specifier" or "Run All".'];
    renderUI();
  }

  function stepSim() {
    if (pfState.aborted || pfState.pc >= pfState.tokens.length) return false;
    const tok = pfState.tokens[pfState.pc];
    const hardening = hardeningSelect.value;

    if (tok.kind === 'sep') {
      pfState.pass++;
      pfState.cnt = 0;
      pfState.trace.push(`--- Pass ${pfState.pass}: new printf() call (cnt reset to 0) ---`);
      pfState.pc++;
      renderUI();
      return true;
    }

    if (tok.kind === 'lit') {
      pfState.cnt += tok.raw.length;
      pfState.trace.push(`LIT "${tok.raw}" → +${tok.raw.length} bytes (cnt=${pfState.cnt})`);
      pfState.pc++;
      renderUI();
      return true;
    }

    const slot = tok.pos || 1;
    const arg = pfState.args.find((a) => a.slot === slot) || { slot, val: 0, type: 'int', role: `arg ${slot}$` };

    if (tok.conv === 'hhn' || tok.conv === 'hn' || tok.conv === 'n') {
      if (hardening === 'fortify') {
        pfState.aborted = true;
        pfState.abortMsg = '*** %n in writable segment detected *** — Aborted (SIGABRT) by glibc _FORTIFY_SOURCE=2!';
        pfState.trace.push(`ABORT on ${tok.raw}: ${pfState.abortMsg}`);
        renderUI();
        return false;
      }
      if (hardening === 'msvc') {
        pfState.aborted = true;
        pfState.abortMsg = 'Invalid Parameter Handler invoked — %n is disabled by default in MSVC CRT!';
        pfState.trace.push(`ABORT on ${tok.raw}: ${pfState.abortMsg}`);
        renderUI();
        return false;
      }
      const mod = tok.conv === 'hhn' ? 256 : (tok.conv === 'hn' ? 65536 : 4294967296);
      const written = pfState.cnt % mod;
      arg.val = written;
      pfState.trace.push(`WRITE ${tok.raw}: *arg${slot} = ${pfState.cnt} mod ${mod} = ${written} (0x${written.toString(16).toUpperCase().padStart(2, '0')})`);
    } else if (tok.conv === 's') {
      const len = arg.val !== 0 ? 1 : 0;
      pfState.cnt += len;
      pfState.trace.push(`READ ${tok.raw}: strlen(arg${slot}) = ${len} → stdout: ${len ? '"X"' : '""'} (cnt=${pfState.cnt})`);
    } else if (tok.conv === 'd') {
      let w = tok.width || 0;
      if (tok.dynWidthPos) {
        const wArg = pfState.args.find((a) => a.slot === tok.dynWidthPos);
        w = wArg ? wArg.val : 0;
      }
      const s = String(arg.val);
      const emitted = Math.max(w, s.length);
      const finalLen = (tok.dynWidthPos && w === 0 && arg.val === 0) ? 0 : emitted;
      pfState.cnt += finalLen;
      pfState.trace.push(`PAD ${tok.raw}: emitted [${finalLen} chars] → cnt=${pfState.cnt}`);
    }

    pfState.pc++;
    renderUI();
    return true;
  }

  function renderInputControls() {
    const box = q('inputs');
    const key = pfState.presetKey;
    if (key === 'adder') {
      const r1 = pfState.args[0].val;
      const r2 = pfState.args[1].val;
      box.innerHTML = `
        <div style="font-size:0.78rem; font-weight:700; margin-bottom:8px;">Adjust Input Registers (0–200):</div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
          <label style="font-size:0.8rem; font-family:var(--font-mono);">R1 (arg 1$): <strong data-pf="r1Lbl">${r1}</strong><br/>
            <input data-pf="r1Rng" type="range" min="0" max="200" value="${r1}" style="width:100%; accent-color:var(--cat-libc);" />
          </label>
          <label style="font-size:0.8rem; font-family:var(--font-mono);">R2 (arg 2$): <strong data-pf="r2Lbl">${r2}</strong><br/>
            <input data-pf="r2Rng" type="range" min="0" max="200" value="${r2}" style="width:100%; accent-color:var(--cat-libc);" />
          </label>
        </div>`;
      q('r1Rng').addEventListener('input', (e) => {
        pfState.args[0].val = parseInt(e.target.value, 10);
        q('r1Lbl').textContent = pfState.args[0].val;
        resetSim();
      });
      q('r2Rng').addEventListener('input', (e) => {
        pfState.args[1].val = parseInt(e.target.value, 10);
        q('r2Lbl').textContent = pfState.args[1].val;
        resetSim();
      });
      return;
    }

    const inputArgs = pfState.args.filter((a) => a.role.includes('(in)') || a.role.includes('owns'));
    box.innerHTML = `
      <div style="font-size:0.78rem; font-weight:700; margin-bottom:8px;">Toggle Input Bit Cells:</div>
      <div style="display:flex; flex-wrap:wrap; gap:8px;">
        ${inputArgs.map((a) => `
          <button class="btn btn-sm ${a.val ? 'btn-indigo' : ''}" data-slot="${a.slot}">
            arg ${a.slot}$ (${escapeHtml(a.role)}): <strong>${a.val ? '1 [01 00]' : '0 [00 00]'}</strong>
          </button>
        `).join('')}
      </div>`;
    box.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slot = parseInt(btn.dataset.slot, 10);
        const arg = pfState.args.find((a) => a.slot === slot);
        arg.val = arg.val ? 0 : 1;
        if (key === 'tictac' && arg.val === 1) {
          const other = pfState.args.find((a) => (a.slot === 1 || a.slot === 2) && a.slot !== slot);
          if (other) other.val = 0;
        }
        renderInputControls();
        resetSim();
      });
    });
  }

  function loadPreset(key) {
    pfState.presetKey = key;
    const preset = PF_PRESETS[key];
    pfState.args = preset.args.map((a) => ({ ...a }));
    formatInput.value = preset.fmt;
    q('note').textContent = preset.note;
    q('presets').querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('btn-indigo', btn.dataset.preset === key);
    });
    renderInputControls();
    resetSim();
  }

  q('presets').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => loadPreset(btn.dataset.preset));
  });
  formatInput.addEventListener('change', resetSim);
  hardeningSelect.addEventListener('change', resetSim);
  q('step').addEventListener('click', stepSim);
  q('run').addEventListener('click', () => {
    let guard = 0;
    while (stepSim() && guard < 1000) guard++;
  });
  q('reset').addEventListener('click', resetSim);

  loadPreset('or');
  return () => {};
}
