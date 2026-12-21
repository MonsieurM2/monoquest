import type { QuizQuestion } from '../data/types';
import { escapeHtml, icon, slimeMark } from '../lib/dom';
import { isComplete, markComplete, recordQuiz } from '../lib/progress';
import { isQuizPassed, QUIZ_PASS_PERCENT, quizOutcome } from '../lib/quiz-score';
import { renderCode } from './blocks';

interface QuizOptions {
  title?: string;
  intro?: string;
}

interface QuizSetupOptions {
  /** Chapitre validé automatiquement quand le score atteint le seuil de réussite. */
  completeSlug?: string;
}

interface QuizState {
  index: number;
  selected: number | null;
  locked: boolean;
  finished: boolean;
  started: boolean;
}

interface ActiveQuestion {
  question: QuizQuestion;
  originalIndex: number;
}

const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

// État vide accessible, pré-rendu dans la page tant que le quiz n’a pas commencé.
function renderQuizStart(): string {
  return `<div class="quiz-start">
    <div class="quiz-start-art" aria-hidden="true">
      <span class="quiz-start-slime">${slimeMark(86)}</span>
      <span class="quiz-start-status">Pas encore commencé</span>
    </div>
    <div class="quiz-start-copy">
      <h3 class="quiz-start-title" tabindex="-1">Prêt à te tester ?</h3>
      <button class="btn btn-primary" type="button" data-quiz-start>${icon('play')} Commencer le quiz</button>
    </div>
  </div>`;
}

export function renderQuiz(questions: QuizQuestion[], id: string, options: QuizOptions = {}): string {
  return `<section class="quiz-card" data-quiz data-quiz-id="${escapeHtml(id)}" aria-labelledby="${escapeHtml(id)}-title">
    <div class="quiz-top">
      <div>
        <p class="quiz-eyebrow">Quiz</p>
        <h2 id="${escapeHtml(id)}-title">${escapeHtml(options.title ?? 'Vérifie tes acquis')}</h2>
        ${options.intro ? `<p class="quiz-intro">${options.intro}</p>` : ''}
      </div>
      <span class="quiz-badge">${questions.length} question${questions.length > 1 ? 's' : ''}</span>
    </div>
    <div class="quiz-track" aria-hidden="true"><span data-quiz-track style="width:0%"></span></div>
    <p class="sr-only" data-quiz-live role="status" aria-live="polite" aria-atomic="true"></p>
    <div class="quiz-content" data-quiz-content>${renderQuizStart()}</div>
  </section>`;
}

