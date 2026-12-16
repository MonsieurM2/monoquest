const STORAGE_KEY = 'monoquest.progress.v1';
const NOTES_KEY = 'monoquest.notes.v1';

export interface QuizResult {
  score: number;
  total: number;
  date: string;
}

export interface Progress {
  completed: string[];
  quizzes: Record<string, QuizResult>;
  lastLesson: string | null;
}

const empty = (): Progress => ({ completed: [], quizzes: {}, lastLesson: null });

function readStorage(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  } catch {
    // Storage may be unavailable (private mode, quota); the UI stays functional.
  }
}

function removeStorage(key: string): void {
  try {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  } catch {
    // Storage may be unavailable; nothing to clean.
  }
}

function emitProgressChange(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('progress:change'));
  }
}

function sanitizeQuizzes(value: unknown): Record<string, QuizResult> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const result: Record<string, QuizResult> = {};
  for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
    const { score, total, date } = entry as Record<string, unknown>;
    if (
      typeof score === 'number' &&
      Number.isFinite(score) &&
      typeof total === 'number' &&
      Number.isFinite(total) &&
      typeof date === 'string'
    ) {
      result[key] = { score, total, date };
    }
  }
  return result;
}

function parseStoredProgress(raw: string | null): { progress: Progress; corrupt: boolean } {
  if (!raw) return { progress: empty(), corrupt: false };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { progress: empty(), corrupt: true };
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { progress: empty(), corrupt: true };
  }
  const data = parsed as Record<string, unknown>;
  const completedRaw = data.completed;
  const quizzesRaw = data.quizzes;
  const lastRaw = data.lastLesson;
  const quizzes = sanitizeQuizzes(quizzesRaw);
  const corrupt =
    (completedRaw !== undefined && !Array.isArray(completedRaw)) ||
    (Array.isArray(completedRaw) && completedRaw.some((item) => typeof item !== 'string')) ||
    (quizzesRaw !== undefined &&
      (quizzesRaw === null ||
        typeof quizzesRaw !== 'object' ||
        Array.isArray(quizzesRaw) ||
        Object.keys(quizzes).length !== Object.keys(quizzesRaw as object).length)) ||
    (lastRaw !== undefined && lastRaw !== null && typeof lastRaw !== 'string');

  return {
    progress: {
      completed: Array.isArray(completedRaw)
        ? completedRaw.filter((item): item is string => typeof item === 'string')
        : [],
      quizzes,
      lastLesson: typeof lastRaw === 'string' ? lastRaw : null,
    },
    corrupt,
  };
}

export function getProgress(): Progress {
  return parseStoredProgress(readStorage(STORAGE_KEY)).progress;
}

// Signale des données locales illisibles ou d'une forme inattendue.
export function getProgressIssue(): 'corrupt' | null {
  return parseStoredProgress(readStorage(STORAGE_KEY)).corrupt ? 'corrupt' : null;
}

function save(progress: Progress): void {
  writeStorage(STORAGE_KEY, JSON.stringify(progress));
  emitProgressChange();
}

export function isComplete(slug: string): boolean {
  return getProgress().completed.includes(slug);
}

export function markComplete(slug: string, complete = true): void {
  const progress = getProgress();
  const set = new Set(progress.completed);
  if (complete) set.add(slug);
  else set.delete(slug);
  progress.completed = [...set];
  progress.lastLesson = slug;
  save(progress);
}

export function setLastLesson(slug: string): void {
  const progress = getProgress();
  if (progress.lastLesson === slug) return;
  progress.lastLesson = slug;
  save(progress);
}

export function recordQuiz(id: string, score: number, total: number): void {
  const progress = getProgress();
  const previous = progress.quizzes[id];
  if (!previous || score > previous.score) {
    progress.quizzes[id] = { score, total, date: new Date().toISOString() };
    save(progress);
  }
}

export function completedCount(slugs: string[]): number {
  const completed = new Set(getProgress().completed);
  return slugs.filter((slug) => completed.has(slug)).length;
}

export function resetProgress(): void {
  removeStorage(STORAGE_KEY);
  removeStorage(NOTES_KEY);
  emitProgressChange();
}

function readNotes(): Record<string, string> {
  try {
    const raw = readStorage(NOTES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') return {};
    return Object.fromEntries(
      Object.entries(parsed as Record<string, unknown>).filter(([, value]) => typeof value === 'string'),
    ) as Record<string, string>;
  } catch {
    return {};
  }
}

export function getNote(slug: string): string {
  return readNotes()[slug] ?? '';
}

export function saveNote(slug: string, text: string): void {
  try {
    const notes = readNotes();
    if (text.trim().length === 0) delete notes[slug];
    else notes[slug] = text;
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    }
  } catch {
    // Storage may be unavailable; the note stays in the textarea only.
  }
}

export function nextLesson(slugs: string[]): string | null {
  const progress = getProgress();
  return slugs.find((slug) => !progress.completed.includes(slug)) ?? slugs[slugs.length - 1] ?? null;
}
