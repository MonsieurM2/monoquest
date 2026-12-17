// Synchronise les badges de version du README et la description de index.html
// depuis l'unique source de vérité src/data/version.ts.
// Usage : node scripts/sync-version.mjs [--check]
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readVersionConstants } from './version-source.mjs';

const root = resolve(import.meta.dirname, '..');
const checkOnly = process.argv.includes('--check');
const readmePath = join(root, 'README.md');
const indexPath = join(root, 'index.html');

const { monoGame, releaseDate, dotnet, verified } = readVersionConstants(root);
const verifiedLabel = `Vérifié ${verified}`;
const encodeBadge = (value) => encodeURIComponent(value).replaceAll('-', '--').replaceAll('_', '__');
const badge = (label, message, color) =>
  `![${label} ${message}](https://img.shields.io/badge/${encodeBadge(label)}-${encodeBadge(message)}-${color}?style=flat-square)`;

const block = [
  '<!-- versions:start -->',
  badge('MonoGame', monoGame, '0b6b53'),
  badge('.NET', dotnet, '512bd4'),
  badge('Vérifié', verified, '8a5d0a'),
  badge('Contenu', 'CC BY-SA 4.0', '0b6b53'),
  '',
  `**Version vérifiée :** MonoGame ${monoGame} (${releaseDate}), .NET ${dotnet}.`,
  '<!-- versions:end -->',
].join('\n');

const readme = readFileSync(readmePath, 'utf8');
if (!/<!-- versions:start -->[\s\S]*?<!-- versions:end -->/.test(readme)) {
  throw new Error('README.md : blocs <!-- versions:start --> / <!-- versions:end --> introuvables');
}
const nextReadme = readme.replace(/<!-- versions:start -->[\s\S]*?<!-- versions:end -->/, block);

const index = readFileSync(indexPath, 'utf8');
const nextIndex = index.replace(/vérifié pour MonoGame [0-9][0-9.]*/g, `vérifié pour MonoGame ${monoGame}`);

const problems = [];
if (nextReadme !== readme) problems.push('README.md : badges de version désynchronisés');
if (nextIndex !== index) problems.push('index.html : description désynchronisée');

if (checkOnly) {
  if (problems.length > 0) {
    for (const problem of problems) console.error(`Version désynchronisée : ${problem}`);
    console.error('Lance `npm run version:sync` pour corriger depuis src/data/version.ts.');
    process.exit(1);
  }
  console.log(`Versions synchronisées : MonoGame ${monoGame}, .NET ${dotnet}, ${verifiedLabel}.`);
} else {
  if (nextReadme !== readme) writeFileSync(readmePath, nextReadme, 'utf8');
  if (nextIndex !== index) writeFileSync(indexPath, nextIndex, 'utf8');
  console.log(
    `Versions : MonoGame ${monoGame}, .NET ${dotnet}, ${verifiedLabel}. (${problems.length > 0 ? 'fichiers mis à jour' : 'déjà à jour'})`,
  );
}
