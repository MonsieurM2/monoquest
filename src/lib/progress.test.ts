import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  completedCount,
  getNote,
  getProgress,
  getProgressIssue,
  isComplete,
  markComplete,
  nextLesson,
  recordQuiz,
  resetProgress,
  saveNote,
  setLastLesson,
} from './progress';

function createStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => void values.delete(key),
    setItem: (key, value) => void values.set(key, String(value)),
  };
}

describe('progression locale', () => {
  let storage: Storage;
  let events: EventTarget;

  beforeEach(() => {
    storage = createStorage();
    events = new EventTarget();
    vi.stubGlobal('localStorage', storage);
    vi.stubGlobal('window', events);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('part d’une progression vide et tolère un stockage corrompu', () => {
    expect(getProgress()).toEqual({ completed: [], quizzes: {}, lastLesson: null });
    storage.setItem('monoquest.progress.v1', '{pas du json');
    expect(getProgress()).toEqual({ completed: [], quizzes: {}, lastLesson: null });
    storage.setItem('monoquest.progress.v1', JSON.stringify({ completed: ['a', 3], quizzes: 'x', lastLesson: 4 }));
    expect(getProgress()).toEqual({ completed: ['a'], quizzes: {}, lastLesson: null });
  });

  it('enregistre, retire et compte les chapitres terminés', () => {
    const listener = vi.fn();
    events.addEventListener('progress:change', listener);
    markComplete('monogame');
    markComplete('game1');
    expect(isComplete('monogame')).toBe(true);
    expect(completedCount(['monogame', 'game1', 'scenes'])).toBe(2);
    expect(getProgress().lastLesson).toBe('game1');
    expect(listener).toHaveBeenCalledTimes(2);

    markComplete('monogame', false);
    expect(isComplete('monogame')).toBe(false);
    expect(getProgress().lastLesson).toBe('monogame');
  });

  it('mémorise le dernier chapitre sans réécrire inutilement', () => {
    const listener = vi.fn();
    events.addEventListener('progress:change', listener);
    setLastLesson('scenes');
    setLastLesson('scenes');
    expect(getProgress().lastLesson).toBe('scenes');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('ne garde que le meilleur score de quiz', () => {
    recordQuiz('lesson-monogame', 2, 4);
    const first = getProgress().quizzes['lesson-monogame'];
    expect(first).toMatchObject({ score: 2, total: 4 });
    expect(first.date).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    recordQuiz('lesson-monogame', 1, 4);
    expect(getProgress().quizzes['lesson-monogame'].score).toBe(2);
    recordQuiz('lesson-monogame', 4, 4);
    expect(getProgress().quizzes['lesson-monogame'].score).toBe(4);
  });

  it('sauvegarde et efface les notes personnelles', () => {
    expect(getNote('game1')).toBe('');
    saveNote('game1', 'Relire Initialize');
    expect(getNote('game1')).toBe('Relire Initialize');
    saveNote('game1', '   ');
    expect(getNote('game1')).toBe('');
  });

  it('réinitialise la progression et les notes', () => {
    const listener = vi.fn();
    events.addEventListener('progress:change', listener);
    markComplete('game1');
    saveNote('game1', 'Note');
    resetProgress();
    expect(getProgress()).toEqual({ completed: [], quizzes: {}, lastLesson: null });
    expect(getNote('game1')).toBe('');
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('suggère le prochain chapitre non terminé', () => {
    expect(nextLesson(['a', 'b', 'c'])).toBe('a');
    markComplete('a');
    expect(nextLesson(['a', 'b', 'c'])).toBe('b');
    markComplete('b');
    markComplete('c');
    expect(nextLesson(['a', 'b', 'c'])).toBe('c');
    expect(nextLesson([])).toBeNull();
  });

  it('reste fonctionnel si le stockage est indisponible', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(getProgress()).toEqual({ completed: [], quizzes: {}, lastLesson: null });
    expect(() => markComplete('game1')).not.toThrow();
    expect(() => saveNote('game1', 'Note')).not.toThrow();
    expect(getNote('game1')).toBe('');
  });

  it('signale une progression corrompue et ne garde que les données valides', () => {
    storage.setItem('monoquest.progress.v1', '{invalide');
    expect(getProgressIssue()).toBe('corrupt');
    expect(getProgress()).toEqual({ completed: [], quizzes: {}, lastLesson: null });

    storage.setItem(
      'monoquest.progress.v1',
      JSON.stringify({
        completed: [1, 'game1'],
        quizzes: { casse: { score: 'x' }, ok: { score: 2, total: 4, date: '2026-01-01' } },
        lastLesson: 3,
      }),
    );
    expect(getProgressIssue()).toBe('corrupt');
    expect(getProgress().completed).toEqual(['game1']);
    expect(getProgress().quizzes).toEqual({ ok: { score: 2, total: 4, date: '2026-01-01' } });
    expect(getProgress().lastLesson).toBeNull();

    storage.setItem('monoquest.progress.v1', JSON.stringify({ completed: 'game1' }));
    expect(getProgressIssue()).toBe('corrupt');

    storage.setItem(
      'monoquest.progress.v1',
      JSON.stringify({ completed: ['game1'], quizzes: {}, lastLesson: 'game1' }),
    );
    expect(getProgressIssue()).toBeNull();
  });

  it('ne lève pas d’erreur si localStorage.setItem échoue (quota, mode privé)', () => {
    vi.spyOn(storage, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    expect(() => markComplete('game1')).not.toThrow();
    expect(() => recordQuiz('quiz-x', 1, 2)).not.toThrow();
    expect(() => saveNote('game1', 'Note')).not.toThrow();
    expect(() => setLastLesson('game1')).not.toThrow();
  });
});
