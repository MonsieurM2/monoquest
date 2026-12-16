// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { applyContrastMode, getContrastMode, initContrastPreference, toggleContrastMode } from './preferences';

afterEach(() => {
  delete document.documentElement.dataset.contrast;
  document.body.innerHTML = '';
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('préférence de contraste', () => {
  it('est normale par défaut', () => {
    expect(getContrastMode()).toBe('normal');
    applyContrastMode();
    expect(document.documentElement.dataset.contrast).toBeUndefined();
  });

  it('bascule en contraste élevé, met à jour le bouton et persiste', () => {
    document.body.innerHTML = `<button type="button" data-contrast-toggle aria-pressed="false"><span data-contrast-label>Contraste élevé</span></button>`;
    const button = document.querySelector<HTMLButtonElement>('[data-contrast-toggle]')!;
    const label = document.querySelector<HTMLElement>('[data-contrast-label]')!;

    expect(toggleContrastMode()).toBe('high');
    expect(document.documentElement.dataset.contrast).toBe('high');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(label.textContent).toBe('Contraste normal');

    initContrastPreference();
    expect(document.documentElement.dataset.contrast).toBe('high');

    expect(toggleContrastMode()).toBe('normal');
    expect(document.documentElement.dataset.contrast).toBeUndefined();
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(label.textContent).toBe('Contraste élevé');
    expect(localStorage.getItem('monoquest.contrast.v1')).toBeNull();
  });

  it('tolère un stockage localStorage qui lève une exception', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(getContrastMode()).toBe('normal');
    expect(() => toggleContrastMode()).not.toThrow();
    expect(document.documentElement.dataset.contrast).toBe('high');
  });
});
