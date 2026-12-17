import type { QuizQuestion } from '../data/types';
import { escapeHtml, icon, slimeMark } from '../lib/dom';
import { recordQuiz } from '../lib/progress';
import { quizOutcome } from '../lib/quiz-score';
import { renderCode } from './blocks';

interface QuizOptions {
  title?: string;
  intro?: string;
}

interface QuizState {
  index: number;
  selected: number | null;
  locked: boolean;
  answers: number[];
  finished: boolean;
  started: boolean;
}

const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

// État vide accessible, pré-rendu dans la page tant que le quiz n’a pas commencé.
function renderQuizStart(questions: QuizQuestion[]): string {
  const count = questions.length;
  return `<div class="quiz-start">
    <div class="quiz-start-art" aria-hidden="true">
      <span class="quiz-start-slime">${slimeMark(86)}</span>
      <span class="quiz-start-status">Pas encore commencé</span>
    </div>
    <div class="quiz-start-copy">
      <p class="quiz-meta">${count} question${count > 1 ? 's' : ''} ${count > 1 ? 't’attendent' : 't’attend'}</p>
      <h3 class="quiz-start-title" tabindex="-1">Prêt à te tester ?</h3>
      <p class="quiz-start-text">
        Chaque réponse est expliquée, sans chronomètre. Tu peux recommencer autant de fois que tu veux :
        seul ton meilleur score est conservé dans ce navigateur.
      </p>
      <ul class="quiz-start-points">
        <li>${icon('check')} ${count} question${count > 1 ? 's' : ''} à choix unique</li>
        <li>${icon('lightbulb')} Une explication après chaque réponse</li>
        <li>${icon('reset')} Recommencer ou refaire seulement tes erreurs</li>
      </ul>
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
    <div class="quiz-content" data-quiz-content>${renderQuizStart(questions)}</div>
  </section>`;
}

export function setupQuiz(root: ParentNode, questions: QuizQuestion[], id: string): void {
  const quiz = root.querySelector<HTMLElement>('[data-quiz]');
  if (!quiz || questions.length === 0) return;

  const content = quiz.querySelector<HTMLElement>('[data-quiz-content]');
  const track = quiz.querySelector<HTMLElement>('[data-quiz-track]');
  const live = quiz.querySelector<HTMLElement>('[data-quiz-live]');
  if (!content || !track) return;

  let activeQuestions = [...questions];

  const state: QuizState = {
    index: 0,
    selected: null,
    locked: false,
    answers: [],
    finished: false,
    started: false,
  };

  const outcome = () => quizOutcome(activeQuestions, state.answers);

  const announce = (message: string): void => {
    if (live) live.textContent = message;
  };

  const focusQuizElement = (selector: string): void => {
    content.querySelector<HTMLElement>(selector)?.focus();
  };

  const resetQuiz = (): void => {
    state.index = 0;
    state.selected = null;
    state.locked = false;
    state.answers = [];
    state.finished = false;
    state.started = true;
    renderQuestion('first-option');
    announce(`Recommencer. Question 1 sur ${activeQuestions.length}.`);
  };

  const renderResult = (): void => {
    const { score: result, total, percent, wrongCount: wrong } = outcome();
    const isFullQuiz = total === questions.length;
    const message =
      percent === 100
        ? 'Sans faute. Tu peux passer au chapitre suivant.'
        : percent >= 70
          ? 'Bien joué. Relis les explications des questions manquées, puis continue.'
          : 'Retourne voir les passages correspondants et retente le quiz : c’est comme ça qu’on apprend.';

    track.style.width = '100%';

    content.innerHTML = `<div class="quiz-result">
      <div class="score-ring" style="--score:${percent}"><span>${percent}<small>%</small></span></div>
      <div class="quiz-result-copy">
        <p class="quiz-meta">Résultat</p>
        <h3 tabindex="-1" data-quiz-result-heading>${result} / ${total} bonnes réponses</h3>
        <p>${message}</p>
        <div class="quiz-result-actions">
          ${
            isFullQuiz && wrong > 0
              ? `<button class="btn btn-primary btn-sm" type="button" data-quiz-retry-wrong>Refaire mes erreurs (${wrong})</button>`
              : ''
          }
          <button class="btn btn-secondary btn-sm" type="button" data-quiz-retry>Recommencer</button>
        </div>
      </div>
    </div>
    <details class="quiz-review">
      <summary>Revoir les réponses</summary>
      <ol>${activeQuestions
        .map((question, index) => {
          const correct = state.answers[index] === question.correct;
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
    announce(`Quiz terminé. ${result} bonnes réponses sur ${total}, ${percent} pour cent. ${message}`);
  };

  const renderQuestion = (focus?: 'selected' | 'action' | 'question' | 'first-option'): void => {
    const question = activeQuestions[state.index];
    if (!question) return;

    const progress = (state.index / activeQuestions.length) * 100;
    track.style.width = `${progress}%`;

    content.innerHTML = `<div class="quiz-question-wrap">
      <p class="quiz-meta">Question ${state.index + 1} sur ${activeQuestions.length}</p>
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
              ? state.index === activeQuestions.length - 1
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
    const question = activeQuestions[state.index];
    if (!question) return;
    state.selected = index;
    renderQuestion('selected');
    announce(`Option ${index + 1} sélectionnée : ${question.options[index] ?? ''}. Appuie sur Entrée pour valider.`);
  };

  const validateAnswer = (): void => {
    const question = activeQuestions[state.index];
    if (!question || state.selected === null || state.locked) return;
    state.locked = true;
    state.answers[state.index] = state.selected;
    renderQuestion('action');
    const correct = state.selected === question.correct;
    announce(
      `${
        correct ? 'Bonne réponse.' : `Pas tout à fait. Bonne réponse : ${question.options[question.correct] ?? ''}.`
      } ${question.explanation} Question ${state.index + 1} sur ${activeQuestions.length} validée.`,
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
    const question = activeQuestions[state.index];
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
      announce(`Quiz commencé. Question 1 sur ${activeQuestions.length}.`);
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

      if (state.index < activeQuestions.length - 1) {
        state.index += 1;
        state.selected = null;
        state.locked = false;
        renderQuestion('question');
        announce(`Question ${state.index + 1} sur ${activeQuestions.length}.`);
      } else {
        state.finished = true;
        const { score } = outcome();
        if (activeQuestions.length === questions.length) {
          recordQuiz(id, score, questions.length);
        }
        renderResult();
      }
      return;
    }

    if (target.closest('[data-quiz-retry-wrong]')) {
      const wrong = activeQuestions.filter((question, index) => state.answers[index] !== question.correct);
      if (wrong.length === 0) return;
      activeQuestions = wrong;
      resetQuiz();
      return;
    }

    if (target.closest('[data-quiz-retry]')) {
      activeQuestions = [...questions];
      resetQuiz();
    }
  });

  if (!content.querySelector('[data-quiz-start]')) {
    content.innerHTML = renderQuizStart(activeQuestions);
  }
  track.style.width = '0%';
}
