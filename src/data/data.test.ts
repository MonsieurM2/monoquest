import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { allLessons, buildLessonCatalog, totalExercises, totalMinutes, totalQuizQuestions } from './all';
import catalog from './catalog.json';
import { csharpBlocks, csharpQuiz } from './csharp';
import { examQuestions } from './exam';
import { commonErrors, faqItems, glossaryTerms } from './glossary';
import { expressSteps, moduleSheets } from './revision';
import { type Block, type LessonMeta, MODULES } from './types';
import { validateContent } from './validate';

const pagePaths = new Set([
  '/',
  '/parcours',
  '/bases-csharp',
  '/quiz-final',
  '/ressources',
  '/revision',
  '/glossaire',
  '/credits',
]);
const lessonSlugs = new Set(allLessons.map((lesson) => lesson.slug));
const moduleIds = new Set(MODULES.map((module) => module.id));

function blockHtml(blocks: Block[]): string[] {
  const html: string[] = [];
  for (const block of blocks) {
    switch (block.t) {
      case 'p':
      case 'quote':
        html.push(block.html);
        break;
      case 'callout':
        html.push(block.html);
        break;
      case 'list':
      case 'order':
        html.push(...block.items);
        break;
      case 'steps':
        html.push(...block.items.map((item) => item.html));
        break;
      case 'table':
        html.push(...block.head, ...block.rows.flat());
        break;
      case 'image':
        html.push(block.alt, block.caption ?? '');
        break;
      case 'gallery':
        html.push(...block.items.flatMap((item) => [item.alt, item.caption ?? '']));
        break;
      default:
        break;
    }
  }
  return html;
}

function imageSources(blocks: Block[]): string[] {
  return blocks.flatMap((block) => {
    if (block.t === 'image') return [block.src];
    if (block.t === 'gallery') return block.items.map((item) => item.src);
    return [];
  });
}

