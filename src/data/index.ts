import catalog from './catalog.json';
import { type Lesson, type LessonMeta, MODULES, type ModuleId } from './types';

export type { Lesson, LessonMeta, ModuleId };
export { MODULES };

// Catalogue léger : tout ce qu'il faut pour l'accueil, le parcours, la
// navigation et les métadonnées, sans embarquer le contenu des 25 chapitres.
export const lessons: LessonMeta[] = catalog.lessons as LessonMeta[];
export const lessonSlugs = lessons.map((lesson) => lesson.slug);

export function getLessonMeta(slug: string): LessonMeta | undefined {
  return lessons.find((lesson) => lesson.slug === slug);
}

export function lessonsByModule(moduleId: ModuleId): LessonMeta[] {
  return lessons.filter((lesson) => lesson.module === moduleId);
}

export function getModule(id: ModuleId) {
  return MODULES.find((module) => module.id === id)!;
}

export function lessonNeighbours(slug: string): { previous: LessonMeta | null; next: LessonMeta | null } {
  const index = lessons.findIndex((lesson) => lesson.slug === slug);
  return {
    previous: index > 0 ? lessons[index - 1] : null,
    next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
  };
}

const moduleLoaders: Record<ModuleId, () => Promise<Lesson[]>> = {
  demarrer: async () => (await import('./modules/demarrer')).demarrerLessons,
  fondations: async () => (await import('./modules/fondations')).fondationsLessons,
  gameplay: async () => (await import('./modules/gameplay')).gameplayLessons,
  pro: async () => (await import('./modules/pro')).proLessons,
  bonus: async () => (await import('./modules/bonus')).bonusLessons,
};

// Charge uniquement le module qui contient le chapitre demandé.
export async function loadLesson(slug: string): Promise<Lesson | undefined> {
  const meta = getLessonMeta(slug);
  if (!meta) return undefined;
  const moduleLessons = await moduleLoaders[meta.module]();
  return moduleLessons.find((lesson) => lesson.slug === slug);
}

export async function loadAllLessons(): Promise<Lesson[]> {
  const modules = await Promise.all(Object.values(moduleLoaders).map((load) => load()));
  return modules.flat().sort((a, b) => a.chapter - b.chapter);
}

export const totalQuizQuestions = lessons.reduce((sum, lesson) => sum + lesson.quizCount, 0);
export const totalExercises = lessons.reduce((sum, lesson) => sum + lesson.exerciseCount, 0);
export const totalMinutes = lessons.reduce((sum, lesson) => sum + lesson.duration, 0);
