// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { getAllLesson } from '../data/all';
import type { QuizQuestion } from '../data/types';
import { applyRouteMeta } from '../lib/document-meta';
import { setupOrderExercises } from '../lib/order';
import { isComplete } from '../lib/progress';
import { renderBlocks } from './blocks';
import { renderLesson, setupLesson } from './lesson';
import { renderQuiz, setupQuiz } from './quiz';

const questions: QuizQuestion[] = [
  {
    question: 'Question une ?',
    options: ['Un', 'Deux', 'Trois'],
    correct: 1,
    explanation: 'Deux est la bonne réponse.',
  },
  {
    question: 'Question deux ?',
    options: ['A', 'B'],
    correct: 0,
    explanation: 'A est la bonne réponse.',
  },
];

beforeAll(() => {
  setupOrderExercises();
});

let lessonCleanup: (() => void) | null = null;
const nativeMatchMedia = window.matchMedia?.bind(window);

// jsdom mesure la fenêtre à 1024 px : on fixe le mode desktop ou mobile du bandeau.
function mockViewport(narrow: boolean): void {
  window.matchMedia = ((query: string) =>
    ({
      matches: narrow,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }) as unknown as MediaQueryList) as typeof window.matchMedia;
}

afterEach(() => {
  lessonCleanup?.();
  lessonCleanup = null;
  document.body.innerHTML = '';
  document.head.querySelector('link[rel="canonical"]')?.remove();
  if (nativeMatchMedia) window.matchMedia = nativeMatchMedia;
  localStorage.clear();
});

describe('quiz au clavier', () => {
  it('sélectionne une réponse avec un chiffre, puis la valide avec Entrée', () => {
    document.body.innerHTML = `<div id="quiz">${renderQuiz(questions, 'dom-test')}</div>`;
    const root = document.querySelector<HTMLElement>('#quiz')!;
    setupQuiz(root, questions, 'dom-test');

    const quiz = root.querySelector<HTMLElement>('[data-quiz]')!;
    const start = quiz.querySelector<HTMLButtonElement>('[data-quiz-start]');
    expect(start).not.toBeNull();
    expect(quiz.querySelector('[data-quiz-option]')).toBeNull();
    // Les raccourcis clavier restent inactifs tant que le quiz n’a pas commencé.
    quiz.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true }));
    expect(quiz.querySelector('[data-quiz-option]')).toBeNull();

    start!.click();
    expect(quiz.querySelectorAll('[data-quiz-option]')).toHaveLength(3);
    expect(document.activeElement?.classList.contains('quiz-question')).toBe(true);

    quiz.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true }));

    const selected = quiz.querySelector<HTMLButtonElement>('.quiz-option.is-selected');
    expect(selected).not.toBeNull();
    expect(selected?.dataset.quizOption).toBe('1');
    expect(document.activeElement).toBe(selected);

    selected!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));

    const feedback = quiz.querySelector<HTMLElement>('[data-quiz-feedback]')!;
    expect(feedback.hidden).toBe(false);
    expect(feedback.textContent).toContain('Bonne réponse.');
    expect(quiz.querySelectorAll<HTMLButtonElement>('[data-quiz-option]')[1]!.disabled).toBe(true);

    const action = quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!;
    expect(action.textContent).toContain('Question suivante');
    expect(document.activeElement).toBe(action);
  });
});

