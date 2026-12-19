export function initPrintfGuide({ onLaunchPrintfLab }) {
  const tabs = document.querySelectorAll('#guideTabs .guide-tab');
  const panes = document.querySelectorAll('#printf-guide .guide-pane');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.toggle('active', t === tab));
      panes.forEach((p) => p.classList.toggle('active', p.id === tab.dataset.pane));
    });
  });

  document.getElementById('btnJumpPrintfLab').addEventListener('click', () => {
    onLaunchPrintfLab();
  });
}
