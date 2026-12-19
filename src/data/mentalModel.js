export const MENTAL_STEPS = [
  {
    title: '1. Mutable State',
    body: 'Any persistent memory the decoder reads and writes: pixel buffers (JBIG2), checkboxes (CSS), stack slots (printf %n), or reference frames (HEVC).',
  },
  {
    title: '2. Conditional / Logic Primitives',
    body: 'Operations whose output depends on current state: %s strlen + %hhn mod-256 wrap, AND/OR/XOR pixel gates, OpenType GSUB ligatures, or CSS sibling combinators.',
  },
  {
    title: '3. Clock / Feedback Loop',
    body: 'A way to feed outputs back as inputs: cyclic playback, stacked <label> clicks, external while(*ok) loops, or overwriting a spilled format-string pointer on the stack.',
  },
];

export const SPECTRUM_NODES = [
  {
    tier: 'Level 0',
    name: 'Fixed Stream',
    power: 'Zero Weirdness',
    color: '#0D9488',
    desc: 'Farbfeld, Wuffs, Dangerzone CDR — canonical, single-pass, zero weird-machine risk.',
  },
  {
    tier: 'Level 1',
    name: 'Regular / FSM',
    power: 'Finite State',
    color: '#7C3AED',
    desc: 'OpenType GSUB (Fontemon, Fontleak) — string-rewriting state machines with no general loops.',
  },
  {
    tier: 'Level 2',
    name: 'Bounded Circuit',
    power: 'Bounded / Unrolled',
    color: '#D97706',
    desc: 'JPEG XL MA Trees & HEIC/HEVC — finite unrolled circuits (even SHA-256!) guaranteed to halt.',
  },
  {
    tier: 'Level 3',
    name: 'Turing-Complete WM',
    power: 'Turing-Complete',
    color: '#4F46E5',
    desc: 'printf (%n), JBIG2, TrueType, DWARF, CSS Rule 110, x86 MMU — full universal computation.',
  },
];
