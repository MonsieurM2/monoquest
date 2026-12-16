import { describe, expect, it } from 'vitest';
import { blockText, normalizeSearch, type SearchEntry, searchEntries } from './search';

const entries: SearchEntry[] = [
  {
    title: 'Chapitre 06 · Les sprites',
    description: 'Afficher et déplacer une texture',
    url: '/cours/sprite',
    kind: 'Chapitre',
    meta: 'Les fondations',
    body: 'SpriteBatch dessine le sprite à l’écran',
  },
  {
    title: 'Glossaire et FAQ',
    description: 'Le vocabulaire du cours',
    url: '/glossaire',
    kind: 'Page',
    meta: 'Aide-mémoire',
    body: 'Atlas de textures, sprite, collision',
  },
  {
    title: 'Chapitre 12 · Les collisions',
    description: 'Détecter les contacts entre cercles',
    url: '/cours/collisions',
    kind: 'Chapitre',
    meta: 'Un jeu vivant',
    body: 'Circle et distance',
  },
  {
    title: 'Ressources',
    description: 'Documentation et outils',
    url: '/ressources',
    kind: 'Page',
    meta: 'Liens utiles',
    body: 'MonoGame, Tiled',
  },
];

describe('recherche', () => {
  it('normalise accents et majuscules', () => {
    expect(normalizeSearch('Écran-TITRE déjà')).toBe('ecran-titre deja');
  });

  it('retourne les cinq premières entrées sans requête', () => {
    expect(searchEntries('', entries).map((entry) => entry.url)).toEqual([
      '/cours/sprite',
      '/glossaire',
      '/cours/collisions',
      '/ressources',
    ]);
  });

  it('trouve un terme dans le titre ou le contenu', () => {
    expect(searchEntries('collision', entries).map((entry) => entry.url)).toEqual(['/cours/collisions', '/glossaire']);
    expect(searchEntries('texture', entries).map((entry) => entry.url)).toEqual(['/cours/sprite', '/glossaire']);
    expect(searchEntries('outils', entries).map((entry) => entry.url)).toEqual(['/ressources']);
  });

  it('privilégie les correspondances de titre et exige tous les termes', () => {
    const results = searchEntries('sprite afficher', entries);
    expect(results[0]?.url).toBe('/cours/sprite');
    expect(searchEntries('sprite inexistant', entries)).toEqual([]);
  });

  it('respecte la limite de résultats', () => {
    expect(searchEntries('', entries, 2)).toHaveLength(2);
  });

  it('extrait le texte des blocs, y compris les exercices à ordonner', () => {
    expect(
      blockText([
        { t: 'h2', text: 'Titre' },
        { t: 'p', html: '<strong>Texte</strong> utile' },
        { t: 'order', title: 'Ordre', items: ['Un', '<code>Deux</code>'] },
      ]),
    ).toContain('Titre');
    expect(blockText([{ t: 'order', title: 'Ordre', items: ['Un', '<code>Deux</code>'] }])).toContain('Deux');
  });
});
