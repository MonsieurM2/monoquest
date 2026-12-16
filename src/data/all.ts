// Accès synchrone à tous les chapitres complets.
// Réservé aux tests et au pré-rendu de build : le navigateur passe par
// `src/data/index.ts`, qui charge les modules à la demande.

import { bonusLessons } from './modules/bonus';
import { demarrerLessons } from './modules/demarrer';
import { fondationsLessons } from './modules/fondations';
import { gameplayLessons } from './modules/gameplay';
import { proLessons } from './modules/pro';
import type { Lesson, LessonMeta, ModuleId } from './types';
import { MODULES } from './types';

export const allLessons: Lesson[] = [
  ...demarrerLessons,
  ...fondationsLessons,
  ...gameplayLessons,
  ...proLessons,
  ...bonusLessons,
].sort((a, b) => a.chapter - b.chapter);

export const allLessonSlugs = allLessons.map((lesson) => lesson.slug);

export function getAllLesson(slug: string): Lesson | undefined {
  return allLessons.find((lesson) => lesson.slug === slug);
}

export function getLessonsByModule(moduleId: ModuleId): Lesson[] {
  return allLessons.filter((lesson) => lesson.module === moduleId);
}

export function getModuleMeta(moduleId: ModuleId) {
  return MODULES.find((module) => module.id === moduleId)!;
}

export function getLessonNeighbours(slug: string): { previous: Lesson | null; next: Lesson | null } {
  const index = allLessons.findIndex((lesson) => lesson.slug === slug);
  return {
    previous: index > 0 ? allLessons[index - 1] : null,
    next: index >= 0 && index < allLessons.length - 1 ? allLessons[index + 1] : null,
  };
}

export function buildLessonCatalog(): LessonMeta[] {
  return allLessons.map((lesson) => ({
    slug: lesson.slug,
    chapter: lesson.chapter,
    module: lesson.module,
    title: lesson.title,
    navTitle: lesson.navTitle,
    description: lesson.description,
    duration: lesson.duration,
    bonus: Boolean(lesson.bonus),
    quizCount: lesson.quiz.length,
    exerciseCount: lesson.exercises.length,
  }));
}

export const totalQuizQuestions = allLessons.reduce((sum, lesson) => sum + lesson.quiz.length, 0);
export const totalExercises = allLessons.reduce((sum, lesson) => sum + lesson.exercises.length, 0);
export const totalMinutes = allLessons.reduce((sum, lesson) => sum + lesson.duration, 0);
