import { describe, expect, it } from 'vitest';
import { DOTNET_VERSION, MONOGAME_VERSION, VERIFIED_DATE } from './data/version';
import { buildStaticPages } from './prerender';

describe('pré-rendu statique', () => {
  const { pages, notFound, publicPaths } = buildStaticPages();

  it('génère une page complète par URL publique', () => {
    expect(pages).toHaveLength(publicPaths.length);
    expect(pages.map((page) => page.path)).toEqual(publicPaths);
    for (const page of pages) {
      expect(page.meta.canonical, page.path ?? '').not.toBeNull();
      expect(page.meta.robots, page.path ?? '').toBe('index,follow');
      expect(page.html).toContain('<header class="site-header"');
      expect(page.html).toContain('<main id="contenu" tabindex="-1">');
      expect(page.html).toContain('<footer class="site-footer"');
      expect(page.html).toContain('data-route-announcer');
      expect(page.html.match(/<h1[\s>]/g)?.length, page.path ?? '').toBe(1);
    }
  });

  it('pré-rend le contenu réel des pages et des chapitres', () => {
    const home = pages.find((page) => page.path === '/');
    expect(home?.html).toContain('Apprends le C#');
    expect(home?.html).toContain('25');
    expect(home?.html).toContain('Tutoriel MonoGame adapté');
    expect(home?.html).toContain(`MonoGame ${MONOGAME_VERSION}`);
    expect(home?.html).toContain(`Vérifié pour MonoGame ${MONOGAME_VERSION}`);
    expect(home?.html).toContain(`${MONOGAME_VERSION} ·<br />${VERIFIED_DATE}`);
    expect(home?.html).toContain(`.NET ${DOTNET_VERSION}`);

    const lesson = pages.find((page) => page.path === '/cours/sauvegarde/');
    expect(lesson?.meta.title).toBe('Sauvegarder la progression du joueur — MonoQuest');
    expect(lesson?.html).toContain('Sauvegarder la progression du joueur');
    expect(lesson?.html).toContain('data-quiz');
    expect(lesson?.html).toContain('data-quiz-start');
    expect(lesson?.html).toContain('Prêt à te tester ?');
    expect(lesson?.html).not.toContain('Pas encore commencé');

    const glossary = pages.find((page) => page.path === '/glossaire/');
    expect(glossary?.html).toContain('Glossaire, FAQ et erreurs fréquentes');

    const credits = pages.find((page) => page.path === '/credits/');
    expect(credits?.meta.title).toBe('Crédits et licence — MonoQuest');
    expect(credits?.html).toContain('MonoGame Foundation');
    expect(credits?.html).toContain('CC BY-SA 4.0');
    expect(credits?.html).toContain('Ms-PL');
    expect(credits?.html).toContain('LICENSE');
  });

  it('prépare une page 404 en noindex avec recherche et chapitres suggérés', () => {
    expect(notFound.path).toBeNull();
    expect(notFound.meta.robots).toBe('noindex,follow');
    expect(notFound.meta.canonical).toBeNull();
    expect(notFound.meta.jsonLd).toBeNull();
    expect(notFound.html).toContain('Ce slime s’est perdu dans le donjon.');
    expect(notFound.html).toContain('data-search-open');
    expect(notFound.html).toContain('notfound-suggestions');
    expect(notFound.html).toContain('href="/cours/monogame"');
    expect(notFound.html).toContain('href="/cours/installation"');
  });

  it('inclut le sommaire explicite, la région de résultat et les tableaux accessibles', () => {
    const lesson = pages.find((page) => page.path === '/cours/sauvegarde/');
    expect(lesson?.html).toContain('id="rail-heading">Sommaire du cours</h2>');
    expect(lesson?.html).toContain('aria-labelledby="rail-heading"');
    expect(lesson?.html).toContain('data-toc-toggle');
    expect(lesson?.html).toContain('Liste des chapitres');
    expect(lesson?.html).toContain('aria-controls="course-rail"');
    expect(lesson?.html).toContain(
      'class="lesson-aside" id="lesson-aside" data-toc-aside aria-labelledby="toc-heading"',
    );
    expect(lesson?.html).toContain('data-toc-view');
    expect(lesson?.html).toContain('data-course-rail');
    expect(lesson?.html).toContain('<nav class="rail-nav" aria-labelledby="rail-heading">');
    expect(lesson?.html).toContain('aria-current="page"');
    expect(lesson?.html).toContain('data-quiz-live');
    const withTable = pages.find((page) => page.html.includes('class="table-wrap"'));
    expect(withTable?.html).toMatch(/class="table-wrap" tabindex="0" role="region"/);
  });
});
