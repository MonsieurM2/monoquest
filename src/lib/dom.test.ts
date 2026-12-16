import { describe, expect, it } from 'vitest';
import { escapeHtml, formatMinutes, slugify } from './dom';

describe('utilitaires DOM', () => {
  it('échappe les caractères HTML dangereux', () => {
    expect(escapeHtml(`<a href="x">L'été & toi</a>`)).toBe('&lt;a href=&quot;x&quot;&gt;L&#39;été &amp; toi&lt;/a&gt;');
  });

  it('génère des ancres stables sans accents', () => {
    expect(slugify('Créer un écran-titre')).toBe('creer-un-ecran-titre');
    expect(slugify('  Déjà vu !  ')).toBe('deja-vu');
    expect(slugify('###')).toBe('');
  });

  it('formate les durées en minutes et en heures', () => {
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(60)).toBe('1 h');
    expect(formatMinutes(90)).toBe('1 h 30');
  });
});
