import './styles/site.css';

import { renderHome } from './components/home';
import { renderApp, updateHeader } from './components/layout';
import { getLessonMeta, loadLesson } from './data';
import { applyRouteMeta } from './lib/document-meta';
import { elementFromHash, slimeMark } from './lib/dom';
import { setupOrderExercises } from './lib/order';
import { isMacPlatform } from './lib/platform';
import { initContrastPreference, toggleContrastMode } from './lib/preferences';
import { fixInternalUrls, initLinks, parseRoute, type Route, withBase } from './router';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app element');

let cleanup: (() => void) | null = null;
let currentRoute: Route = parseRoute();
let renderSequence = 0;
let hasRendered = false;
let transitionTimer: number | undefined;

// En production, la coquille et le contenu de la page sont déjà pré-rendus.
// On les conserve jusqu'à ce que le rendu client soit prêt.
if (!app.querySelector('#contenu')) {
  try {
    app.innerHTML = renderApp(currentRoute);
  } catch (error) {
    console.error('App shell failed to render', error);
    app.innerHTML = `<main id="contenu" tabindex="-1"><section class="notfound"><div class="container notfound-inner"><div class="notfound-slime">${slimeMark(
      96,
    )}</div><p class="eyebrow">Erreur de rendu</p><h1>Le site n’a pas pu démarrer.</h1><p>Recharge la page pour réessayer.</p><div class="notfound-actions"><button class="btn btn-primary" type="button" data-retry-page>Réessayer</button></div></div></section></main>`;
  }
}

initContrastPreference();

const viewElement = document.querySelector<HTMLElement>('#contenu');
if (!viewElement) throw new Error('Missing #contenu element');
const view: HTMLElement = viewElement;
const routeAnnouncer = document.querySelector<HTMLElement>('[data-route-announcer]');

let searchModule: Promise<typeof import('./components/search')> | null = null;
function loadSearchModule(): Promise<typeof import('./components/search')> {
  if (!searchModule) {
    searchModule = import('./components/search').catch((error: unknown) => {
      // Un échec réseau ne doit pas condamner les tentatives suivantes.
      searchModule = null;
      throw error;
    });
  }
  return searchModule;
}

let toastTimer: number | undefined;
function showToast(message: string): void {
  const toast = document.querySelector<HTMLElement>('#toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
}

async function openSearch(): Promise<void> {
  try {
    const module = await loadSearchModule();
    await module.openSearch();
  } catch (error) {
    console.error('Search failed to load', error);
    showToast('La recherche n’a pas pu se charger. Réessaie dans un instant.');
  }
}

function normalizeRoute(): Route {
  const route = parseRoute();
  if (route.name === 'lesson' && !getLessonMeta(route.slug)) {
    return { name: 'notfound', path: route.slug };
  }
  return route;
}

function renderLoadError(): string {
  return `<section class="notfound">
    <div class="container notfound-inner">
      <div class="notfound-slime">${slimeMark(96)}</div>
      <p class="eyebrow">Erreur de chargement</p>
      <h1>Cette page n’a pas pu être chargée.</h1>
      <p>Vérifie ta connexion, puis réessaie. Le reste du cours reste accessible depuis le parcours.</p>
      <div class="notfound-actions">
        <button class="btn btn-primary" type="button" data-retry-page>Réessayer</button>
        <a class="btn btn-ghost" href="/parcours" data-link>Voir le parcours</a>
      </div>
    </div>
  </section>`;
}

interface ViewResult {
  html: string;
  setup?: () => () => void;
}

async function buildView(route: Route): Promise<ViewResult> {
  switch (route.name) {
    case 'home':
      return { html: renderHome() };
    case 'course': {
      const module = await import('./components/course');
      return { html: module.renderCourse(), setup: module.setupCourse };
    }
    case 'lesson': {
      const lesson = await loadLesson(route.slug);
      if (!lesson) {
        const module = await import('./components/notfound');
        return { html: module.renderNotFound() };
      }
      const module = await import('./components/lesson');
      return { html: module.renderLesson(lesson), setup: () => module.setupLesson(lesson) };
    }
    case 'csharp': {
      const module = await import('./components/csharp');
      return { html: module.renderCsharp(), setup: module.setupCsharp };
    }
    case 'exam': {
      const module = await import('./components/exam');
      return { html: module.renderExam(), setup: module.setupExam };
    }
    case 'resources': {
      const module = await import('./components/resources');
      return { html: module.renderResources() };
    }
    case 'revision': {
      const module = await import('./components/revision');
      return { html: module.renderRevision() };
    }
    case 'glossary': {
      const module = await import('./components/glossary');
      return { html: module.renderGlossary() };
    }
    case 'credits': {
      const module = await import('./components/credits');
      return { html: module.renderCredits() };
    }
    case 'notfound': {
      const module = await import('./components/notfound');
      return { html: module.renderNotFound() };
    }
  }
}

function focusNewPage(): void {
  const heading = view.querySelector<HTMLElement>('h1');
  const target = heading ?? view;
  if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  target.focus({ preventScroll: true });
  if (routeAnnouncer) routeAnnouncer.textContent = document.title;
}

// Signale les liens ouverts dans un nouvel onglet aux lecteurs d'écran.
function markExternalLinks(root: ParentNode): void {
  root.querySelectorAll<HTMLAnchorElement>('a[target="_blank"]').forEach((anchor) => {
    if (anchor.dataset.externalMarked) return;
    anchor.dataset.externalMarked = 'true';
    const suffix = document.createElement('span');
    suffix.className = 'sr-only';
    suffix.textContent = ' (nouvel onglet)';
    anchor.append(suffix);
  });
}

// Transition discrète entre deux pages ; ignorée si l’utilisateur préfère réduire les animations.
function playPageTransition(): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  view.classList.remove('is-entering');
  // Force un reflow pour rejouer l’animation d’une route à l’autre.
  void view.offsetWidth;
  view.classList.add('is-entering');
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(() => view.classList.remove('is-entering'), 280);
}

