import { loadAllLessons, MODULES } from '../data';
import { csharpBlocks } from '../data/csharp';
import { commonErrors, faqItems, glossaryTerms } from '../data/glossary';
import { expressSteps, moduleSheets } from '../data/revision';
import { escapeHtml } from '../lib/dom';
import { blockText, type SearchEntry, searchEntries } from '../lib/search';
import { fixInternalUrls, navigate } from '../router';

const pages: SearchEntry[] = [
  {
    title: 'Le parcours complet',
    description: 'Tous les chapitres, module par module, avec ta progression.',
    url: '/parcours',
    kind: 'Page',
    meta: 'Vue d’ensemble',
  },
  {
    title: 'Les bases de C#',
    description: 'Le vocabulaire C# indispensable avant de commencer MonoGame.',
    url: '/bases-csharp',
    kind: 'Guide',
    meta: 'Prérequis',
    body: blockText(csharpBlocks),
  },
  {
    title: 'Quiz final',
    description: '20 questions pour vérifier l’ensemble du parcours.',
    url: '/quiz-final',
    kind: 'Quiz',
    meta: 'Évaluation',
  },
  {
    title: 'Ressources',
    description: 'Documentation, outils, assets et communautés.',
    url: '/ressources',
    kind: 'Page',
    meta: 'Liens utiles',
  },
  {
    title: 'Fiches de révision',
    description: 'Parcours express, points clés par module, architecture finale et quiz à revoir.',
    url: '/revision',
    kind: 'Page',
    meta: 'Révision',
    body: [
      ...expressSteps.flatMap((step) => [step.title, step.text, step.label]),
      ...moduleSheets.flatMap((sheet) => [
        sheet.title,
        sheet.summary,
        ...sheet.keyPoints,
        ...sheet.pitfalls,
        ...sheet.checklist,
      ]),
    ].join(' '),
  },
  {
    title: 'Glossaire et FAQ',
    description: 'Le vocabulaire du cours, les questions fréquentes et les erreurs à éviter.',
    url: '/glossaire',
    kind: 'Page',
    meta: 'Aide-mémoire',
    body: [
      ...glossaryTerms.flatMap((item) => [item.term, item.definition]),
      ...faqItems.flatMap((item) => [item.question, item.answer]),
      ...commonErrors.flatMap((item) => [item.symptom, item.cause, item.fix]),
    ].join(' '),
  },
];

async function buildEntries(): Promise<SearchEntry[]> {
  const lessons = await loadAllLessons();
  return [
    ...lessons.map((lesson) => ({
      title: `${String(lesson.chapter).padStart(2, '0')} · ${lesson.title}`,
      description: lesson.description,
      url: `/cours/${lesson.slug}`,
      kind: 'Chapitre',
      meta: MODULES.find((module) => module.id === lesson.module)?.title ?? '',
      body: [
        blockText(lesson.blocks),
        ...lesson.quiz.flatMap((question) => [question.question, question.explanation, ...question.options]),
        ...lesson.exercises.flatMap((exercise) => [exercise.title, exercise.prompt, exercise.hint ?? '']),
      ].join(' '),
    })),
    ...pages,
  ];
}

function renderSearchDialog(): string {
  return `<dialog class="search-dialog" id="search-dialog" aria-label="Rechercher dans le cours">
    <div class="search-panel">
      <div class="search-field">
        <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>
        <input type="search" id="search-input" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-haspopup="listbox" placeholder="Rechercher un chapitre, un concept…" autocomplete="off" spellcheck="false" aria-label="Rechercher dans le cours" aria-controls="search-results" aria-describedby="search-status" />
        <button class="search-close" type="button" data-search-close>Esc<span class="sr-only"> Fermer la recherche</span></button>
      </div>
      <p class="sr-only" id="search-status" data-search-count role="status" aria-live="polite"></p>
      <div class="search-results" data-search-results>
        <p class="search-empty" data-search-empty></p>
        <div class="search-results-list" id="search-results" role="listbox" aria-label="Résultats de recherche"></div>
      </div>
      <div class="search-footer">
        <span><kbd>↑</kbd><kbd>↓</kbd> naviguer</span>
        <span><kbd>Entrée</kbd> ouvrir</span>
        <span><kbd>Esc</kbd> fermer</span>
      </div>
    </div>
  </dialog>`;
}

let dialog: HTMLDialogElement | null = null;
let input: HTMLInputElement | null = null;
let results: HTMLElement | null = null;
let emptyMessage: HTMLElement | null = null;
let list: HTMLElement | null = null;
let status: HTMLElement | null = null;
let entries: SearchEntry[] | null = null;
let entriesPromise: Promise<SearchEntry[]> | null = null;
let current: SearchEntry[] = [];
let activeIndex = 0;
let lastFocus: HTMLElement | null = null;
let skipRestoreFocus = false;

function updateStatus(message: string): void {
  if (status) status.textContent = message;
}

