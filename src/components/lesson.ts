import { getModule, lessonNeighbours, lessonSlugs, lessonsByModule, MODULES } from '../data';
import type { Lesson, LessonMeta } from '../data/types';
import { elementFromHash, escapeHtml, formatMinutes, icon } from '../lib/dom';
import { completedCount, getNote, isComplete, saveNote, setLastLesson } from '../lib/progress';
import { setupTocBand, setupTocHighlight } from '../lib/toc';
import { highlightCode, renderBlocks } from './blocks';
import { renderQuiz, setupQuiz } from './quiz';

function railLink(lesson: LessonMeta, currentSlug: string): string {
  const complete = isComplete(lesson.slug);
  const current = lesson.slug === currentSlug;
  return `<a class="rail-link${current ? ' is-current' : ''}${complete ? ' is-complete' : ''}" href="/cours/${
    lesson.slug
  }"${current ? ' aria-current="page"' : ''} data-link>
    <span class="rail-check">${complete ? icon('check') : ''}</span>
    <span class="rail-link-title">${lesson.navTitle}</span>
  </a>`;
}

function renderRail(lesson: { slug: string; title: string }): string {
  const total = lessonSlugs.length;
  const done = completedCount(lessonSlugs);

  return `<div class="course-rail" id="course-rail" data-course-rail inert>
    <div class="rail-top">
      <button class="rail-close" type="button" data-toc-close aria-label="Fermer le sommaire du cours">${icon('close')}</button>
      <p class="rail-kicker">Parcours</p>
      <h2 class="rail-heading" id="rail-heading">Sommaire du cours</h2>
      <a class="rail-title" href="/parcours" data-link>Dungeon Slime</a>
      <p class="rail-current">Chapitre en cours : <strong>${escapeHtml(lesson.title)}</strong></p>
      <div class="rail-progress" aria-hidden="true"><span style="width:${(done / total) * 100}%"></span></div>
      <p class="rail-count"><span data-rail-count>${done}</span> / ${total} chapitres</p>
    </div>
    <nav class="rail-nav" aria-labelledby="rail-heading">
      ${MODULES.map((module) => {
        const moduleLessons = lessonsByModule(module.id);
        if (moduleLessons.length === 0) return '';
        return `<div class="rail-module">
          <p class="rail-module-title"><span>${module.number}</span>${module.title}</p>
          ${moduleLessons.map((item) => railLink(item, lesson.slug)).join('')}
        </div>`;
      }).join('')}
    </nav>
    <div class="rail-footer">
      <a class="rail-all" href="/parcours" data-link>${icon('list')} Vue d’ensemble</a>
    </div>
  </div>`;
}

function renderExercises(lesson: Lesson): string {
  if (lesson.exercises.length === 0) return '';

  return `<section class="exercises-section" id="exercices">
    <div class="section-heading">
      <p class="eyebrow">À toi de jouer</p>
      <h2>Exercices optionnels</h2>
    </div>
    <div class="exercise-list">
      ${lesson.exercises
        .map(
          (exercise, index) => `<details class="exercise">
            <summary>
              <span class="exercise-number">${String(index + 1).padStart(2, '0')}</span>
              <span class="exercise-summary">
                <strong>${exercise.title}</strong>
                <span class="exercise-level">${exercise.level}</span>
              </span>
              <span class="exercise-chevron">${icon('chevron-down')}</span>
            </summary>
            <div class="exercise-body">
              <p>${exercise.prompt}</p>
              ${
                exercise.hint
                  ? `<p class="exercise-hint">${icon('lightbulb')}<span><strong>Indice.</strong> ${exercise.hint}</span></p>`
                  : ''
              }
              ${
                exercise.solution
                  ? `<details class="solution">
                      <summary>${icon('code')} Voir une solution possible</summary>
                      ${
                        exercise.solutionLang
                          ? `<pre class="solution-pre"><code class="hljs language-${exercise.solutionLang}">${highlightCode(
                              exercise.solution,
                              exercise.solutionLang,
                            )}</code></pre>`
                          : `<p>${exercise.solution}</p>`
                      }
                    </details>`
                  : ''
              }
            </div>
          </details>`,
        )
        .join('')}
    </div>
  </section>`;
}