async function renderRoute(): Promise<void> {
  const sequence = ++renderSequence;
  window.clearTimeout(transitionTimer);
  view.classList.remove('is-entering');
  // Marqueur prêt pour les tests : posé une fois le HTML et ses écouteurs en place.
  delete view.dataset.routeReady;
  cleanup?.();
  cleanup = null;

  const route = normalizeRoute();
  currentRoute = route;
  const isFirstRender = !hasRendered;
  hasRendered = true;

  applyRouteMeta(route);
  updateHeader(route);

  let result: ViewResult;
  try {
    result = await buildView(route);
  } catch (error) {
    console.error('Route failed to load', error);
    if (sequence !== renderSequence) return;
    view.innerHTML = renderLoadError();
    fixInternalUrls(view);
    if (!isFirstRender) focusNewPage();
    return;
  }
  if (sequence !== renderSequence) return;

  try {
    view.innerHTML = result.html;
    cleanup = result.setup?.() ?? null;
  } catch (error) {
    console.error('Route failed to render', error);
    cleanup?.();
    cleanup = null;
    if (sequence !== renderSequence) return;
    view.innerHTML = renderLoadError();
    fixInternalUrls(view);
    const heading = view.querySelector<HTMLElement>('h1');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    }
    if (routeAnnouncer) routeAnnouncer.textContent = 'Cette page n’a pas pu être chargée.';
    return;
  }
  applyRouteMeta(route);
  updateHeader(route);
  fixInternalUrls(document.body);
  markExternalLinks(document.body);

  document.body.classList.remove('menu-open');
  const menuToggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  menuToggle?.setAttribute('aria-expanded', 'false');
  menuToggle?.setAttribute('aria-label', 'Ouvrir le menu');
  document.querySelector<HTMLElement>('.mobile-nav')?.setAttribute('hidden', '');

  if (window.location.hash) {
    const target = elementFromHash(window.location.hash);
    if (target) {
      window.requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
  } else {
    // `instant` court-circuite le scroll-behavior: smooth du document, sinon la
    // nouvelle page s'affiche avant que le retour en haut ne soit terminé.
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  view.dataset.routeReady = 'true';

  if (!isFirstRender) {
    playPageTransition();
    focusNewPage();
  }
}

function setupChrome(): void {
  const header = document.querySelector<HTMLElement>('[data-header]');
  const toggle = document.querySelector<HTMLButtonElement>('[data-menu-toggle]');
  const mobileNav = document.querySelector<HTMLElement>('.mobile-nav');

  const onScroll = (): void => {
    header?.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = (restoreFocus = false): void => {
    const wasOpen = mobileNav ? !mobileNav.hasAttribute('hidden') : false;
    mobileNav?.setAttribute('hidden', '');
    toggle?.setAttribute('aria-expanded', 'false');
    toggle?.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('menu-open');
    if (restoreFocus && wasOpen) toggle?.focus();
  };

  toggle?.addEventListener('click', () => {
    const open = mobileNav?.hasAttribute('hidden') ?? false;
    if (open) {
      mobileNav?.removeAttribute('hidden');
      document.body.classList.add('menu-open');
    } else {
      mobileNav?.setAttribute('hidden', '');
      document.body.classList.remove('menu-open');
    }
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
  });

  mobileNav?.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => closeMenu());
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileNav && !mobileNav.hasAttribute('hidden')) {
      closeMenu(true);
    }
  });

  const isMac = isMacPlatform();
  const kbdMod = document.querySelector<HTMLElement>('.kbd-mod');
  if (kbdMod) kbdMod.textContent = isMac ? '⌘' : 'Ctrl';
  const searchTrigger = document.querySelector<HTMLElement>('[data-search-open]');
  if (searchTrigger) {
    searchTrigger.setAttribute('aria-keyshortcuts', isMac ? 'Meta+K' : 'Control+K');
    // Précharge la recherche au survol ou au focus, sans alourdir l'accueil.
    const warmSearch = (): void => {
      void loadSearchModule().catch(() => {
        // L'échec est signalé au clic ; l'import sera retenté à ce moment-là.
      });
    };
    searchTrigger.addEventListener('pointerenter', warmSearch, { once: true });
    searchTrigger.addEventListener('focus', warmSearch, { once: true });
  }

  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'k' && (event.ctrlKey || event.metaKey) && !event.altKey) {
      event.preventDefault();
      const dialog = document.querySelector<HTMLDialogElement>('#search-dialog');
      if (dialog?.open) dialog.close();
      else void openSearch();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Element;

    const searchButton = target.closest('[data-search-open]');
    if (searchButton) {
      event.preventDefault();
      void openSearch();
      return;
    }

    const contrastButton = target.closest('[data-contrast-toggle]');
    if (contrastButton) {
      toggleContrastMode();
      return;
    }

    const retryButton = target.closest('[data-retry-page]');
    if (retryButton) {
      void renderRoute();
      return;
    }

    const skipLink = target.closest<HTMLAnchorElement>('.skip-link');
    if (skipLink) {
      event.preventDefault();
      view.focus();
      view.scrollIntoView({ block: 'start' });
      return;
    }

    const button = target.closest<HTMLButtonElement>('[data-copy]');
    if (!button) return;
    const block = button.closest('.code-block');
    const code = block?.querySelector('code')?.textContent ?? '';
    if (!code) return;

    const copyCode = async (): Promise<void> => {
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(code);
        else throw new Error('Clipboard API unavailable');
      } catch {
        const textarea = document.createElement('textarea');
        textarea.value = code;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
      }
      const label = button.querySelector('span');
      const original = label?.textContent ?? 'Copier';
      if (label) label.textContent = 'Copié !';
      button.setAttribute('aria-label', 'Code copié');
      button.classList.add('is-copied');
      window.setTimeout(() => {
        if (label) label.textContent = original;
        button.setAttribute('aria-label', 'Copier le code');
        button.classList.remove('is-copied');
      }, 1600);
    };
    void copyCode();
  });

  setupOrderExercises();
}

initLinks();
setupChrome();
void renderRoute();

window.addEventListener('route:change', () => void renderRoute());
window.addEventListener('popstate', () => void renderRoute());
window.addEventListener('app:refresh', () => void renderRoute());
window.addEventListener('progress:change', () => updateHeader(currentRoute));

window.addEventListener('hashchange', () => {
  const target = elementFromHash(window.location.hash);
  target?.scrollIntoView({ block: 'start' });
});

// Service worker facultatif : hors ligne en production, jamais sur localhost
// pour ne pas fausser les tests et le prévisualisation du build.
if (
  import.meta.env.PROD &&
  'serviceWorker' in navigator &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1'
) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(withBase('/sw.js')).catch(() => {
      // Le site reste entièrement fonctionnel sans service worker.
    });
  });
}