export function setupQuiz(
  root: ParentNode,
  questions: QuizQuestion[],
  id: string,
  options: QuizSetupOptions = {},
): void {
  const quiz = root.querySelector<HTMLElement>('[data-quiz]');
  if (!quiz || questions.length === 0) return;

  const content = quiz.querySelector<HTMLElement>('[data-quiz-content]');
  const track = quiz.querySelector<HTMLElement>('[data-quiz-track]');
  const live = quiz.querySelector<HTMLElement>('[data-quiz-live]');
  if (!content || !track) return;

  const allEntries: ActiveQuestion[] = questions.map((question, originalIndex) => ({
    question,
    originalIndex,
  }));
  let active: ActiveQuestion[] = [...allEntries];
  // Réponses indexées sur le quiz complet : « Refaire mes erreurs » met à jour
  // les réponses manquées sans repartir de zéro.
  const answers: Array<number | undefined> = [];

  const state: QuizState = {
    index: 0,
    selected: null,
    locked: false,
    finished: false,
    started: false,
  };

  const outcome = () => quizOutcome(questions, answers);

  const announce = (message: string): void => {
    if (live) live.textContent = message;
  };

  const focusQuizElement = (selector: string): void => {
    content.querySelector<HTMLElement>(selector)?.focus();
  };

  const resetQuiz = (label: string, clearAnswers: boolean): void => {
    if (clearAnswers) answers.length = 0;
    state.index = 0;
    state.selected = null;
    state.locked = false;
    state.finished = false;
    state.started = true;
    renderQuestion('first-option');
    announce(`${label}. Question 1 sur ${active.length}.`);
  };

  const renderResult = (result: ReturnType<typeof outcome>, passed: boolean): void => {
    const { score: resultScore, total, percent, wrongCount: wrong } = result;
    const message =
      percent === 100
        ? 'Sans faute. Tu peux passer au chapitre suivant.'
        : passed
          ? 'Bien joué. Relis les explications des questions manquées, puis continue.'
          : 'Retourne voir les passages correspondants et retente le quiz : c’est comme ça qu’on apprend.';
    const validation = options.completeSlug
      ? passed
        ? `<p class="quiz-validated">${icon('check')} Chapitre validé</p>`
        : `<p class="quiz-result-hint">Obtiens au moins ${QUIZ_PASS_PERCENT} % pour valider le chapitre.</p>`
      : '';

    track.style.width = '100%';

    content.innerHTML = `<div class="quiz-result">
      <div class="score-ring" style="--score:${percent}"><span>${percent}<small>%</small></span></div>
      <div class="quiz-result-copy">
        <p class="quiz-meta">Résultat</p>
        <h3 tabindex="-1" data-quiz-result-heading>${resultScore} / ${total} bonnes réponses</h3>
        <p>${message}</p>
        ${validation}
        <div class="quiz-result-actions">
          ${
            wrong > 0
              ? `<button class="btn btn-primary btn-sm" type="button" data-quiz-retry-wrong>Refaire mes erreurs (${wrong})</button>`
              : ''
          }
          <button class="btn btn-secondary btn-sm" type="button" data-quiz-retry>Recommencer</button>
        </div>
      </div>
    </div>
    <details class="quiz-review">
      <summary>Revoir les réponses</summary>
      <ol>${questions
        .map((question, index) => {
          const correct = answers[index] === question.correct;
          return `<li class="${correct ? 'is-correct' : 'is-wrong'}">
            <p class="review-question">${escapeHtml(question.question)}</p>
            <p class="review-answer"><strong>Bonne réponse :</strong> ${escapeHtml(
              question.options[question.correct] ?? '',
            )}</p>
            <p class="review-explain">${question.explanation}</p>
          </li>`;
        })
        .join('')}</ol>
    </details>`;
    focusQuizElement('[data-quiz-result-heading]');
    announce(
      `Quiz terminé. ${resultScore} bonnes réponses sur ${total}, ${percent} pour cent. ${message}${
        options.completeSlug && passed ? ' Chapitre validé.' : ''
      }`,
    );
  };

  const finishQuiz = (): void => {
    state.finished = true;
    const result = outcome();
    recordQuiz(id, result.score, result.total);
    const passed = options.completeSlug ? isQuizPassed(result.percent) : false;
    if (options.completeSlug && passed && !isComplete(options.completeSlug)) {
      markComplete(options.completeSlug);
    }
    renderResult(result, passed);
  };

  const renderQuestion = (focus?: 'selected' | 'action' | 'question' | 'first-option'): void => {
    const entry = active[state.index];
    if (!entry) return;
    const { question } = entry;

    const progress = (state.index / active.length) * 100;
    track.style.width = `${progress}%`;

    content.innerHTML = `<div class="quiz-question-wrap">
      <p class="quiz-meta">Question ${state.index + 1} sur ${active.length}</p>
      <h3 class="quiz-question" tabindex="-1">${escapeHtml(question.question)}</h3>
      <p class="quiz-hint">Touches 1 à ${question.options.length} pour choisir, Entrée pour valider.</p>
      ${question.code ? renderCode({ code: question.code, compact: true }) : ''}
      <div class="quiz-options" role="group" aria-label="Choisis une réponse">
        ${question.options
          .map((option, index) => {
            const isCorrect = state.locked && index === question.correct;
            const isWrong = state.locked && index === state.selected && index !== question.correct;
            const isSelected = !state.locked && index === state.selected;
            const stateText = isCorrect ? 'Bonne réponse' : isWrong ? 'Réponse choisie, incorrecte' : '';
            return `<button class="quiz-option${isSelected ? ' is-selected' : ''}${isCorrect ? ' is-correct' : ''}${
              isWrong ? ' is-wrong' : ''
            }" type="button" data-quiz-option="${index}" aria-pressed="${isSelected}" aria-keyshortcuts="${
              index + 1
            }" ${state.locked ? 'disabled' : ''}>
              <span class="option-key">${letters[index] ?? index + 1}</span>
              <span class="option-text">${escapeHtml(option)}${
                stateText ? `<span class="sr-only"> (${stateText})</span>` : ''
              }</span>
              <span class="option-mark" aria-hidden="true"></span>
            </button>`;
          })
          .join('')}
      </div>
      <div class="quiz-feedback" data-quiz-feedback ${state.locked ? '' : 'hidden'}>
        ${
          state.locked
            ? `<p class="feedback-title ${state.selected === question.correct ? 'is-success' : 'is-error'}">${
                state.selected === question.correct ? 'Bonne réponse.' : 'Pas tout à fait.'
              }</p>
              <p class="feedback-text">${question.explanation}</p>`
            : ''
        }
      </div>
      <div class="quiz-actions">
        <button class="btn btn-primary" type="button" data-quiz-action ${
          state.locked || state.selected !== null ? '' : 'disabled'
        }>
          ${
            state.locked
              ? state.index === active.length - 1
                ? 'Voir mon score'
                : 'Question suivante'
              : 'Valider ma réponse'
          }
        </button>
      </div>
    </div>`;

    if (focus === 'selected' && state.selected !== null) {
      focusQuizElement(`[data-quiz-option="${state.selected}"]`);
    } else if (focus === 'action') {
      focusQuizElement('[data-quiz-action]');
    } else if (focus === 'question') {
      focusQuizElement('.quiz-question');
    } else if (focus === 'first-option') {
      focusQuizElement('[data-quiz-option]');
    }
  };

  const selectOption = (index: number): void => {
    const entry = active[state.index];
    if (!entry) return;
    const { question } = entry;
    state.selected = index;
    renderQuestion('selected');
    announce(`Option ${index + 1} sélectionnée : ${question.options[index] ?? ''}. Appuie sur Entrée pour valider.`);
  };

  const validateAnswer = (): void => {
    const entry = active[state.index];
    if (!entry || state.selected === null || state.locked) return;
    const { question } = entry;
    state.locked = true;
    answers[entry.originalIndex] = state.selected;
    renderQuestion('action');
    const correct = state.selected === question.correct;
    announce(
      `${
        correct ? 'Bonne réponse.' : `Pas tout à fait. Bonne réponse : ${question.options[question.correct] ?? ''}.`
      } ${question.explanation} Question ${state.index + 1} sur ${active.length} validée.`,
    );
  };

  quiz.addEventListener('keydown', (event) => {
    if (!state.started || state.locked || state.finished) return;
    const target = event.target as Element | null;
    // Entrée sur une option déjà choisie valide la réponse.
    if (event.key === 'Enter' && state.selected !== null && target?.closest('[data-quiz-option]')) {
      event.preventDefault();
      validateAnswer();
      return;
    }
    const optionIndex = Number(event.key) - 1;
    const question = active[state.index]?.question;
    if (!question || !Number.isInteger(optionIndex) || optionIndex < 0 || optionIndex >= question.options.length)
      return;
    event.preventDefault();
    selectOption(optionIndex);
  });

  content.addEventListener('click', (event) => {
    const target = event.target as Element;

    if (target.closest('[data-quiz-start]')) {
      state.started = true;
      renderQuestion('question');
      announce(`Quiz commencé. Question 1 sur ${active.length}.`);
      return;
    }

    const option = target.closest<HTMLElement>('[data-quiz-option]');
    if (option && !state.locked) {
      const index = Number(option.dataset.quizOption);
      if (!Number.isNaN(index)) selectOption(index);
      return;
    }

    const action = target.closest<HTMLElement>('[data-quiz-action]');
    if (action) {
      if (state.finished) return;

      if (!state.locked) {
        validateAnswer();
        return;
      }

      if (state.index < active.length - 1) {
        state.index += 1;
        state.selected = null;
        state.locked = false;
        renderQuestion('question');
        announce(`Question ${state.index + 1} sur ${active.length}.`);
      } else {
        finishQuiz();
      }
      return;
    }

    if (target.closest('[data-quiz-retry-wrong]')) {
      const wrong = allEntries.filter((entry) => answers[entry.originalIndex] !== entry.question.correct);
      if (wrong.length === 0) return;
      active = wrong;
      resetQuiz('Refaire mes erreurs', false);
      return;
    }

    if (target.closest('[data-quiz-retry]')) {
      active = [...allEntries];
      resetQuiz('Recommencer', true);
    }
  });

  if (!content.querySelector('[data-quiz-start]')) {
    content.innerHTML = renderQuizStart();
  }
  track.style.width = '0%';
}
