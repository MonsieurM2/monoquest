import { getLessonMeta, lessonSlugs, lessons, totalExercises, totalQuizQuestions } from '../data';
import { SITE_URL } from '../data/site';
import { MONOGAME_VERSION } from '../data/version';
import type { Route } from '../router';

export interface RouteMeta {
  title: string;
  description: string;
  canonical: string | null;
  robots: string;
  type: 'website' | 'article';
  image: string;
  imageWidth: number;
  imageHeight: number;
  imageAlt: string;
  jsonLd: Record<string, unknown> | null;
}

export const HOME_TITLE = 'MonoQuest — Apprendre le C# et MonoGame en créant un jeu';
export const HOME_DESCRIPTION = `Apprends le C# et MonoGame en construisant Dungeon Slime : ${lessons.length} chapitres en français, ${totalQuizQuestions} questions de quiz et ${totalExercises} exercices. Vérifié pour MonoGame ${MONOGAME_VERSION}.`;

const DEFAULT_IMAGE = {
  image: `${SITE_URL}/images/dungeon-slime-title.png`,
  imageWidth: 1284,
  imageHeight: 767,
  imageAlt: "L'écran-titre du jeu Dungeon Slime construit dans le parcours.",
};

const COURSE_NAME = 'Apprendre le C# et MonoGame en créant Dungeon Slime';
const COURSE_URL = `${SITE_URL}/`;

function courseNode(): Record<string, unknown> {
  return {
    '@type': 'Course',
    '@id': `${SITE_URL}/#cours`,
    name: COURSE_NAME,
    description: `Parcours guidé de ${lessons.length} chapitres pour apprendre le C# et MonoGame en construisant un jeu 2D complet, avec quiz, exercices et fiches de révision.`,
    url: COURSE_URL,
    inLanguage: 'fr',
    isAccessibleForFree: true,
    teaches: ['C#', 'MonoGame', 'Développement de jeux 2D'],
    provider: { '@type': 'Organization', name: 'MonoQuest', url: COURSE_URL },
    isBasedOn: 'https://docs.monogame.net/articles/tutorials/building_2d_games/index.html',
  };
}

function websiteNode(): Record<string, unknown> {
  return {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: COURSE_URL,
    name: 'MonoQuest',
    description: 'Cours en français pour apprendre le C# et MonoGame en construisant Dungeon Slime, un jeu 2D complet.',
    inLanguage: 'fr',
  };
}

function webpageGraph(name: string, description: string, url: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url,
    inLanguage: 'fr',
    isPartOf: { '@type': 'WebSite', name: 'MonoQuest', url: COURSE_URL },
  };
}

export function getRoutePath(route: Route): string | null {
  switch (route.name) {
    case 'home':
      return '/';
    case 'course':
      return '/parcours/';
    case 'csharp':
      return '/bases-csharp/';
    case 'exam':
      return '/quiz-final/';
    case 'resources':
      return '/ressources/';
    case 'revision':
      return '/revision/';
    case 'glossary':
      return '/glossaire/';
    case 'credits':
      return '/credits/';
    case 'lesson':
      return `/cours/${route.slug}/`;
    case 'notfound':
      return null;
  }
}

function absoluteUrl(path: string): string {
  return `${SITE_URL}${path}`;
}

function notFoundMeta(): RouteMeta {
  return {
    title: 'Page introuvable — MonoQuest',
    description: HOME_DESCRIPTION,
    canonical: null,
    robots: 'noindex,follow',
    type: 'website',
    ...DEFAULT_IMAGE,
    jsonLd: null,
  };
}