function internalLinks(html: string): string[] {
  return [...html.matchAll(/href="(\/[^"#]*)(?:#[^"]*)?"/g)].map((match) => match[1] ?? '');
}

function isValidInternalPath(path: string): boolean {
  if (pagePaths.has(path)) return true;
  if (path.startsWith('/images/')) return existsSync(resolve(process.cwd(), 'public', path.slice(1)));
  const lesson = path.match(/^\/cours\/([a-z0-9-]+)$/);
  return Boolean(lesson?.[1] && lessonSlugs.has(lesson[1]));
}

function validateQuestions(
  questions: { question: string; options: string[]; correct: number; explanation: string }[],
  label: string,
) {
  expect(questions.length, label).toBeGreaterThan(0);
  for (const question of questions) {
    expect(question.question.trim(), label).not.toBe('');
    expect(question.options.length, `${label} : ${question.question}`).toBeGreaterThanOrEqual(2);
    expect(question.correct, `${label} : ${question.question}`).toBeGreaterThanOrEqual(0);
    expect(question.correct, `${label} : ${question.question}`).toBeLessThan(question.options.length);
    expect(question.explanation.trim(), `${label} : ${question.question}`).not.toBe('');
    expect(new Set(question.options).size, `${label} : ${question.question}`).toBe(question.options.length);
  }
}

describe('intégrité du catalogue', () => {
  it('reste synchronisé avec les modules de chapitres', () => {
    expect(catalog.lessons).toEqual(buildLessonCatalog());
  });

  it('contient 25 chapitres numérotés et uniques', () => {
    expect(allLessons).toHaveLength(25);
    expect(allLessons.map((lesson) => lesson.chapter)).toEqual(Array.from({ length: 25 }, (_, index) => index + 1));
    expect(new Set(allLessons.map((lesson) => lesson.slug)).size).toBe(25);
    expect(totalQuizQuestions).toBe(102);
    expect(totalExercises).toBe(71);
    expect(totalMinutes).toBe(865);
  });

  it('couvre les cinq modules, dont les cinq chapitres bonus', () => {
    for (const module of MODULES) {
      expect(moduleIds.has(module.id)).toBe(true);
      expect(
        allLessons.some((lesson) => lesson.module === module.id),
        module.id,
      ).toBe(true);
    }
    const bonus = allLessons.filter((lesson) => lesson.bonus);
    expect(bonus).toHaveLength(5);
    expect(bonus.every((lesson) => lesson.module === 'bonus')).toBe(true);
  });

  it('respecte la forme attendue par l’interface', () => {
    for (const lesson of catalog.lessons as LessonMeta[]) {
      expect(lesson.slug).toMatch(/^[a-z0-9-]+$/);
      expect(lesson.title.trim()).not.toBe('');
      expect(lesson.description.trim()).not.toBe('');
      expect(lesson.duration).toBeGreaterThan(0);
      expect(lesson.quizCount).toBeGreaterThan(0);
      expect(lesson.exerciseCount).toBeGreaterThan(0);
    }
  });
});

describe('validation de schéma', () => {
  it('ne signale aucune erreur sur le contenu livré', () => {
    expect(validateContent()).toEqual([]);
  });

  it('détecte un slug en double, un chapitre désordonné et une bonne réponse hors bornes', () => {
    const sample = allLessons.slice(0, 2).map((lesson) => structuredClone(lesson));
    sample[0]!.quiz[0]!.correct = 99;
    sample[1]!.slug = sample[0]!.slug;
    sample[1]!.chapter = 5;
    const errors = validateContent(sample);
    expect(errors.some((error) => error.includes('hors bornes'))).toBe(true);
    expect(errors.some((error) => error.includes('slug en double'))).toBe(true);
    expect(errors.some((error) => error.includes('non ordonnés'))).toBe(true);
  });
});

describe('intégrité du contenu pédagogique', () => {
  it('fournit objectifs, blocs, quiz et exercices à chaque chapitre', () => {
    for (const lesson of allLessons) {
      expect(lesson.objectives.length, lesson.slug).toBeGreaterThanOrEqual(3);
      expect(lesson.blocks.length, lesson.slug).toBeGreaterThan(5);
      expect(lesson.quiz.length, lesson.slug).toBeGreaterThanOrEqual(4);
      expect(lesson.exercises.length, lesson.slug).toBeGreaterThanOrEqual(2);
      validateQuestions(lesson.quiz, lesson.slug);

      for (const exercise of lesson.exercises) {
        expect(exercise.title.trim(), lesson.slug).not.toBe('');
        expect(exercise.prompt.trim(), lesson.slug).not.toBe('');
        expect(['Facile', 'Intermédiaire', 'Défi']).toContain(exercise.level);
      }
    }
  });

  it('propose des exercices à ordonner cohérents', () => {
    const orderBlocks = allLessons.flatMap((lesson) =>
      lesson.blocks.filter((block): block is Extract<Block, { t: 'order' }> => block.t === 'order'),
    );
    expect(orderBlocks.length).toBeGreaterThanOrEqual(4);
    for (const block of orderBlocks) {
      expect(block.items.length).toBeGreaterThanOrEqual(3);
      expect(block.title.trim()).not.toBe('');
      expect(new Set(block.items).size).toBe(block.items.length);
    }
  });

  it('valide tous les liens internes et les images des chapitres', () => {
    const badLinks: string[] = [];
    const links = [...allLessons.flatMap((lesson) => blockHtml(lesson.blocks)), ...blockHtml(csharpBlocks)].flatMap(
      internalLinks,
    );
    for (const path of links) {
      if (!isValidInternalPath(path)) badLinks.push(path);
    }
    expect(badLinks).toEqual([]);

    const missingImages = [
      ...allLessons.flatMap((lesson) => imageSources(lesson.blocks)),
      ...imageSources(csharpBlocks),
    ].filter((src) => src.startsWith('/images/') && !existsSync(resolve(process.cwd(), 'public', src.slice(1))));
    expect(missingImages).toEqual([]);
  });

  it('valide le guide C#, le quiz final, le glossaire et les fiches de révision', () => {
    expect(examQuestions).toHaveLength(20);
    validateQuestions(examQuestions, 'quiz final');
    expect(csharpQuiz).toHaveLength(8);
    validateQuestions(csharpQuiz, 'guide C#');

    expect(glossaryTerms.length).toBeGreaterThanOrEqual(25);
    expect(new Set(glossaryTerms.map((item) => item.term)).size).toBe(glossaryTerms.length);
    for (const item of glossaryTerms) {
      expect(item.definition.trim()).not.toBe('');
      expect(!item.slug || lessonSlugs.has(item.slug), item.term).toBe(true);
    }
    expect(faqItems).toHaveLength(10);
    expect(commonErrors).toHaveLength(8);
    for (const error of commonErrors) {
      expect(error.symptom.trim()).not.toBe('');
      expect(error.cause.trim()).not.toBe('');
      expect(error.fix.trim()).not.toBe('');
      expect(!error.slug || lessonSlugs.has(error.slug), error.symptom).toBe(true);
    }

    expect(expressSteps).toHaveLength(7);
    for (const step of expressSteps) {
      expect(isValidInternalPath(step.href), step.href).toBe(true);
    }
    expect(moduleSheets).toHaveLength(5);
    for (const sheet of moduleSheets) {
      expect(moduleIds.has(sheet.module)).toBe(true);
      expect(sheet.keyPoints.length).toBeGreaterThan(0);
      expect(sheet.pitfalls.length).toBeGreaterThan(0);
      expect(sheet.checklist.length).toBeGreaterThan(0);
    }
  });

  it('conserve le code C# attendu sur les chapitres clés', () => {
    const lessonSlugsWithCode = allLessons
      .filter((lesson) => lesson.blocks.some((block) => block.t === 'code' && block.lang !== 'bash'))
      .map((lesson) => lesson.slug);
    expect(lessonSlugsWithCode).toContain('game1');
    expect(lessonSlugsWithCode).toContain('sprite-animation');
    expect(lessonSlugsWithCode).toContain('sauvegarde');

    // Les extraits importés en brut ne doivent pas garder de fins de ligne Windows.
    const allCode = allLessons.flatMap((lesson) =>
      lesson.blocks
        .filter((block): block is Extract<Block, { t: 'code' }> => block.t === 'code')
        .map((block) => block.code),
    );
    expect(allCode.every((code) => !code.includes('\r\n'))).toBe(true);
  });
});
