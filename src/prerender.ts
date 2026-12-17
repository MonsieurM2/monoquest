// Rend chaque page en HTML complet au moment du build.
// Le navigateur reçoit ainsi un contenu et des métadonnées SEO sans attendre
// l'exécution du JavaScript, puis prend le relais pour l'interactivité.
import { renderCourse } from './components/course';
import { renderCredits } from './components/credits';
import { renderCsharp } from './components/csharp';
import { renderExam } from './components/exam';
import { renderGlossary } from './components/glossary';
import { renderHome } from './components/home';
import { renderApp } from './components/layout';
import { renderLesson } from './components/lesson';
import { renderNotFound } from './components/notfound';
import { renderResources } from './components/resources';
import { renderRevision } from './components/revision';
import { getAllLesson } from './data/all';
import { SITE_URL } from './data/site';
import { validateContent } from './data/validate';
import { getPrerenderRoutes, getPublicPaths, getRouteMeta, getRoutePath, type RouteMeta } from './lib/meta';
import type { Route } from './router';

export interface StaticPage {
  path: string | null;
  meta: RouteMeta;
  html: string;
}

function renderView(route: Route): string {
  switch (route.name) {
    case 'home':
      return renderHome();
    case 'course':
      return renderCourse();
    case 'csharp':
      return renderCsharp();
    case 'exam':
      return renderExam();
    case 'resources':
      return renderResources();
    case 'revision':
      return renderRevision();
    case 'glossary':
      return renderGlossary();
    case 'credits':
      return renderCredits();
    case 'lesson': {
      const lesson = getAllLesson(route.slug);
      return lesson ? renderLesson(lesson) : renderNotFound();
    }
    case 'notfound':
      return renderNotFound();
  }
}

function renderStaticPage(route: Route): string {
  const viewHtml = renderView(route);
  const shell = renderApp(route);
  const marker = '<main id="contenu" tabindex="-1"></main>';
  if (!shell.includes(marker)) throw new Error('Gabarit de page sans conteneur #contenu');
  return shell.replace(marker, `<main id="contenu" tabindex="-1">${viewHtml}</main>`);
}

export function buildStaticPages(): {
  pages: StaticPage[];
  notFound: StaticPage;
  publicPaths: string[];
  siteUrl: string;
} {
  const schemaErrors = validateContent();
  if (schemaErrors.length > 0) {
    throw new Error(`Contenu invalide :\n- ${schemaErrors.join('\n- ')}`);
  }

  const pages: StaticPage[] = getPrerenderRoutes().map((route) => ({
    path: getRoutePath(route),
    meta: getRouteMeta(route),
    html: renderStaticPage(route),
  }));

  const notFoundRoute: Route = { name: 'notfound', path: '/404' };
  const notFound: StaticPage = {
    path: null,
    meta: getRouteMeta(notFoundRoute),
    html: renderStaticPage(notFoundRoute),
  };

  return { pages, notFound, publicPaths: getPublicPaths(), siteUrl: SITE_URL };
}
