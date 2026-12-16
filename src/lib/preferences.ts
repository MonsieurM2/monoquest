const CONTRAST_KEY = 'monoquest.contrast.v1';

export type ContrastMode = 'normal' | 'high';

function readPreference(): ContrastMode {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(CONTRAST_KEY) === 'high' ? 'high' : 'normal';
  } catch {
    return 'normal';
  }
}

function writePreference(mode: ContrastMode): void {
  try {
    if (typeof localStorage !== 'undefined') {
      if (mode === 'high') localStorage.setItem(CONTRAST_KEY, 'high');
      else localStorage.removeItem(CONTRAST_KEY);
    }
  } catch {
    // Stockage indisponible : le mode reste actif jusqu'au rechargement.
  }
}

export function getContrastMode(): ContrastMode {
  return readPreference();
}

export function applyContrastMode(mode: ContrastMode = readPreference()): void {
  if (typeof document === 'undefined') return;
  if (mode === 'high') document.documentElement.dataset.contrast = 'high';
  else delete document.documentElement.dataset.contrast;
  document.querySelectorAll<HTMLButtonElement>('[data-contrast-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(mode === 'high'));
    const label = button.querySelector('[data-contrast-label]');
    if (label) label.textContent = mode === 'high' ? 'Contraste normal' : 'Contraste élevé';
  });
}

export function toggleContrastMode(): ContrastMode {
  const next: ContrastMode = readPreference() === 'high' ? 'normal' : 'high';
  writePreference(next);
  applyContrastMode(next);
  return next;
}

export function initContrastPreference(): void {
  applyContrastMode();
}
