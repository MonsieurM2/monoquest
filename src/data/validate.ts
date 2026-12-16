// Validation de schéma du contenu, exécutée au build et dans les tests.
// Retourne la liste des erreurs ; un tableau vide signifie que le contenu est sain.
import { allLessons } from './all';
import { type Block, type Lesson, MODULES } from './types';

const moduleIds = new Set(MODULES.map((module) => module.id));

function isNonEmpty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateBlock(block: Block, label: string, errors: string[]): void {
  switch (block.t) {
    case 'p':
    case 'quote':
      if (!isNonEmpty(block.html)) errors.push(`${label} : bloc ${block.t} vide`);
      break;
    case 'h2':
    case 'h3':
      if (!isNonEmpty(block.text)) errors.push(`${label} : titre ${block.t} vide`);
      break;
    case 'code':
      if (!isNonEmpty(block.code)) errors.push(`${label} : bloc code vide`);
      break;
    case 'callout':
      if (!isNonEmpty(block.html)) errors.push(`${label} : encadré vide`);
      break;
    case 'list':
    case 'order':
      if (block.items.length === 0) errors.push(`${label} : liste vide`);
      break;
    case 'steps':
      if (block.items.length === 0) errors.push(`${label} : étapes vides`);
      for (const item of block.items) {
        if (!isNonEmpty(item.title) || !isNonEmpty(item.html)) errors.push(`${label} : étape incomplète`);
      }
      break;
    case 'table':
      if (block.head.length === 0) errors.push(`${label} : tableau sans en-tête`);
      for (const row of block.rows) {
        if (row.length !== block.head.length) errors.push(`${label} : ligne de tableau de mauvaise largeur`);
      }
      break;
    case 'image':
      if (!block.src.startsWith('/images/') || !isNonEmpty(block.alt))
        errors.push(`${label} : image sans alt ou chemin invalide`);
      break;
    case 'gallery':
      if (block.items.length === 0) errors.push(`${label} : galerie vide`);
      for (const item of block.items) {
        if (!item.src.startsWith('/images/') || !isNonEmpty(item.alt))
          errors.push(`${label} : image de galerie invalide`);
      }
      break;
  }
}

function validateLesson(lesson: Lesson, errors: string[]): void {
  const label = `chapitre ${lesson.slug || '(sans slug)'}`;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(lesson.slug)) errors.push(`${label} : slug invalide`);
  if (!moduleIds.has(lesson.module)) errors.push(`${label} : module inconnu (${lesson.module})`);
  if (!isNonEmpty(lesson.title) || !isNonEmpty(lesson.navTitle)) errors.push(`${label} : titre manquant`);
  if (!isNonEmpty(lesson.description)) errors.push(`${label} : description manquante`);
  if (!Number.isInteger(lesson.duration) || lesson.duration <= 0 || lesson.duration > 240) {
    errors.push(`${label} : durée invalide (${lesson.duration})`);
  }
  if (lesson.objectives.length === 0) errors.push(`${label} : objectifs manquants`);
  if (lesson.blocks.length === 0) errors.push(`${label} : contenu vide`);
  lesson.blocks.forEach((block) => {
    validateBlock(block, label, errors);
  });

  if (lesson.quiz.length === 0) errors.push(`${label} : quiz vide`);
  for (const question of lesson.quiz) {
    if (!isNonEmpty(question.question) || !isNonEmpty(question.explanation)) {
      errors.push(`${label} : question ou explication vide`);
    }
    if (question.options.length < 2) errors.push(`${label} : moins de deux options`);
    if (question.options.some((option) => !isNonEmpty(option))) errors.push(`${label} : option vide`);
    if (new Set(question.options).size !== question.options.length) {
      errors.push(`${label} : options en double`);
    }
    if (!Number.isInteger(question.correct) || question.correct < 0 || question.correct >= question.options.length) {
      errors.push(`${label} : index de bonne réponse hors bornes (${question.correct})`);
    }
  }

  for (const exercise of lesson.exercises) {
    if (!['Facile', 'Intermédiaire', 'Défi'].includes(exercise.level)) {
      errors.push(`${label} : niveau d’exercice invalide (${exercise.level})`);
    }
    if (!isNonEmpty(exercise.title) || !isNonEmpty(exercise.prompt)) {
      errors.push(`${label} : exercice incomplet`);
    }
  }

  for (const source of lesson.sources ?? []) {
    if (!isNonEmpty(source.label) || !/^https:\/\//.test(source.url)) {
      errors.push(`${label} : source invalide (${source.label})`);
    }
  }
}

export function validateContent(lessons: Lesson[] = allLessons): string[] {
  const errors: string[] = [];
  const slugs = new Set<string>();
  const chapters = new Set<number>();

  for (const lesson of lessons) {
    validateLesson(lesson, errors);
    if (slugs.has(lesson.slug)) errors.push(`slug en double : ${lesson.slug}`);
    slugs.add(lesson.slug);
    if (chapters.has(lesson.chapter)) errors.push(`chapitre en double : ${lesson.chapter}`);
    chapters.add(lesson.chapter);
  }

  const sorted = [...lessons].sort((a, b) => a.chapter - b.chapter);
  sorted.forEach((lesson, index) => {
    if (lesson.chapter !== index + 1) {
      errors.push(`chapitres non ordonnés : attendu ${index + 1}, trouvé ${lesson.chapter} (${lesson.slug})`);
    }
  });
  for (const module of MODULES) {
    const moduleLessons = sorted.filter((lesson) => lesson.module === module.id);
    if (moduleLessons.length === 0) errors.push(`module sans chapitre : ${module.id}`);
    const moduleChapters = moduleLessons.map((lesson) => lesson.chapter);
    if (moduleChapters.some((chapter, index) => index > 0 && chapter < moduleChapters[index - 1])) {
      errors.push(`chapitres du module ${module.id} désordonnés`);
    }
  }

  return errors;
}
