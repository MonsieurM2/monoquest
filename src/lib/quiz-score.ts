// Seuil de réussite d’un quiz de chapitre : il valide le chapitre automatiquement.
export const QUIZ_PASS_PERCENT = 70;

export function isQuizPassed(percent: number): boolean {
  return percent >= QUIZ_PASS_PERCENT;
}

export interface ScorableQuestion {
  correct: number;
}

export interface QuizOutcome {
  score: number;
  total: number;
  percent: number;
  wrongCount: number;
}

export function quizScore(questions: ScorableQuestion[], answers: Array<number | undefined>): number {
  return questions.reduce((total, question, index) => total + (answers[index] === question.correct ? 1 : 0), 0);
}

export function quizOutcome(questions: ScorableQuestion[], answers: Array<number | undefined>): QuizOutcome {
  const total = questions.length;
  const score = quizScore(questions, answers);
  return {
    score,
    total,
    percent: total === 0 ? 0 : Math.round((score / total) * 100),
    wrongCount: total - score,
  };
}
