// Régénère src/data/catalog.json à partir des modules de chapitres.
// Utilisé par `npm run catalog:build`; le test d'intégrité vérifie qu'il est à jour.
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const mod = await server.ssrLoadModule('/src/data/all.ts');
  const lessons = mod.buildLessonCatalog();
  const target = resolve(root, 'src/data/catalog.json');
  writeFileSync(target, `${JSON.stringify({ lessons }, null, 2)}\n`, 'utf8');
  console.log(`catalog.json : ${lessons.length} chapitres.`);
} finally {
  await server.close();
}
