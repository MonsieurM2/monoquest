// Mesure la couverture CSS réelle du build : charge les pages dans Chromium
// avec la couverture CDP de Playwright, puis agrège les octets utilisés.
// Prérequis : `npm run build` (base « / ») puis `node scripts/css-coverage.mjs`.

import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from '@playwright/test';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
if (!existsSync(join(dist, 'index.html'))) {
  console.error('css-coverage : dist introuvable, lance `npm run build` d’abord.');
  process.exit(1);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://127.0.0.1');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const target = normalize(join(dist, pathname));
  if (!target.startsWith(dist)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(target) && statSync(target).isFile()) {
    response.writeHead(200, { 'content-type': MIME[extname(target)] ?? 'application/octet-stream' });
    response.end(readFileSync(target));
    return;
  }
  response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
  response.end(readFileSync(join(dist, '404.html')));
});
await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;

const routes = [
  '/',
  '/parcours/',
  '/bases-csharp/',
  '/quiz-final/',
  '/ressources/',
  '/revision/',
  '/glossaire/',
  '/cours/monogame/',
  '/cours/sauvegarde/',
  '/page-introuvable/',
];
const viewports = [
  { width: 1280, height: 900 },
  { width: 390, height: 844 },
];

const channel = process.env.PLAYWRIGHT_CHANNEL || undefined;
const browser = await chromium.launch(channel ? { channel } : {});
const coverageByUrl = new Map();

try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport });
    for (const route of routes) {
      const page = await context.newPage();
      await page.coverage.startCSSCoverage();
      await page.goto(`http://127.0.0.1:${port}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(150);
      const entries = await page.coverage.stopCSSCoverage();
      for (const entry of entries) {
        if (!entry.url.endsWith('.css') && !entry.text.length) continue;
        if (!entry.url.includes('/assets/') && !entry.url.endsWith('.css')) continue;
        if (!coverageByUrl.has(entry.url)) {
          coverageByUrl.set(entry.url, { text: entry.text, ranges: [] });
        }
        coverageByUrl.get(entry.url).ranges.push(...entry.ranges);
      }
      await page.close();
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}

let totalBytes = 0;
let usedBytes = 0;
const unusedSelectors = [];

for (const [url, entry] of coverageByUrl) {
  const { text, ranges } = entry;
  const used = new Uint8Array(text.length);
  for (const range of ranges) {
    used.fill(1, Math.max(0, range.start), Math.min(text.length, range.end));
  }
  let fileUsed = 0;
  for (let index = 0; index < text.length; index += 1) fileUsed += used[index];
  totalBytes += text.length;
  usedBytes += fileUsed;

  // Repère les blocs de règles (sélecteur { … }) sans aucun octet couvert.
  const rulePattern = /([^{}]+)\{([^{}]*)\}/g;
  let match = rulePattern.exec(text);
  while (match) {
    const start = match.index;
    const end = start + match[0].length;
    let touched = false;
    for (let index = start; index < end; index += 1) {
      if (used[index]) {
        touched = true;
        break;
      }
    }
    if (!touched) {
      const selector = match[1].trim().replace(/\s+/g, ' ').slice(0, 120);
      if (selector && !selector.startsWith('@')) unusedSelectors.push({ selector, bytes: match[0].length });
    }
    match = rulePattern.exec(text);
  }
  console.log(
    `${url.split('/').pop()}: ${((fileUsed / text.length) * 100).toFixed(1)} % utilisés (${text.length} octets)`,
  );
}

const groups = new Map();
for (const item of unusedSelectors) {
  const key = item.selector.split(',')[0].trim().slice(0, 80);
  const current = groups.get(key) ?? { bytes: 0, count: 0 };
  current.bytes += item.bytes;
  current.count += 1;
  groups.set(key, current);
}
const topUnused = [...groups.entries()].sort((a, b) => b[1].bytes - a[1].bytes).slice(0, 40);
console.log(
  `\nCouverture CSS agrégée : ${((usedBytes / totalBytes) * 100).toFixed(1)} % (${usedBytes} / ${totalBytes} octets).`,
);
console.log('Sélecteurs jamais couverts (principaux, par octets) :');
for (const [selector, stats] of topUnused) {
  console.log(`- ${selector} (${stats.bytes} octets, ${stats.count} occurrence(s))`);
}
