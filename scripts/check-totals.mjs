// Vérifie que les totaux affichés (chapitres, questions, exercices, durée)
// correspondent aux données sources et au catalogue généré.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const errors = [];

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const all = await server.ssrLoadModule('/src/data/all.ts');
  const dataIndex = await server.ssrLoadModule('/src/data/index.ts');
  const examData = await server.ssrLoadModule('/src/data/exam.ts');
  const csharpData = await server.ssrLoadModule('/src/data/csharp.ts');
  const examCount = examData.examQuestions.length;
  const csharpQuizCount = csharpData.csharpQuiz.length;
  const lessons = all.allLessons;
  const chapters = lessons.length;
  const questions = all.totalQuizQuestions;
  const exercises = all.totalExercises;
  const minutes = all.totalMinutes;
  const hours = Math.round(minutes / 60);

  const catalog = JSON.parse(readFileSync(join(root, 'src/data/catalog.json'), 'utf8'));
  if (catalog.lessons.length !== chapters) {
    errors.push(`catalog.json : ${catalog.lessons.length} chapitres au lieu de ${chapters}`);
  }
  if (dataIndex.lessons.length !== chapters) {
    errors.push(`index.ts : ${dataIndex.lessons.length} chapitres au lieu de ${chapters}`);
  }
  if (dataIndex.totalQuizQuestions !== questions) {
    errors.push(`index.ts : ${dataIndex.totalQuizQuestions} questions au lieu de ${questions}`);
  }
  if (dataIndex.totalExercises !== exercises) {
    errors.push(`index.ts : ${dataIndex.totalExercises} exercices au lieu de ${exercises}`);
  }
  if (dataIndex.totalMinutes !== minutes) {
    errors.push(`index.ts : ${dataIndex.totalMinutes} minutes au lieu de ${minutes}`);
  }
  const catalogQuestions = catalog.lessons.reduce((sum, lesson) => sum + lesson.quizCount, 0);
  const catalogExercises = catalog.lessons.reduce((sum, lesson) => sum + lesson.exerciseCount, 0);
  const catalogMinutes = catalog.lessons.reduce((sum, lesson) => sum + lesson.duration, 0);
  if (catalogQuestions !== questions)
    errors.push(`catalog.json : ${catalogQuestions} questions au lieu de ${questions}`);
  if (catalogExercises !== exercises)
    errors.push(`catalog.json : ${catalogExercises} exercices au lieu de ${exercises}`);
  if (catalogMinutes !== minutes) errors.push(`catalog.json : ${catalogMinutes} minutes au lieu de ${minutes}`);

  const homePath = join(dist, 'index.html');
  const coursePath = join(dist, 'parcours/index.html');
  if (!existsSync(homePath) || !existsSync(coursePath)) {
    errors.push('dist incomplet : lance le build avant check-totals');
  } else {
    const home = readFileSync(homePath, 'utf8');
    const course = readFileSync(coursePath, 'utf8');
    if (!home.includes(`<dt>${chapters}</dt><dd>chapitres</dd>`))
      errors.push('accueil : total de chapitres incohérent');
    if (!home.includes(`<dt>${questions}</dt><dd>questions de quiz</dd>`))
      errors.push('accueil : total de questions incohérent');
    if (!home.includes(`<dt>${exercises}</dt><dd>exercices</dd>`))
      errors.push('accueil : total d’exercices incohérent');
    if (!home.includes(`<dt>≈ ${hours} h</dt><dd>de pratique</dd>`)) errors.push('accueil : durée incohérente');
    const homeDescription = `${chapters} chapitres en français, ${questions} questions de quiz et ${exercises} exercices`;
    if (!home.includes(homeDescription)) {
      errors.push('accueil : description meta incohérente');
    }
    if (!course.includes(`${chapters} chapitres, ${questions} questions de quiz et ${exercises} exercices`)) {
      errors.push('parcours : totaux incohérents');
    }
    if (!course.includes(`≈ ${hours} h`)) errors.push('parcours : durée incohérente');

    const examPath = join(dist, 'quiz-final/index.html');
    const csharpPath = join(dist, 'bases-csharp/index.html');
    if (existsSync(examPath)) {
      const examHtml = readFileSync(examPath, 'utf8');
      if (!new RegExp(`\\b${examCount} questions\\b`).test(examHtml)) {
        errors.push(`quiz final : total de questions affiché différent de ${examCount}`);
      }
    }
    if (existsSync(csharpPath)) {
      const csharpHtml = readFileSync(csharpPath, 'utf8');
      if (!new RegExp(`\\b${csharpQuizCount} questions\\b`).test(csharpHtml)) {
        errors.push(`guide C# : total de questions affiché différent de ${csharpQuizCount}`);
      }
    }

    const readme = readFileSync(join(root, 'README.md'), 'utf8');
    for (const expected of [
      `${chapters} chapitres`,
      `${questions} questions de quiz`,
      `${exercises} exercices`,
      `${examCount} questions`,
      `${csharpQuizCount} questions`,
    ]) {
      if (!readme.includes(expected)) errors.push(`README : total absent ou incohérent (${expected})`);
    }
  }

  if (errors.length > 0) {
    for (const error of errors) console.error(`Totaux incohérents : ${error}`);
    process.exitCode = 1;
  } else {
    console.log(
      `Totaux conformes : ${chapters} chapitres, ${questions} questions, ${exercises} exercices, ${minutes} min (≈ ${hours} h).`,
    );
  }
} finally {
  await server.close();
}
