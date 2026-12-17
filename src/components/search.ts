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
    title: 'Crédits et licence',
    description: 'Auteurs, licences et crédits du tutoriel, des contenus et du site MonoQuest.',
    url: '/credits',
    kind: 'Page',
    meta: 'À propos',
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
        <div class="search-empty" data-search-empty hidden>
          <div class="search-empty-art" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="30" fill="currentColor" opacity=".08"/>
              <circle cx="28" cy="28" r="11" stroke="currentColor" stroke-width="2.4"/>
              <path d="m36.5 36.5 10 10" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
              <path d="M23.5 30.5c0-3 2-5 4.5-5s4.5 2 4.5 5v3h-9v-3Z" fill="currentColor" opacity=".55"/>
            </svg>
          </div>
          <p class="search-empty-title" data-search-empty-title></p>
          <p class="search-empty-text" data-search-empty-text></p>
          <div class="search-empty-suggestions" data-search-suggestions hidden>
            <span>Essaie une piste :</span>
            <button class="search-chip" type="button" data-search-suggestion="sprite">sprite</button>
            <button class="search-chip" type="button" data-search-suggestion="collision">collision</button>
            <button class="search-chip" type="button" data-search-suggestion="scène">scène</button>
            <button class="search-chip" type="button" data-search-suggestion="audio">audio</button>
          </div>
          <button class="btn btn-secondary btn-sm search-retry" type="button" data-search-retry hidden>Réessayer</button>
        </div>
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
let emptyTitle: HTMLElement | null = null;
let emptyText: HTMLElement | null = null;
let emptySuggestions: HTMLElement | null = null;
let emptyRetry: HTMLButtonElement | null = null;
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

function showEmpty(title: string, text = '', mode: 'loading' | 'empty' | 'error' = 'empty'): void {
  if (emptyMessage) {
    emptyMessage.hidden = false;
    emptyMessage.dataset.mode = mode;
  }
  if (emptyTitle) emptyTitle.textContent = title;
  if (emptyText) emptyText.textContent = text;
  if (emptySuggestions) emptySuggestions.hidden = mode !== 'empty';
  if (emptyRetry) emptyRetry.hidden = mode !== 'error';
  if (list) list.innerHTML = '';
  current = [];
  updateActiveDescendant();
}

function renderResults(): void {
  if (!results || !list || !emptyMessage) return;

  if (!entries) {
    showEmpty('Chargement de l’index…', 'Les chapitres et les pages du site arrivent dans un instant.', 'loading');
    updateStatus('Chargement de l’index de recherche.');
    return;
  }

  if (current.length === 0) {
    const query = input?.value.trim() ?? '';
    showEmpty(
      'Aucun résultat',
      query
        ? `Rien ne correspond à « ${query} ». Essaie un mot plus court, un synonyme ou une piste ci-dessous.`
        : 'Essaie un mot plus court ou une autre piste ci-dessous.',
    );
    updateStatus('Aucun résultat.');
    return;
  }

  emptyMessage.hidden = true;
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

function startIndexLoad(): Promise<SearchEntry[]> {
  if (!entriesPromise) {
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
  return entriesPromise;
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
  emptyTitle = document.querySelector<HTMLElement>('[data-search-empty-title]');
  emptyText = document.querySelector<HTMLElement>('[data-search-empty-text]');
  emptySuggestions = document.querySelector<HTMLElement>('[data-search-suggestions]');
  emptyRetry = document.querySelector<HTMLButtonElement>('[data-search-retry]');
  list = document.querySelector<HTMLElement>('#search-results');
  status = document.querySelector<HTMLElement>('[data-search-count]');
  if (!dialog || !input || !results || !emptyMessage || !list) return;

  dialog.addEventListener('click', (event) => {
    const target = event.target as Element;
    if (target === dialog || target.closest('[data-search-close]')) {
      closeDialog();
      return;
    }
    const suggestion = target.closest<HTMLElement>('[data-search-suggestion]');
    if (suggestion && input) {
      input.value = suggestion.dataset.searchSuggestion ?? '';
      activeIndex = 0;
      current = entries ? searchEntries(input.value, entries) : [];
      renderResults();
      input.focus();
      return;
    }
    if (target.closest('[data-search-retry]')) {
      entries = null;
      entriesPromise = null;
      showEmpty('Chargement de l’index…', 'Les chapitres et les pages du site arrivent dans un instant.', 'loading');
      updateStatus('Chargement de l’index de recherche.');
      void startIndexLoad()
        .then((loaded) => {
          if (entries !== loaded || !dialog?.open) return;
          current = searchEntries(input?.value ?? '', loaded);
          activeIndex = 0;
          renderResults();
        })
        .catch(() => {
          showEmpty(
            'Recherche indisponible',
            'Impossible de charger l’index. Vérifie ta connexion, puis réessaie.',
            'error',
          );
          updateStatus('La recherche n’a pas pu être chargée.');
        });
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

  if (!entries) {
    try {
      const loaded = await startIndexLoad();
      if (entries !== loaded) return;
      if (!dialog.open) return;
      current = searchEntries(input.value, loaded);
      activeIndex = 0;
      renderResults();
    } catch {
      showEmpty(
        'Recherche indisponible',
        'Impossible de charger l’index. Vérifie ta connexion, puis réessaie.',
        'error',
      );
      updateStatus('La recherche n’a pas pu être chargée.');
    }
  }
}
