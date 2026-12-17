import { describe, expect, it } from 'vitest';
import { parseRoute, stripBase, withBase } from './router';

describe('routeur', () => {
  it('reconnaît toutes les pages fixes', () => {
    expect(parseRoute('/', '')).toEqual({ name: 'home' });
    expect(parseRoute('/parcours', '')).toEqual({ name: 'course' });
    expect(parseRoute('/bases-csharp/', '')).toEqual({ name: 'csharp' });
    expect(parseRoute('/quiz-final', '')).toEqual({ name: 'exam' });
    expect(parseRoute('/ressources', '')).toEqual({ name: 'resources' });
    expect(parseRoute('/revision', '')).toEqual({ name: 'revision' });
    expect(parseRoute('/glossaire', '')).toEqual({ name: 'glossary' });
    expect(parseRoute('/credits', '')).toEqual({ name: 'credits' });
    expect(parseRoute('/monoquest/credits/', '/monoquest')).toEqual({ name: 'credits' });
  });

  it('reconnaît les chapitres et les URLs inconnues', () => {
    expect(parseRoute('/cours/monogame', '')).toEqual({ name: 'lesson', slug: 'monogame' });
    expect(parseRoute('/cours/sauvegarde/', '')).toEqual({ name: 'lesson', slug: 'sauvegarde' });
    expect(parseRoute('/cours/inconnu', '')).toEqual({ name: 'lesson', slug: 'inconnu' });
    expect(parseRoute('/n-existe-pas', '')).toEqual({ name: 'notfound', path: '/n-existe-pas' });
    expect(parseRoute('/cours/Majuscule', '')).toEqual({ name: 'notfound', path: '/cours/Majuscule' });
  });

  it('retire et ajoute le sous-dossier GitHub Pages', () => {
    expect(stripBase('/monoquest/cours/monogame', '/monoquest')).toBe('/cours/monogame');
    expect(stripBase('/monoquest', '/monoquest')).toBe('/');
    expect(stripBase('/monoquest-extra', '/monoquest')).toBe('/monoquest-extra');
    expect(stripBase('/', '')).toBe('/');
    expect(parseRoute('/monoquest/revision/', '/monoquest')).toEqual({ name: 'revision' });

    expect(withBase('/parcours', '/monoquest')).toBe('/monoquest/parcours');
    expect(withBase('/', '/monoquest')).toBe('/monoquest/');
    expect(withBase('/monoquest/parcours', '/monoquest')).toBe('/monoquest/parcours');
    expect(withBase('https://example.com', '/monoquest')).toBe('https://example.com');
    expect(withBase('//cdn.example.com/x', '/monoquest')).toBe('//cdn.example.com/x');
    expect(withBase('/parcours', '')).toBe('/parcours');
  });
});
