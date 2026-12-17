import { describe, expect, it } from 'vitest';
import { SITE_URL } from '../data/site';
import { getPrerenderRoutes, getPublicPaths, getRouteMeta, getRoutePath } from './meta';

describe('métadonnées SEO', () => {
  it('décrit l’accueil et le parcours avec une URL canonique', () => {
    const home = getRouteMeta({ name: 'home' });
    expect(home.title).toContain('MonoQuest');
    expect(home.canonical).toBe(`${SITE_URL}/`);
    expect(home.robots).toBe('index,follow');
    expect(home.description).toContain('25 chapitres');

    const course = getRouteMeta({ name: 'course' });
    expect(course.canonical).toBe(`${SITE_URL}/parcours/`);
    expect(course.description).toContain('25 chapitres');
  });

  it('utilise le titre et la description du chapitre', () => {
    const meta = getRouteMeta({ name: 'lesson', slug: 'sauvegarde' });
    expect(meta.title).toBe('Sauvegarder la progression du joueur — MonoQuest');
    expect(meta.canonical).toBe(`${SITE_URL}/cours/sauvegarde/`);
    expect(meta.type).toBe('article');
    expect(meta.robots).toBe('index,follow');
  });

  it('fournit une image Open Graph par chapitre et le JSON-LD adapté', () => {
    const lesson = getRouteMeta({ name: 'lesson', slug: 'sauvegarde' });
    expect(lesson.image).toBe(`${SITE_URL}/og/sauvegarde.png`);
    expect(lesson.imageWidth).toBe(1200);
    expect(lesson.imageHeight).toBe(630);
    expect(lesson.imageAlt).toContain('Sauvegarder la progression du joueur');
    expect(lesson.jsonLd?.['@type']).toBe('LearningResource');

    const home = getRouteMeta({ name: 'home' });
    expect(JSON.stringify(home.jsonLd)).toContain('"Course"');
    const exam = getRouteMeta({ name: 'exam' });
    expect(exam.jsonLd?.['@type']).toBe('Quiz');
    expect(getRouteMeta({ name: 'notfound', path: '/x' }).jsonLd).toBeNull();
  });

  it('marque les pages inconnues en noindex sans canonical', () => {
    for (const meta of [
      getRouteMeta({ name: 'notfound', path: '/x' }),
      getRouteMeta({ name: 'lesson', slug: 'inconnu' }),
    ]) {
      expect(meta.robots).toBe('noindex,follow');
      expect(meta.canonical).toBeNull();
      expect(meta.title).toContain('introuvable');
    }
  });

  it('décrit la page de crédits et de licence', () => {
    const meta = getRouteMeta({ name: 'credits' });
    expect(meta.title).toBe('Crédits et licence — MonoQuest');
    expect(meta.canonical).toBe(`${SITE_URL}/credits/`);
    expect(meta.robots).toBe('index,follow');
    expect(meta.description).toContain('Ms-PL');
    expect(meta.description).toContain('CC BY-SA 4.0');
  });

  it('liste toutes les URLs publiques avec un slash final', () => {
    const paths = getPublicPaths();
    expect(paths).toHaveLength(33);
    expect(new Set(paths).size).toBe(paths.length);
    expect(paths.every((path) => path.startsWith('/') && path.endsWith('/'))).toBe(true);
    expect(paths).toContain('/cours/sauvegarde/');
    expect(paths).toContain('/glossaire/');
    expect(paths).toContain('/credits/');

    const routes = getPrerenderRoutes();
    expect(routes).toHaveLength(paths.length);
    expect(routes.map((route) => getRoutePath(route))).toEqual(paths);
  });
});
