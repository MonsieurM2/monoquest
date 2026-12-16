import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import './styles/base.css';
import './styles/pages.css';
import './styles/lesson.css';
import './styles/refresh.css';

import { renderCourse, setupCourse } from './components/course';
import { renderCsharp, setupCsharp } from './components/csharp';
import { renderExam, setupExam } from './components/exam';
import { renderGlossary } from './components/glossary';
import { renderHome } from './components/home';
import { renderApp, renderFooter, updateHeader } from './components/layout';
import { renderLesson, setupLesson } from './components/lesson';
import { renderNotFound } from './components/notfound';
import { renderResources } from './components/resources';
import { renderRevision } from './components/revision';
import { renderSearch, setupSearch } from './components/search';
import { getLesson, lessons } from './data';
import { MONOGAME_VERSION } from './data/site';
import { fixInternalUrls, initLinks, parseRoute, type Route } from './router';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('Missing #app element');

let cleanup: (() => void) | null = null;
let currentRoute: Route = parseRoute();

app.innerHTML = `${renderApp(currentRoute)}${renderSearch()}`;

const viewElement = document.querySelector<HTMLElement>('#contenu');
if (!viewElement) throw new Error('Missing #contenu element');
const view: HTMLElement = viewElement;

function setMeta(description: string): void {
  document.querySelector('meta[name="description"]')?.setAttribute('content', description);
}

