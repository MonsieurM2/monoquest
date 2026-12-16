// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { elementFromHash } from './dom';

describe('hash sécurisé', () => {
  it('retrouve un élément par son identifiant', () => {
    document.body.innerHTML = `<h2 id="section-1">Titre</h2><p id="sous-titre">Texte</p>`;
    const target = document.getElementById('section-1');
    expect(elementFromHash('#section-1')).toBe(target);
    expect(elementFromHash('#sous-titre')).toBe(document.getElementById('sous-titre'));
  });

  it('refuse les hash invalides sans lever d’exception DOM', () => {
    document.body.innerHTML = `<h2 id="ok">Titre</h2>`;
    expect(() => elementFromHash('#[')).not.toThrow();
    expect(elementFromHash('#[')).toBeNull();
    expect(() => elementFromHash('#a]]b')).not.toThrow();
    expect(elementFromHash('#%E0%A4%A')).toBeNull();
    expect(elementFromHash('#')).toBeNull();
    expect(elementFromHash('')).toBeNull();
    expect(elementFromHash('section')).toBeNull();
  });

  it('accepte un identifiant encodé', () => {
    document.body.innerHTML = `<h2 id="étape-1">Étape</h2>`;
    expect(elementFromHash('#%C3%A9tape-1')).toBe(document.getElementById('étape-1'));
  });
});