function updateActiveDescendant(): void {
  if (!input) return;
  if (current.length > 0 && current[activeIndex]) {
    input.setAttribute('aria-activedescendant', `search-result-${activeIndex}`);
  } else {
    input.removeAttribute('aria-activedescendant');
  }
}

function showEmpty(message: string): void {
  if (emptyMessage) {
    emptyMessage.textContent = message;
    emptyMessage.hidden = false;
  }
  if (list) list.innerHTML = '';
  current = [];
  updateActiveDescendant();
}

function renderResults(): void {
  if (!results || !list || !emptyMessage) return;

  if (!entries) {
    showEmpty('Chargement de l’index…');
    updateStatus('Chargement de l’index de recherche.');
    return;
  }

  if (current.length === 0) {
    showEmpty('Aucun résultat. Essaie « sprite », « collision » ou « audio ».');
    updateStatus('Aucun résultat.');
    return;
  }

  emptyMessage.hidden = true;
  emptyMessage.textContent = '';
  const active = current[activeIndex];
  updateStatus(
    `${current.length} résultat${current.length > 1 ? 's' : ''} disponible${current.length > 1 ? 's' : ''}.${
      active ? ` Sélection : ${active.title}, ${activeIndex + 1} sur ${current.length}.` : ''
    }`,
  );
  list.innerHTML = current
    .map(
      (
        entry,
        index,
      ) => `<a class="search-result${index === activeIndex ? ' is-active' : ''}" id="search-result-${index}" role="option" aria-selected="${index === activeIndex}" tabindex="-1" href="${entry.url}" data-link data-search-result="${index}">
        <span class="search-result-kind">${escapeHtml(entry.kind)}</span>
        <span class="search-result-copy">
          <strong>${escapeHtml(entry.title)}</strong>
          <small>${escapeHtml(entry.description)}</small>
        </span>
        <span class="search-result-meta">${escapeHtml(entry.meta)}</span>
      </a>`,
    )
    .join('');
  updateActiveDescendant();
  fixInternalUrls(results);
}

function closeDialog(skipRestore = false): void {
  if (!dialog?.open) return;
  skipRestoreFocus = skipRestore;
  dialog.close();
}

function ensureDialog(): void {
  if (dialog) return;

  document.body.insertAdjacentHTML('beforeend', renderSearchDialog());
  dialog = document.querySelector<HTMLDialogElement>('#search-dialog');
  input = document.querySelector<HTMLInputElement>('#search-input');
  results = document.querySelector<HTMLElement>('[data-search-results]');
  emptyMessage = document.querySelector<HTMLElement>('[data-search-empty]');
  list = document.querySelector<HTMLElement>('#search-results');
  status = document.querySelector<HTMLElement>('[data-search-count]');
  if (!dialog || !input || !results || !emptyMessage || !list) return;

  dialog.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target === dialog || target.closest('[data-search-close]')) {
      closeDialog();
      return;
    }
    if (target.closest('[data-search-result]')) closeDialog(true);
  });

  dialog.addEventListener('close', () => {
    const target = lastFocus;
    lastFocus = null;
    if (skipRestoreFocus) {
      skipRestoreFocus = false;
      return;
    }
    if (target && document.contains(target)) window.setTimeout(() => target.focus(), 0);
  });

  input.addEventListener('input', () => {
    activeIndex = 0;
    if (!entries) {
      renderResults();
      return;
    }
    current = searchEntries(input?.value ?? '', entries);
    renderResults();
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      if (current.length === 0) return;
      event.preventDefault();
      activeIndex = Math.min(activeIndex + 1, current.length - 1);
      renderResults();
      results?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'ArrowUp') {
      if (current.length === 0) return;
      event.preventDefault();
      activeIndex = Math.max(activeIndex - 1, 0);
      renderResults();
      results?.querySelector('.is-active')?.scrollIntoView({ block: 'nearest' });
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const entry = current[activeIndex];
      if (entry) {
        closeDialog(true);
        navigate(entry.url);
      }
    }
  });

  window.addEventListener('route:change', () => closeDialog(true));
}

export async function openSearch(): Promise<void> {
  ensureDialog();
  if (!dialog || !input) return;

  lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!dialog.open) dialog.showModal();
  input.value = '';
  activeIndex = 0;
  if (entries) {
    current = searchEntries('', entries);
    renderResults();
  } else {
    current = [];
    renderResults();
  }
  window.setTimeout(() => input?.focus(), 20);

  if (!entries && !entriesPromise) {
    entriesPromise = buildEntries()
      .then((loaded) => {
        entries = loaded;
        return loaded;
      })
      .catch(() => {
        entriesPromise = null;
        throw new Error('search-index-failed');
      });
  }

  if (!entries && entriesPromise) {
    try {
      const loaded = await entriesPromise;
      if (entries !== loaded) return;
      if (!dialog.open) return;
      current = searchEntries(input.value, loaded);
      activeIndex = 0;
      renderResults();
    } catch {
      showEmpty('Impossible de charger la recherche. Recharge la page et réessaie.');
      updateStatus('La recherche n’a pas pu être chargée.');
    }
  }
}
