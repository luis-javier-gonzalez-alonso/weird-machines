import { showToast } from './toast.js';

export async function copyText(text, label = 'Copied to clipboard!') {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
      return;
    } catch {
      // Fall through to legacy textarea copy
    }
  }

  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(label);
  } catch {
    showToast('Copy failed');
  }
  document.body.removeChild(ta);
}
