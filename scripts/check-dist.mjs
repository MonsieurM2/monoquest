// Vérifie le résultat du build pré-rendu : pages statiques, métadonnées SEO,
// préfixe de base GitHub Pages, sitemap, robots.txt et 404.
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const repoName = process.env.GITHUB_REPOSITORY?.split('/')[1] ?? '';
const explicitBase = process.env.SITE_BASE;
const base =
  explicitBase !== undefined
    ? explicitBase === ''
      ? '/'
      : explicitBase.endsWith('/')
        ? explicitBase
        : `${explicitBase}/`
    : repoName && !repoName.endsWith('.github.io')
      ? `/${repoName}/`
      : '/';
const errors = [];

const readDist = (name) => readFileSync(join(dist, name), 'utf8');
const exists = (name) => existsSync(join(dist, name));

for (const file of ['index.html', '404.html', 'sitemap.xml', 'robots.txt']) {
  if (!exists(file)) errors.push(`fichier manquant : ${file}`);
}

if (exists('sitemap.xml') && exists('robots.txt')) {
  const robots = readDist('robots.txt');
  const siteUrl = robots.match(/^Sitemap:\s*(\S+)\/sitemap\.xml\s*$/m)?.[1];
  if (!siteUrl) errors.push('robots.txt sans ligne Sitemap');
  if (!robots.includes('User-agent: *') || !robots.includes('Allow: /')) {
    errors.push('robots.txt incomplet');
  }
  if (siteUrl) {
    const expectedSuffix = base === '/' ? '' : base.slice(0, -1);
    if (!siteUrl.endsWith(expectedSuffix)) {
      errors.push(`robots.txt : URL du site incompatible avec la base ${base}`);
    }
  }

  const sitemap = readDist('sitemap.xml');
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  if (new Set(locs).size !== locs.length) errors.push('sitemap : URLs en double');
  const catalog = JSON.parse(readFileSync(join(root, 'src/data/catalog.json'), 'utf8'));
  const staticPaths = [
    '/',
    '/parcours/',
    '/bases-csharp/',
    '/quiz-final/',
    '/ressources/',
    '/revision/',
    '/glossaire/',
    '/credits/',
  ];
  const expectedUrls = staticPaths.length + catalog.lessons.length;
  if (locs.length !== expectedUrls) errors.push(`sitemap : ${locs.length} URLs au lieu de ${expectedUrls}`);

  const checkInternalLinks = (html, label) => {
    if (base === '/') return;
    for (const match of html.matchAll(/(?:href|src|srcset)="(\/(?!\/)[^"]*)"/g)) {
      if (!match[1].startsWith(base)) {
        errors.push(`${label} : lien ou asset sans préfixe ${base} (${match[1]})`);
      }
    }
  };

  for (const loc of locs) {
    if (!siteUrl || !loc.startsWith(`${siteUrl}/`)) {
      errors.push(`sitemap : URL hors du site (${loc})`);
      continue;
    }
    const routePath = loc.slice(siteUrl.length);
    if (!routePath.startsWith('/')) {
      errors.push(`sitemap : chemin invalide (${loc})`);
      continue;
    }
    const rel = routePath.slice(1);
    const target = rel ? `${rel}index.html` : 'index.html';
    if (!exists(target)) {
      errors.push(`page pré-rendue manquante : ${target}`);
      continue;
    }
    const html = readDist(target);
    if (!/<title>[^<]+<\/title>/.test(html)) errors.push(`${target} : titre manquant`);
    if (!html.includes(`<link rel="canonical" href="${loc}" />`)) errors.push(`${target} : canonical incorrect`);
    for (const key of ['og:title', 'og:description', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']) {
      if (!new RegExp(`property="${key}" content="[^"]+"`).test(html)) errors.push(`${target} : ${key} manquant`);
    }
    for (const key of ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image']) {
      if (!new RegExp(`name="${key}" content="[^"]+"`).test(html)) errors.push(`${target} : ${key} manquant`);
    }
    const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!jsonLdMatch) {
      errors.push(`${target} : JSON-LD manquant`);
    } else {
      try {
        const parsed = JSON.parse(jsonLdMatch[1]);
        if (!parsed['@type'] && !Array.isArray(parsed['@graph'])) errors.push(`${target} : JSON-LD sans type`);
      } catch {
        errors.push(`${target} : JSON-LD invalide`);
      }
    }
    if (routePath.startsWith('/cours/')) {
      const slug = routePath.split('/')[2];
      if (!html.includes(`content="${siteUrl}/og/${slug}.png"`)) {
        errors.push(`${target} : image OG de chapitre incorrecte`);
      }
      if (!exists(`og/${slug}.png`)) errors.push(`${target} : image OG absente (og/${slug}.png)`);
    }
    if (routePath === '/' && !html.includes('rel="preload"')) {
      errors.push('index.html : préchargements absents');
    }
    if (!/<h1[\s>]/.test(html)) errors.push(`${target} : titre h1 manquant`);
    const main = html.match(/<main id="contenu" tabindex="-1">([\s\S]*?)<\/main>/);
    if (!html.includes('<div id="app">') || !main || !main[1].trim()) {
      errors.push(`${target} : contenu #app vide`);
    }
    checkInternalLinks(html, target);
    for (const match of html.matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g)) {
      const assetPath = match[1].startsWith(base) ? match[1].slice(base.length) : match[1];
      if (!exists(assetPath)) errors.push(`${target} : asset introuvable (${match[1]})`);
    }
  }

  if (exists('404.html')) {
    const notFound = readDist('404.html');
    if (!/name="robots" content="[^"]*noindex/.test(notFound)) errors.push('404.html sans noindex');
    if (notFound.includes('rel="canonical"')) errors.push('404.html ne doit pas avoir de canonical');
    if (!/<h1[\s>]/.test(notFound)) errors.push('404.html : titre h1 manquant');
    checkInternalLinks(notFound, '404.html');
  }
}

if (errors.length > 0) {
  for (const error of errors) console.error(`Vérification dist échouée : ${error}`);
  process.exit(1);
}

console.log(`Vérification dist : pages pré-rendues, métadonnées, sitemap et robots.txt conformes (base ${base}).`);