function renderSources(lesson: Lesson): string {
  if (!lesson.sources?.length) return '';
  return `<div class="lesson-sources">
    <p class="sources-label">Sources et pour aller plus loin</p>
    <ul>${lesson.sources
      .map(
        (source) =>
          `<li><a href="${source.url}" target="_blank" rel="noreferrer">${source.label} ${icon('external')}</a></li>`,
      )
      .join('')}</ul>
  </div>`;
}

function renderNotes(): string {
  return `<section class="lesson-notes" aria-labelledby="notes-title">
    <div class="lesson-notes-head">
      <div>
        <p class="eyebrow">Notes personnelles</p>
        <h2 id="notes-title">Tes notes sur ce chapitre</h2>
      </div>
      <span class="notes-status" data-notes-status aria-live="polite"></span>
    </div>
    <p class="sr-only" id="notes-help">Tes notes sont enregistrées automatiquement dans ce navigateur pendant que tu écris.</p>
    <textarea class="notes-input" data-notes-input rows="4" placeholder="Questions, idées, erreurs rencontrées… Enregistré dans ce navigateur." aria-labelledby="notes-title" aria-describedby="notes-help"></textarea>
  </section>`;
}

function renderPager(lesson: Lesson): string {
  const { previous, next } = lessonNeighbours(lesson.slug);
  return `<nav class="lesson-pager" aria-label="Navigation entre chapitres">
    ${
      previous
        ? `<a class="pager-card pager-prev" href="/cours/${previous.slug}" data-link>
            <span class="pager-label">${icon('arrow-left')} Chapitre précédent</span>
            <strong>${previous.title}</strong>
          </a>`
        : `<span></span>`
    }
    ${
      next
        ? `<a class="pager-card pager-next" href="/cours/${next.slug}" data-link>
            <span class="pager-label">Chapitre suivant ${icon('arrow-right')}</span>
            <strong>${next.title}</strong>
          </a>`
        : `<a class="pager-card pager-next" href="/quiz-final" data-link>
            <span class="pager-label">Terminer le parcours ${icon('arrow-right')}</span>
            <strong>Passer au quiz final</strong>
          </a>`
    }
  </nav>`;
}

export function renderLesson(lesson: Lesson): string {
  const module = getModule(lesson.module);
  const { html, toc } = renderBlocks(lesson.blocks);
  const index = lessonSlugs.indexOf(lesson.slug) + 1;

  const tocEntries = [
    ...toc,
    ...(lesson.quiz.length ? [{ id: 'quiz', text: 'Quiz' }] : []),
    ...(lesson.exercises.length ? [{ id: 'exercices', text: 'Exercices' }] : []),
  ];

  return `<div class="reading-progress" data-reading-progress aria-hidden="true"><span></span></div>
  <div class="lesson-layout">
    <div class="aside-overlay" data-toc-overlay hidden></div>
    <aside class="lesson-aside" id="lesson-aside" data-toc-aside aria-labelledby="toc-heading">
      <div class="aside-toc" data-toc-view>
        <div class="aside-actions">
          <button class="toc-toggle" type="button" data-toc-toggle aria-expanded="false" aria-controls="course-rail">${icon('menu')}<span>Liste des chapitres</span></button>
        </div>
        <div class="aside-head">
          <p class="aside-heading" id="toc-heading">Dans ce chapitre</p>
        </div>
        <nav class="toc" aria-labelledby="toc-heading">
          ${tocEntries
            .map(
              (entry, i) =>
                `<a class="toc-link${i === 0 ? ' is-active' : ''}" href="#${entry.id}" data-toc-link="${entry.id}"${i === 0 ? ' aria-current="location"' : ''}>${entry.text}</a>`,
            )
            .join('')}
        </nav>
      </div>
      ${renderRail(lesson)}
    </aside>

    <div class="lesson-main">
      <header class="lesson-header">
        <nav class="breadcrumb" aria-label="Fil d’Ariane">
          <a href="/parcours" data-link>Parcours</a>
          <span>/</span>
          <span>${module.title}</span>
        </nav>

        <div class="lesson-badges">
          <span class="badge badge-accent">Chapitre ${String(lesson.chapter).padStart(2, '0')}</span>
          ${lesson.bonus ? '<span class="badge badge-bonus">Bonus</span>' : ''}
          <span class="badge">${icon('clock')} ${formatMinutes(lesson.duration)}</span>
          <span class="badge">${icon('book')} ${index} / ${lessonSlugs.length}</span>
        </div>

        <h1>${lesson.title}</h1>
        <p class="lesson-description">${lesson.description}</p>
      </header>

      <section class="objectives-card" aria-labelledby="objectifs">
        <div class="objectives-head">
          <span class="objectives-icon">${icon('target')}</span>
          <div>
            <p class="eyebrow">Objectifs</p>
            <h2 id="objectifs">À la fin de ce chapitre, tu sauras…</h2>
          </div>
        </div>
        <ul>${lesson.objectives.map((objective) => `<li>${icon('check')} ${objective}</li>`).join('')}</ul>
      </section>

      <article class="prose">
        ${html}
      </article>

      ${lesson.quiz.length ? `<div id="quiz">${renderQuiz(lesson.quiz, `lesson-${lesson.slug}`)}</div>` : ''}

      ${renderExercises(lesson)}
      ${renderSources(lesson)}
      ${renderNotes()}
      ${renderPager(lesson)}
    </div>
  </div>`;
}