function renderRoute(): void {
  cleanup?.();
  cleanup = null;

  currentRoute = parseRoute();
  const route = currentRoute;

  let title = 'MonoQuest — Apprendre le C# et MonoGame en créant un jeu';
  let description = `Apprends le C# et MonoGame en construisant Dungeon Slime, un jeu 2D complet. Cours en français, quiz et exercices, vérifié pour MonoGame ${MONOGAME_VERSION}.`;

  switch (route.name) {
    case 'home': {
      view.innerHTML = renderHome();
      break;
    }
    case 'course': {
      view.innerHTML = renderCourse();
      cleanup = setupCourse();
      title = 'Le parcours complet — MonoQuest';
      description = `${lessons.length} chapitres pour apprendre MonoGame et le C# en construisant un jeu 2D complet, avec quiz, exercices et fiches de révision.`;
      break;
    }
    case 'lesson': {
      const lesson = getLesson(route.slug);
      if (!lesson) {
        view.innerHTML = renderNotFound();
        title = 'Chapitre introuvable — MonoQuest';
        break;
      }
      view.innerHTML = renderLesson(lesson);
      cleanup = setupLesson(lesson);
      title = `${lesson.title} — MonoQuest`;
      description = lesson.description;
      break;
    }
    case 'csharp': {
      view.innerHTML = renderCsharp();
      cleanup = setupCsharp();
      title = 'Les bases de C# indispensables — MonoQuest';
      description =
        'Un guide express du C# nécessaire pour suivre le parcours MonoGame : types, classes, propriétés, héritage, collections et nullabilité.';
      break;
    }
    case 'exam': {
      view.innerHTML = renderExam();
      cleanup = setupExam();
      title = 'Quiz final — MonoQuest';
      description = '20 questions pour vérifier ta maîtrise des concepts du parcours MonoGame.';
      break;
    }
    case 'resources': {
      view.innerHTML = renderResources();
      title = 'Ressources — MonoQuest';
      description =
        'Documentation MonoGame, outils, assets libres, communautés et ressources pour continuer après le parcours.';
      break;
    }
    case 'revision': {
      view.innerHTML = renderRevision();
      title = 'Fiches de révision — MonoQuest';
      description =
        'Parcours express, points clés par module, architecture finale et quiz à revoir pour réviser MonoGame avant le quiz final.';
      break;
    }
    case 'glossary': {
      view.innerHTML = renderGlossary();
      title = 'Glossaire et FAQ — MonoQuest';
      description =
        'Glossaire du vocabulaire MonoGame et C#, questions fréquentes et erreurs courantes avec leur correction.';
      break;
    }
    case 'notfound': {
      view.innerHTML = renderNotFound();
      title = 'Page introuvable — MonoQuest';
      break;
    }
  }

  document.title = title;
  setMeta(description);
  updateHeader(route);
  fixInternalUrls(document.body);

  document.body.classList.remove('menu-open');
  document.querySelector<HTMLButtonElement>('[data-menu-toggle]')?.setAttribute('aria-expanded', 'false');
  document.querySelector<HTMLElement>('.mobile-nav')?.setAttribute('hidden', '');

  if (window.location.hash) {
    const target = document.querySelector(window.location.hash);
    if (target) {
      window.requestAnimationFrame(() => target.scrollIntoView({ block: 'start' }));
    }
  } else {
    // `instant` court-circuite le scroll-behavior: smooth du document, sinon la
    // nouvelle page s'affiche avant que le retour en haut ne soit terminé.
    window.scrollTo({ top: 0, behavior: 'instant' });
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

  const closeMenu = (): void => {
    mobileNav?.setAttribute('hidden', '');
    toggle?.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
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
  });

  mobileNav?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeMenu();
  });

  setupSearch();

  document.addEventListener('click', async (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-copy]');
    if (!button) return;
    const block = button.closest('.code-block');
    const code = block?.querySelector('code')?.textContent ?? '';
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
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
    button.classList.add('is-copied');
    window.setTimeout(() => {
      if (label) label.textContent = original;
      button.classList.remove('is-copied');
    }, 1600);
  });

  // Exercices interactifs « remettre dans l’ordre ».
  document.addEventListener('click', (event) => {
    const target = event.target as Element;
    const block = target.closest<HTMLElement>('[data-order]');
    if (!block) return;

    const list = block.querySelector<HTMLElement>('.order-list');
    const feedback = block.querySelector<HTMLElement>('[data-order-feedback]');
    if (!list) return;

    const showFeedback = (message: string, state: 'correct' | 'wrong' | null): void => {
      if (!feedback) return;
      feedback.hidden = message.length === 0;
      feedback.textContent = message;
      feedback.classList.toggle('is-correct', state === 'correct');
      feedback.classList.toggle('is-wrong', state === 'wrong');
    };

    const syncButtons = (): void => {
      const rows = Array.from(list.querySelectorAll<HTMLElement>('.order-row'));
      rows.forEach((item, index) => {
        const up = item.querySelector<HTMLButtonElement>('[data-order-up]');
        const down = item.querySelector<HTMLButtonElement>('[data-order-down]');
        if (up) up.disabled = index === 0;
        if (down) down.disabled = index === rows.length - 1;
      });
    };

    const row = target.closest<HTMLElement>('.order-row');

    if (target.closest('[data-order-up]') && row) {
      const previous = row.previousElementSibling;
      if (!previous) return;
      list.insertBefore(row, previous);
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
      return;
    }

    if (target.closest('[data-order-down]') && row) {
      const next = row.nextElementSibling;
      if (!next) return;
      list.insertBefore(next, row);
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
      return;
    }

    if (target.closest('[data-order-check]')) {
      const rows = Array.from(list.querySelectorAll<HTMLElement>('.order-row'));
      const current = rows.map((item) => Number(item.dataset.orderRow));
      const correct = current.every((value, index) => value === index);
      block.classList.toggle('is-solved', correct);
      showFeedback(
        correct
          ? 'Bravo, l’ordre est correct.'
          : 'Pas encore : replace les étapes dans le bon ordre, puis vérifie à nouveau.',
        correct ? 'correct' : 'wrong',
      );
      return;
    }

    if (target.closest('[data-order-reset]')) {
      const initial = (block.dataset.orderInitial ?? '').split(',').map(Number);
      const rows = new Map(
        Array.from(list.querySelectorAll<HTMLElement>('.order-row')).map((item) => [Number(item.dataset.orderRow), item]),
      );
      initial.forEach((index) => {
        const item = rows.get(index);
        if (item) list.appendChild(item);
      });
      syncButtons();
      block.classList.remove('is-solved');
      showFeedback('', null);
    }
  });
}

initLinks();
setupChrome();
renderRoute();

window.addEventListener('route:change', renderRoute);
window.addEventListener('popstate', renderRoute);
window.addEventListener('app:refresh', renderRoute);
window.addEventListener('progress:change', () => updateHeader(currentRoute));

window.addEventListener('hashchange', () => {
  const target = document.querySelector(window.location.hash);
  target?.scrollIntoView({ block: 'start' });
});

// Ensure the footer is present even if a renderer replaces #contenu early.
if (!document.querySelector('.site-footer')) {
  app.insertAdjacentHTML('beforeend', renderFooter());
}