export function getRouteMeta(route: Route): RouteMeta {
  switch (route.name) {
    case 'home':
      return {
        title: HOME_TITLE,
        description: HOME_DESCRIPTION,
        canonical: absoluteUrl('/'),
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: { '@context': 'https://schema.org', '@graph': [websiteNode(), courseNode()] },
      };
    case 'course': {
      const name = 'Le parcours complet — MonoQuest';
      const description = `${lessons.length} chapitres pour apprendre MonoGame et le C# en construisant un jeu 2D complet, avec quiz, exercices et fiches de révision.`;
      const canonical = absoluteUrl('/parcours/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            courseNode(),
            {
              '@type': 'ItemList',
              name: 'Chapitres du parcours MonoQuest',
              numberOfItems: lessons.length,
              itemListElement: lessons.map((lesson, index) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: lesson.title,
                url: absoluteUrl(`/cours/${lesson.slug}/`),
              })),
            },
          ],
        },
      };
    }
    case 'lesson': {
      const lesson = getLessonMeta(route.slug);
      if (!lesson) return notFoundMeta();
      const description = lesson.description;
      const canonical = absoluteUrl(`/cours/${lesson.slug}/`);
      return {
        title: `${lesson.title} — MonoQuest`,
        description,
        canonical,
        robots: 'index,follow',
        type: 'article',
        image: absoluteUrl(`/og/${lesson.slug}.png`),
        imageWidth: 1200,
        imageHeight: 630,
        imageAlt: `Aperçu du chapitre ${String(lesson.chapter).padStart(2, '0')} : ${lesson.title} — MonoQuest`,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: lesson.title,
          description,
          url: canonical,
          inLanguage: 'fr',
          isAccessibleForFree: true,
          learningResourceType: lesson.quizCount > 0 ? ['Lesson', 'Quiz'] : ['Lesson'],
          educationalLevel: 'Beginner',
          isPartOf: { '@type': 'Course', name: COURSE_NAME, url: COURSE_URL },
          provider: { '@type': 'Organization', name: 'MonoQuest', url: COURSE_URL },
        },
      };
    }
    case 'csharp': {
      const name = 'Les bases de C# indispensables — MonoQuest';
      const description =
        'Un guide express du C# nécessaire pour suivre le parcours MonoGame : types, classes, propriétés, héritage, collections et nullabilité.';
      const canonical = absoluteUrl('/bases-csharp/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'article',
        ...DEFAULT_IMAGE,
        jsonLd: webpageGraph(name, description, canonical),
      };
    }
    case 'exam': {
      const name = 'Quiz final — MonoQuest';
      const description = '20 questions pour vérifier ta maîtrise des concepts du parcours MonoGame.';
      const canonical = absoluteUrl('/quiz-final/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: {
          '@context': 'https://schema.org',
          '@type': 'Quiz',
          name,
          description,
          url: canonical,
          inLanguage: 'fr',
          isAccessibleForFree: true,
          educationalLevel: 'Beginner',
          about: ['C#', 'MonoGame', 'Développement de jeux 2D'],
          isPartOf: { '@type': 'Course', name: COURSE_NAME, url: COURSE_URL },
        },
      };
    }
    case 'resources': {
      const name = 'Ressources — MonoQuest';
      const description =
        'Documentation MonoGame, outils, assets libres, communautés et ressources pour continuer après le parcours.';
      const canonical = absoluteUrl('/ressources/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: webpageGraph(name, description, canonical),
      };
    }
    case 'revision': {
      const name = 'Fiches de révision — MonoQuest';
      const description =
        'Parcours express, points clés par module, architecture finale et quiz à revoir pour réviser MonoGame avant le quiz final.';
      const canonical = absoluteUrl('/revision/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: webpageGraph(name, description, canonical),
      };
    }
    case 'glossary': {
      const name = 'Glossaire et FAQ — MonoQuest';
      const description =
        'Glossaire du vocabulaire MonoGame et C#, questions fréquentes et erreurs courantes avec leur correction.';
      const canonical = absoluteUrl('/glossaire/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: webpageGraph(name, description, canonical),
      };
    }
    case 'credits': {
      const name = 'Crédits et licence — MonoQuest';
      const description =
        'Auteurs, sources et licences de MonoQuest : code et assets MonoGame.Samples sous Ms-PL et MIT, contenus originaux sous CC BY-SA 4.0, code du site sous MIT, marques de la MonoGame Foundation.';
      const canonical = absoluteUrl('/credits/');
      return {
        title: name,
        description,
        canonical,
        robots: 'index,follow',
        type: 'website',
        ...DEFAULT_IMAGE,
        jsonLd: webpageGraph(name, description, canonical),
      };
    }
    case 'notfound':
      return notFoundMeta();
  }
}

// Toutes les URLs publiques, avec slash final, pour le sitemap.
export function getPublicPaths(): string[] {
  return [
    '/',
    '/parcours/',
    '/bases-csharp/',
    '/quiz-final/',
    '/ressources/',
    '/revision/',
    '/glossaire/',
    '/credits/',
    ...lessonSlugs.map((slug) => `/cours/${slug}/`),
  ];
}

export function getPrerenderRoutes(): Route[] {
  return [
    { name: 'home' },
    { name: 'course' },
    { name: 'csharp' },
    { name: 'exam' },
    { name: 'resources' },
    { name: 'revision' },
    { name: 'glossary' },
    { name: 'credits' },
    ...lessonSlugs.map((slug): Route => ({ name: 'lesson', slug })),
  ];
}