export function setupLesson(lesson: Lesson): () => void {
  setLastLesson(lesson.slug);
  const controller = new AbortController();
  const { signal } = controller;

  const quizRoot = document.querySelector('#quiz');
  if (quizRoot) setupQuiz(quizRoot, lesson.quiz, `lesson-${lesson.slug}`, { completeSlug: lesson.slug });

  const readingBar = document.querySelector<HTMLElement>('[data-reading-progress] span');
  const updateReading = (): void => {
    if (!readingBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    readingBar.style.width = `${percent}%`;
  };
  window.addEventListener('scroll', updateReading, { passive: true, signal });
  window.addEventListener('resize', updateReading, { passive: true, signal });
  updateReading();

  const notesInput = document.querySelector<HTMLTextAreaElement>('[data-notes-input]');
  const notesStatus = document.querySelector<HTMLElement>('[data-notes-status]');
  if (notesInput) {
    notesInput.value = getNote(lesson.slug);
    let notesTimer: number | undefined;
    let statusTimer: number | undefined;
    let notesDirty = false;

    const flushNotes = (): void => {
      if (!notesDirty) return;
      window.clearTimeout(notesTimer);
      saveNote(lesson.slug, notesInput.value);
      notesDirty = false;
    };

    notesInput.addEventListener(
      'input',
      () => {
        notesDirty = true;
        window.clearTimeout(notesTimer);
        notesTimer = window.setTimeout(() => {
          flushNotes();
          if (notesStatus) {
            notesStatus.textContent = 'Enregistré';
            window.clearTimeout(statusTimer);
            statusTimer = window.setTimeout(() => {
              notesStatus.textContent = '';
            }, 1800);
          }
        }, 350);
      },
      { signal },
    );

    // Ne jamais perdre une note en cours d’écriture si l’on change de page.
    window.addEventListener('pagehide', flushNotes, { signal });
    controller.signal.addEventListener('abort', () => {
      window.clearTimeout(notesTimer);
      window.clearTimeout(statusTimer);
      flushNotes();
    });
  }

  const railCount = document.querySelector<HTMLElement>('[data-rail-count]');
  const railBar = document.querySelector<HTMLElement>('.rail-progress span');
  const railCurrent = document.querySelector<HTMLElement>('.rail-link.is-current .rail-check');

  // La validation du chapitre vient du quiz : on synchronise la coche du sommaire.
  const syncProgress = (): void => {
    const done = isComplete(lesson.slug);
    if (railCurrent) railCurrent.innerHTML = done ? icon('check') : '';
    railCurrent?.closest('.rail-link')?.classList.toggle('is-complete', done);
    if (railCount) railCount.textContent = String(completedCount(lessonSlugs));
    if (railBar) railBar.style.width = `${(completedCount(lessonSlugs) / lessonSlugs.length) * 100}%`;
  };
  window.addEventListener('progress:change', syncProgress, { signal });

  // Sommaire du chapitre et sommaire du cours dans le bandeau gauche.
  setupTocHighlight(signal);
  setupTocBand(signal);

  const hash = window.location.hash;
  if (hash) {
    window.setTimeout(() => elementFromHash(hash)?.scrollIntoView({ block: 'start' }), 60);
  }

  return () => controller.abort();
}
