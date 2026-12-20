import { escapeHtml } from '../utils/html.js';

const SVG_PRESETS = {
  rule110: {
    name: 'Rule 110 Neighborhood Kernel',
    desc: 'Weighted 1×3 convolution kernel (4·L + 2·M + 1·R) mapped through <feComponentTransfer> discrete LUT [0,1,1,1,0,1,1,0]—evaluating Rule 110 natively in the browser’s SVG filter pipeline!',
    order: '3 1',
    kernel: '1 2 4',
    divisor: '7',
    table: '0 1 1 1 0 1 1 0',
    note: 'Patterns 001(1), 010(2), 011(3), 101(5), 110(6) map to 1 (white); 000(0), 100(4), 111(7) map to 0 (black).',
  },
  xor: {
    name: 'Rule 90 (XOR / Sierpinski)',
    desc: 'Same 3-bit neighborhood encoding mapped through discrete LUT [0,1,0,1,1,0,1,0], computing L XOR R purely in declarative SVG filters.',
    order: '3 1',
    kernel: '1 2 4',
    divisor: '7',
    table: '0 1 0 1 1 0 1 0',
    note: 'Output is 1 whenever L ≠ R (patterns 001, 011, 100, 110).',
  },
  invert: {
    name: 'Boolean NOT Gate',
    desc: 'Single-pixel <feComponentTransfer> table="1 0" inverts every bit in the SVG framebuffer with zero JavaScript math.',
    order: '1 1',
    kernel: '1',
    divisor: '1',
    table: '1 0',
    note: 'Direct bit inversion across the 8-cell input strip.',
  },
};

export function mountSvgFilterLab(container) {
  const uid = 'svgf-' + Math.random().toString(36).slice(2, 8);

  container.innerHTML = `
    <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:10px; margin-bottom:14px; padding-bottom:12px; border-bottom:1px solid var(--border);">
      <div style="display:flex; flex-wrap:wrap; gap:6px;" data-svgf="presets">
        <button class="btn btn-sm btn-indigo" data-preset="rule110">1. Rule 110 LUT</button>
        <button class="btn btn-sm" data-preset="xor">2. Rule 90 (XOR)</button>
        <button class="btn btn-sm" data-preset="invert">3. Boolean NOT</button>
      </div>
      <span class="pill" style="background:var(--bg-subtle); border-color:var(--border-strong); color:var(--ink-muted);">Live Browser SVG Compositor</span>
    </div>

    <div class="lab-split">
      <div style="display:flex; flex-direction:column; gap:12px;">
        <div>
          <div style="font-size:0.78rem; font-weight:700; margin-bottom:6px;">Toggle 8-Bit Input Row (click cells to flip 0 / 1):</div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;" data-svgf="bitButtons"></div>
        </div>

        <div style="background:var(--bg-subtle); border:1.5px solid var(--border); border-radius:10px; padding:12px;">
          <div style="font-size:0.74rem; font-weight:700; color:var(--ink-muted); margin-bottom:6px;">
            LIVE <code>&lt;svg&gt;</code> OUTPUT (top = raw input strip, bottom = filtered by native <code>&lt;feConvolveMatrix&gt;</code> + <code>&lt;feComponentTransfer&gt;</code>):
          </div>
          <div data-svgf="svgHost"></div>
          <div class="mono" style="font-size:0.74rem; color:var(--ink-muted); margin-top:8px;" data-svgf="expected"></div>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:10px;">
        <div class="callout" style="margin:0;" data-svgf="desc"></div>
        <div style="font-size:0.76rem; font-weight:700; color:var(--ink-muted);">Active Declarative SVG Filter Markup:</div>
        <div class="code-block" data-svgf="xml" style="font-size:0.74rem;"></div>
        <div style="font-size:0.78rem; color:var(--ink-muted);" data-svgf="note"></div>
      </div>
    </div>
  `;

  const q = (k) => container.querySelector(`[data-svgf="${k}"]`);
  const bits = [0, 0, 1, 1, 0, 1, 0, 0];
  let activeKey = 'rule110';

  function evalExpected(presetKey) {
    const table = SVG_PRESETS[presetKey].table.split(' ').map(Number);
    return bits.map((_, i) => {
      if (presetKey === 'invert') return bits[i] ^ 1;
      const L = i > 0 ? bits[i - 1] : 0;
      const M = bits[i];
      const R = i < bits.length - 1 ? bits[i + 1] : 0;
      const idx = (L << 2) | (M << 1) | R;
      return table[idx] ?? 0;
    });
  }

  function render() {
    const p = SVG_PRESETS[activeKey];
    q('bitButtons').innerHTML = bits.map((b, i) => `
      <button class="r110-cell ${b ? 'on' : ''}" data-bit="${i}" style="cursor:pointer;">${b}</button>
    `).join('');

    q('bitButtons').querySelectorAll('[data-bit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        bits[+btn.dataset.bit] ^= 1;
        render();
      });
    });

    const filterXml = `<filter id="${uid}" color-interpolation-filters="sRGB">
  <feConvolveMatrix order="${p.order}" kernelMatrix="${p.kernel}" divisor="${p.divisor}" edgeMode="none" preserveAlpha="true"/>
  <feComponentTransfer>
    <feFuncR type="discrete" tableValues="${p.table}"/>
    <feFuncG type="discrete" tableValues="${p.table}"/>
    <feFuncB type="discrete" tableValues="${p.table}"/>
  </feComponentTransfer>
</filter>`;

    const rects = bits.map((b, i) => `<rect x="${i}" y="0" width="1" height="1" fill="${b ? '#ffffff' : '#000000'}"/>`).join('');

    q('svgHost').innerHTML = `
      <div style="display:flex; flex-direction:column; gap:8px;">
        <svg viewBox="0 0 8 1" width="100%" height="34" preserveAspectRatio="none" style="border:1.5px solid var(--ink); border-radius:6px; image-rendering:pixelated;">
          ${rects}
        </svg>
        <svg viewBox="0 0 8 1" width="100%" height="34" preserveAspectRatio="none" style="border:1.5px solid var(--cat-images); border-radius:6px; image-rendering:pixelated;">
          <defs>${filterXml}</defs>
          <g filter="url(#${uid})">${rects}</g>
        </svg>
      </div>`;

    const expected = evalExpected(activeKey);
    q('expected').textContent = `Input: [${bits.join('')}] → Filtered Next Row: [${expected.join('')}] (white = 1, black = 0)`;
    q('desc').innerHTML = `<strong>${escapeHtml(p.name)}:</strong> ${escapeHtml(p.desc)}`;
    q('xml').textContent = filterXml;
    q('note').textContent = p.note;

    q('presets').querySelectorAll('button').forEach((btn) => {
      btn.classList.toggle('btn-indigo', btn.dataset.preset === activeKey);
    });
  }

  q('presets').querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeKey = btn.dataset.preset;
      render();
    });
  });

  render();
  return () => {};
}
