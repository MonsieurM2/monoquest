import { describe, expect, it } from 'vitest';
import { isQuizPassed, QUIZ_PASS_PERCENT, quizOutcome, quizScore } from './quiz-score';

const questions = [{ correct: 1 }, { correct: 0 }, { correct: 2 }];

describe('calcul des scores de quiz', () => {
  it('compte les bonnes réponses et ignore les réponses manquantes', () => {
    expect(quizScore(questions, [1, 0, 2])).toBe(3);
    expect(quizScore(questions, [1, 1, undefined])).toBe(1);
    expect(quizScore(questions, [])).toBe(0);
  });

  it('calcule le pourcentage arrondi et le nombre d’erreurs', () => {
    expect(quizOutcome(questions, [1, 0, 0])).toEqual({ score: 2, total: 3, percent: 67, wrongCount: 1 });
    expect(quizOutcome(questions, [1, 0, 2])).toEqual({ score: 3, total: 3, percent: 100, wrongCount: 0 });
  });

  it('gère un quiz vide sans division par zéro', () => {
    expect(quizOutcome([], [])).toEqual({ score: 0, total: 0, percent: 0, wrongCount: 0 });
  });

  it('valide un chapitre à partir de 70 %', () => {
    expect(QUIZ_PASS_PERCENT).toBe(70);
    expect(isQuizPassed(69)).toBe(false);
    expect(isQuizPassed(70)).toBe(true);
    expect(isQuizPassed(100)).toBe(true);
  });
});
