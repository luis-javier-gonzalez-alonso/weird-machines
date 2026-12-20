import { escapeHtml } from '../utils/html.js';

const KIND_STYLE = {
  read: { label: 'READ', color: '#0284C7' },
  write: { label: 'WRITE', color: '#DC2626' },
  compute: { label: 'EXEC', color: '#4F46E5' },
  control: { label: 'CTRL', color: '#D97706' },
  defense: { label: 'DEFENSE', color: '#0D9488' },
};

export function mountTraceStepper(container, config) {
  const presets = config?.presets || [];
  if (!presets.length) {
    container.innerHTML = '<div style="color:var(--ink-muted); font-size:0.86rem;">No interactive presets configured.</div>';
    return () => {};
  }

  const modes = (config.modes && config.modes.length)
    ? config.modes
    : [
        { id: 'baseline', label: 'Baseline / Unmitigated' },
        { id: 'hardened', label: 'Hardened / Mitigated' },
      ];

  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--border);">
      <div style="display:flex; flex-wrap:wrap; gap:6px;" data-ts="presets">
        ${presets.map((p, idx) => `
          <button class="btn btn-sm ${idx === 0 ? 'btn-indigo' : ''}" data-preset-idx="${idx}">${idx + 1}. ${escapeHtml(p.name)}</button>
        `).join('')}
      </div>
      <div style="display:flex; align-items:center; gap:8px; font-size:0.78rem;">
        <label style="font-weight:700; color:var(--ink-muted);">${escapeHtml(config.modeLabel || 'Execution Mode')}:</label>
        <select data-ts="mode" class="select" style="width:auto; padding:5px 10px; font-size:0.78rem;">
          ${modes.map((m) => `<option value="${escapeHtml(m.id)}">${escapeHtml(m.label)}</option>`).join('')}
        </select>
      </div>
    </div>

    <div class="lab-split">
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div class="callout" style="margin:0;" data-ts="summary"></div>
        <div>
          <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted); margin-bottom:6px;">Execution Tape / Instruction Stream:</div>
          <div class="ts-step-list" data-ts="tape"></div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:8px;">
          <button data-ts="step" class="btn btn-indigo">Step +1</button>
          <button data-ts="run" class="btn btn-primary">▶ Run All</button>
          <button data-ts="reset" class="btn">↺ Reset</button>
        </div>
      </div>

      <div>
        <div data-ts="abort" class="pf-abort-banner"></div>
        <div class="pf-counters" style="grid-template-columns:repeat(2, 1fr);">
          <div class="pf-stat"><div class="pf-stat-lbl">Step Progress</div><div class="pf-stat-val" data-ts="progress">0 / 0</div></div>
          <div class="pf-stat"><div class="pf-stat-lbl">Current Status</div><div class="pf-stat-val" data-ts="status" style="font-size:0.95rem;">READY</div></div>
        </div>

        <div style="overflow-x:auto; margin-bottom:10px;">
          <table class="atlas-table" style="margin:0;">
            <thead><tr><th>Slot / Register</th><th>State / Value</th><th>Decoded Meaning</th></tr></thead>
            <tbody data-ts="stateBody"></tbody>
          </table>
        </div>

        <div style="font-size:0.74rem; font-weight:700; color:var(--ink-muted); margin-bottom:4px;">Execution Trace Log:</div>
        <div class="pf-trace" data-ts="trace"></div>
      </div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-ts="${k}"]`);
  const modeSelect = q('mode');

  let presetIdx = 0;
  let pc = 0;
  let aborted = false;
  let abortMsg = '';
  let trace = [];
  let lastState = [];

  function currentPreset() {
    return presets[presetIdx];
  }

  function render() {
    const preset = currentPreset();
    const steps = preset.steps;
    q('summary').innerHTML = `<strong>${escapeHtml(preset.name)}:</strong> ${escapeHtml(preset.summary)}`;

    q('tape').innerHTML = steps.map((st, idx) => {
      const style = KIND_STYLE[st.kind] || KIND_STYLE.compute;
      const cls = [
        'ts-step-chip',
        idx === pc && !aborted ? 'active' : '',
        idx < pc ? 'done' : '',
        idx === pc && aborted ? 'aborted' : '',
      ].join(' ');
      return `
        <button class="${cls}" data-jump="${idx}" type="button">
          <span class="pill" style="background:${style.color}18; color:${style.color}; border-color:${style.color}44; font-size:0.65rem;">${style.label}</span>
          <span class="mono" style="font-size:0.76rem; font-weight:700;">${escapeHtml(st.op)}</span>
        </button>`;
    }).join('');

    q('tape').querySelectorAll('[data-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.dataset.jump, 10);
        reset();
        for (let i = 0; i <= target; i++) {
          if (!step()) break;
        }
      });
    });

    q('progress').textContent = `${pc} / ${steps.length}`;
    q('status').textContent = aborted ? 'BLOCKED' : (pc >= steps.length ? 'COMPLETED' : (pc === 0 ? 'READY' : 'RUNNING'));

    const abortEl = q('abort');
    abortEl.textContent = abortMsg;
    abortEl.classList.toggle('show', aborted);

    const rows = lastState.length ? lastState : (steps[0]?.state || []);
    q('stateBody').innerHTML = rows.map((row) => `
      <tr>
        <td class="mono"><strong>${escapeHtml(row.slot)}</strong></td>
        <td class="mono"><code>${escapeHtml(row.value)}</code></td>
        <td>${escapeHtml(row.note)}</td>
      </tr>`).join('');

    const traceEl = q('trace');
    traceEl.innerHTML = trace.map((line) => `<div>${escapeHtml(line)}</div>`).join('');
    traceEl.scrollTop = traceEl.scrollHeight;
  }

  function reset() {
    pc = 0;
    aborted = false;
    abortMsg = '';
    lastState = [];
    trace = ['Ready. Click "Step +1", "Run All", or any step chip on the tape.'];
    render();
  }

  function step() {
    const steps = currentPreset().steps;
    if (aborted || pc >= steps.length) return false;

    const st = steps[pc];
    const mode = modeSelect.value;
    if (mode !== 'baseline' && st.hardenedAbort) {
      aborted = true;
      abortMsg = st.hardenedAbort;
      trace.push(`[BLOCKED @ Step ${pc + 1}] ${st.op} → ${st.hardenedAbort}`);
      render();
      return false;
    }

    lastState = st.state || [];
    trace.push(`[Step ${pc + 1} · ${st.kind.toUpperCase()}] ${st.op} — ${st.detail}`);
    pc++;
    render();
    return true;
  }

  q('presets').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      presetIdx = parseInt(btn.dataset.presetIdx, 10);
      q('presets').querySelectorAll('button').forEach((b, i) => {
        b.classList.toggle('btn-indigo', i === presetIdx);
      });
      reset();
    });
  });

  modeSelect.addEventListener('change', reset);
  q('step').addEventListener('click', step);
  q('run').addEventListener('click', () => {
    let guard = 0;
    while (step() && guard < 100) guard++;
  });
  q('reset').addEventListener('click', reset);

  reset();
  return () => {};
}