describe('bandeau gauche fusionné', () => {
  it('garde le sommaire du chapitre et ouvre la liste des chapitres dans un panneau', () => {
    mockViewport(false);
    const lesson = getAllLesson('sauvegarde')!;
    document.body.innerHTML = renderLesson(lesson);
    lessonCleanup = setupLesson(lesson);

    const band = document.querySelector<HTMLElement>('[data-toc-aside]')!;
    const toggle = document.querySelector<HTMLButtonElement>('[data-toc-toggle]')!;
    const rail = document.querySelector<HTMLElement>('[data-course-rail]')!;
    const chapterToc = document.querySelector<HTMLElement>('[data-toc-view]')!;
    const main = document.querySelector<HTMLElement>('.lesson-main')!;
    const overlay = document.querySelector<HTMLElement>('[data-toc-overlay]')!;
    const closeButton = rail.querySelector<HTMLButtonElement>('[data-toc-close]')!;

    // Un seul bandeau : le sommaire du chapitre est affiché par défaut.
    expect(document.querySelectorAll('[data-toc-aside]')).toHaveLength(1);
    expect(document.querySelectorAll('[data-course-rail]')).toHaveLength(1);
    expect(toggle.textContent).toContain('Liste des chapitres');
    expect(rail.hasAttribute('inert')).toBe(true);
    expect(chapterToc.hasAttribute('inert')).toBe(false);
    expect(overlay.hasAttribute('hidden')).toBe(true);

    toggle.click();
    expect(band.classList.contains('is-rail-open')).toBe(true);
    expect(overlay.hasAttribute('hidden')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(rail.hasAttribute('inert')).toBe(false);
    // En desktop, le sommaire du chapitre reste affiché et actif.
    expect(chapterToc.hasAttribute('inert')).toBe(false);
    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(closeButton);

    closeButton.click();
    expect(band.classList.contains('is-rail-open')).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(rail.hasAttribute('inert')).toBe(true);
    expect(chapterToc.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(toggle);

    toggle.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(band.classList.contains('is-rail-open')).toBe(false);
    expect(overlay.hasAttribute('hidden')).toBe(true);
    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.activeElement).toBe(toggle);

    // Un clic en dehors du panneau referme la liste.
    toggle.click();
    expect(band.classList.contains('is-rail-open')).toBe(true);
    main.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    expect(band.classList.contains('is-rail-open')).toBe(false);
    expect(rail.hasAttribute('inert')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    // Un clic qui déplace le focus dans la page ne referme pas le panneau.
    toggle.click();
    expect(band.classList.contains('is-rail-open')).toBe(true);
    const outside = document.createElement('button');
    document.body.append(outside);
    closeButton.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
    expect(band.classList.contains('is-rail-open')).toBe(true);
    // Après Tabulation, le focus qui quitte le panneau referme la liste.
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    closeButton.dispatchEvent(new FocusEvent('focusout', { bubbles: true, relatedTarget: outside }));
    expect(band.classList.contains('is-rail-open')).toBe(false);
    expect(rail.hasAttribute('inert')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    outside.remove();
  });

  it('ouvre la liste des chapitres en tiroir sur mobile avec voile et fond inerte', () => {
    mockViewport(true);
    const lesson = getAllLesson('sauvegarde')!;
    document.body.innerHTML = renderLesson(lesson);
    lessonCleanup = setupLesson(lesson);

    const toggle = document.querySelector<HTMLButtonElement>('[data-toc-toggle]')!;
    const rail = document.querySelector<HTMLElement>('[data-course-rail]')!;
    const chapterToc = document.querySelector<HTMLElement>('[data-toc-view]')!;
    const main = document.querySelector<HTMLElement>('.lesson-main')!;
    const overlay = document.querySelector<HTMLElement>('[data-toc-overlay]')!;

    toggle.click();
    expect(rail.hasAttribute('inert')).toBe(false);
    expect(chapterToc.hasAttribute('inert')).toBe(true);
    expect(overlay.hasAttribute('hidden')).toBe(false);
    expect(main.hasAttribute('inert')).toBe(true);
    expect(document.documentElement.classList.contains('toc-open')).toBe(true);
    expect(document.activeElement).toBe(rail.querySelector('[data-toc-close]'));

    overlay.click();
    expect(rail.hasAttribute('inert')).toBe(true);
    expect(chapterToc.hasAttribute('inert')).toBe(false);
    expect(overlay.hasAttribute('hidden')).toBe(true);
    expect(main.hasAttribute('inert')).toBe(false);
    expect(document.documentElement.classList.contains('toc-open')).toBe(false);
    expect(document.activeElement).toBe(toggle);
  });
});

describe('exercice à remettre dans l’ordre', () => {
  it('déplace une étape, annonce sa position, vérifie et réinitialise', () => {
    const { html } = renderBlocks([{ t: 'order', title: 'Remets dans l’ordre', items: ['Un', 'Deux', 'Trois'] }]);
    document.body.innerHTML = `<div id="contenu">${html}</div>`;

    const block = document.querySelector<HTMLElement>('[data-order]')!;
    const list = block.querySelector<HTMLElement>('.order-list')!;
    const status = block.querySelector<HTMLElement>('[data-order-status]')!;
    const feedback = block.querySelector<HTMLElement>('[data-order-feedback]')!;
    const rows = (): HTMLElement[] => Array.from(list.querySelectorAll<HTMLElement>('.order-row'));

    const first = rows()[0]!;
    first.querySelector<HTMLButtonElement>('[data-order-down]')!.click();
    expect(rows()[1]).toBe(first);
    expect(status.textContent).toContain('position 2');
    expect(rows()[0]!.querySelector<HTMLButtonElement>('[data-order-up]')!.disabled).toBe(true);
    expect(rows()[2]!.querySelector<HTMLButtonElement>('[data-order-down]')!.disabled).toBe(true);

    rows()
      .sort((a, b) => Number(a.dataset.orderRow) - Number(b.dataset.orderRow))
      .forEach((row) => {
        list.appendChild(row);
      });
    block.querySelector<HTMLButtonElement>('[data-order-check]')!.click();
    expect(feedback.hidden).toBe(false);
    expect(feedback.textContent).toContain('Bravo');
    expect(block.classList.contains('is-solved')).toBe(true);

    const initial = (block.dataset.orderInitial ?? '').split(',').map(Number);
    block.querySelector<HTMLButtonElement>('[data-order-reset]')!.click();
    expect(rows().map((row) => Number(row.dataset.orderRow))).toEqual(initial);
    expect(status.textContent).toContain('Ordre mélangé');
    expect(feedback.hidden).toBe(true);
  });
});

describe('métadonnées dynamiques', () => {
  it('retire le canonical sur une page inconnue et le rétablit sur une page valide', () => {
    const canonical = (): HTMLLinkElement | null =>
      document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');

    applyRouteMeta({ name: 'course' });
    expect(canonical()?.getAttribute('href')).toContain('/parcours/');

    applyRouteMeta({ name: 'notfound', path: '/inconnu' });
    expect(canonical()).toBeNull();

    applyRouteMeta({ name: 'home' });
    expect(canonical()?.getAttribute('href')).toBeTruthy();
  });
});

describe('annonces et focus du quiz', () => {
  it('annonce sélection, validation et résultat dans une région live stable', () => {
    document.body.innerHTML = `<div id="quiz">${renderQuiz(questions, 'live-test')}</div>`;
    const root = document.querySelector<HTMLElement>('#quiz')!;
    setupQuiz(root, questions, 'live-test');

    const quiz = root.querySelector<HTMLElement>('[data-quiz]')!;
    const live = quiz.querySelector<HTMLElement>('[data-quiz-live]')!;
    const liveNode = live;
    expect(live.getAttribute('role')).toBe('status');
    expect(live.getAttribute('aria-live')).toBe('polite');
    expect(quiz.querySelector('[data-quiz-start]')).not.toBeNull();

    quiz.querySelector<HTMLButtonElement>('[data-quiz-start]')!.click();
    expect(live.textContent).toContain('Quiz commencé.');

    quiz.dispatchEvent(new KeyboardEvent('keydown', { key: '2', bubbles: true }));
    expect(live.textContent).toContain('Option 2 sélectionnée');
    expect(document.activeElement?.getAttribute('data-quiz-option')).toBe('1');

    const selected = quiz.querySelector<HTMLButtonElement>('[data-quiz-option="1"]')!;
    selected.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(live.textContent).toContain('Bonne réponse.');
    expect(quiz.querySelector('[data-quiz-live]')).toBe(liveNode);

    quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();
    expect(live.textContent).toContain('Question 2 sur 2');
    expect(document.activeElement?.classList.contains('quiz-question')).toBe(true);

    quiz.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
    quiz
      .querySelector<HTMLButtonElement>('[data-quiz-option="0"]')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();

    expect(live.textContent).toContain('Quiz terminé.');
    expect(live.textContent).toContain('2 bonnes réponses sur 2');
    expect(quiz.querySelector('[data-quiz-live]')).toBe(liveNode);
    const heading = quiz.querySelector<HTMLElement>('[data-quiz-result-heading]')!;
    expect(document.activeElement).toBe(heading);
  });
});

describe('validation automatique du chapitre par le quiz', () => {
  function finishQuiz(answers: number[]): HTMLElement {
    document.body.innerHTML = `<div id="quiz">${renderQuiz(questions, 'lesson-auto')}</div>`;
    const root = document.querySelector<HTMLElement>('#quiz')!;
    setupQuiz(root, questions, 'lesson-auto', { completeSlug: 'chapitre-auto' });
    const quiz = root.querySelector<HTMLElement>('[data-quiz]')!;
    quiz.querySelector<HTMLButtonElement>('[data-quiz-start]')!.click();
    for (const answer of answers) {
      quiz.querySelector<HTMLButtonElement>(`[data-quiz-option="${answer}"]`)!.click();
      quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();
      quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();
    }
    return quiz;
  }

  it('coche le chapitre quand toutes les réponses sont bonnes', () => {
    const quiz = finishQuiz([1, 0]);
    expect(quiz.querySelector('.quiz-validated')?.textContent).toContain('Chapitre validé');
    expect(isComplete('chapitre-auto')).toBe(true);
  });

  it('ne coche pas le chapitre sous le seuil de réussite', () => {
    const quiz = finishQuiz([0, 1]);
    expect(quiz.querySelector('.quiz-validated')).toBeNull();
    expect(quiz.querySelector('.quiz-result-hint')?.textContent).toContain('70');
    expect(isComplete('chapitre-auto')).toBe(false);
  });

  it('valide le chapitre après avoir refait uniquement ses erreurs', () => {
    const quiz = finishQuiz([0, 1]);
    expect(quiz.querySelector('.quiz-result-hint')).not.toBeNull();
    expect(isComplete('chapitre-auto')).toBe(false);

    const retryWrong = quiz.querySelector<HTMLButtonElement>('[data-quiz-retry-wrong]');
    expect(retryWrong?.textContent).toContain('(2)');
    retryWrong!.click();

    for (const answer of [1, 0]) {
      quiz.querySelector<HTMLButtonElement>(`[data-quiz-option="${answer}"]`)!.click();
      quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();
      quiz.querySelector<HTMLButtonElement>('[data-quiz-action]')!.click();
    }

    expect(quiz.querySelector('[data-quiz-result-heading]')?.textContent).toContain('2 / 2');
    expect(quiz.querySelector('.quiz-validated')?.textContent).toContain('Chapitre validé');
    expect(isComplete('chapitre-auto')).toBe(true);
  });
});

describe('métadonnées enrichies', () => {
  it('met à jour l’image OG, ses dimensions et le JSON-LD', () => {
    applyRouteMeta({ name: 'lesson', slug: 'sauvegarde' });
    expect(document.head.querySelector('meta[property="og:image"]')?.getAttribute('content')).toContain(
      '/og/sauvegarde.png',
    );
    expect(document.head.querySelector('meta[property="og:image:width"]')?.getAttribute('content')).toBe('1200');
    expect(document.head.querySelector('meta[property="og:image:height"]')?.getAttribute('content')).toBe('630');
    expect(document.head.querySelector('meta[name="twitter:title"]')?.getAttribute('content')).toContain('Sauvegarder');
    const jsonLd = document.head.querySelector('script[type="application/ld+json"]')?.textContent ?? '';
    expect(JSON.parse(jsonLd)['@type']).toBe('LearningResource');

    applyRouteMeta({ name: 'notfound', path: '/x' });
    expect(document.head.querySelector('script[type="application/ld+json"]')).toBeNull();
  });
});
