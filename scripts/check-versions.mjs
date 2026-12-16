// Veille des versions : compare les dépendances npm installées et les versions
// suivies côté contenu (MonoGame, Gum) aux dernières publications connues.
// Usage : node scripts/check-versions.mjs [--strict]
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const strict = process.argv.includes('--strict');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const siteSource = readFileSync(join(root, 'src/data/site.ts'), 'utf8');
const trackedMonoGame = siteSource.match(/MONOGAME_VERSION\s*=\s*'([^']+)'/)?.[1] ?? '?';

const TIMEOUT_MS = 12000;

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { accept: 'application/json', 'user-agent': 'MonoQuestVersionWatch/1.0' },
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function installedVersion(name) {
  const path = join(root, 'node_modules', name, 'package.json');
  if (!existsSync(path)) return pkg.dependencies?.[name] ?? pkg.devDependencies?.[name] ?? '?';
  return JSON.parse(readFileSync(path, 'utf8')).version;
}

function compareVersions(a, b) {
  const parse = (value) =>
    String(value)
      .replace(/^v/, '')
      .split(/[.+-]/)
      .map((part) => Number.parseInt(part, 10) || 0);
  const left = parse(a);
  const right = parse(b);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0);
    if (diff !== 0) return Math.sign(diff);
  }
  return 0;
}

const rows = [];
const outdated = [];

async function checkNpm(name, label = name) {
  const current = installedVersion(name);
  try {
    const data = await fetchJson(`https://registry.npmjs.org/${encodeURIComponent(name)}/latest`);
    const latest = data.version;
    const status = compareVersions(latest, current) > 0 ? 'mise à jour disponible' : 'à jour';
    if (status !== 'à jour') outdated.push(`${label} ${current} -> ${latest}`);
    rows.push({ label, current, latest, status });
  } catch (error) {
    rows.push({ label, current, latest: '?', status: `vérification impossible (${error.message})` });
  }
}

async function checkGithub(repo, label, current) {
  try {
    const data = await fetchJson(`https://api.github.com/repos/${repo}/releases/latest`);
    const latest = String(data.tag_name ?? data.name ?? '?').replace(/^v/, '');
    const status =
      current === '?' || latest === '?'
        ? 'à vérifier manuellement'
        : compareVersions(latest, current) > 0
          ? 'mise à jour disponible'
          : 'à jour';
    if (status === 'mise à jour disponible') outdated.push(`${label} ${current} -> ${latest}`);
    rows.push({ label, current, latest, status });
  } catch (error) {
    rows.push({ label, current, latest: '?', status: `vérification impossible (${error.message})` });
  }
}

await Promise.all([
  checkNpm('vite'),
  checkNpm('highlight.js'),
  checkNpm('@fontsource-variable/inter'),
  checkNpm('@fontsource-variable/space-grotesk'),
  checkNpm('@fontsource/jetbrains-mono'),
  checkNpm('typescript'),
  checkNpm('vitest'),
  checkNpm('@playwright/test'),
  checkNpm('@biomejs/biome'),
  checkGithub('MonoGame/MonoGame', 'MonoGame (contenu)', trackedMonoGame),
  checkGithub('vchelaru/Gum', 'Gum (contenu)', '?'),
]);

const width = Math.max(...rows.map((row) => row.label.length), 10);
console.log('Veille des versions MonoQuest');
console.log('==============================');
for (const row of rows.sort((a, b) => a.label.localeCompare(b.label))) {
  console.log(
    `${row.label.padEnd(width)}  installé/contenu : ${String(row.current).padEnd(12)} dernière : ${String(row.latest).padEnd(12)} ${row.status}`,
  );
}
if (outdated.length > 0) {
  console.log('\nMises à jour à évaluer :');
  for (const item of outdated) console.log(`- ${item}`);
  if (strict) process.exitCode = 1;
}
