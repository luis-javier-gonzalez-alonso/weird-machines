export function initPrintfGuide({ onLaunchPrintfLab }) {
  const modal = document.getElementById('printfGuideModal');
  const closeBtn = document.getElementById('btnClosePrintfGuide');
  const tabs = document.querySelectorAll('#guideTabs .guide-tab');
  const panes = document.querySelectorAll('#printfGuideModal .guide-pane');

  function open() {
    if (!modal) return;
    modal.classList.add('open');
  }

  function close() {
    if (!modal) return;
    modal.classList.remove('open');
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panes.forEach((p) => p.classList.toggle('active', p.id === tab.dataset.pane));
    });
  });

  if (closeBtn) closeBtn.addEventListener('click', close);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
  });

  const jumpBtn = document.getElementById('btnJumpPrintfLab');
  if (jumpBtn) {
    jumpBtn.addEventListener('click', () => {
      close();
      onLaunchPrintfLab();
    });
  }

  return { open, close };
}
