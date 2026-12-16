// Vérifie les liens externes trouvés dans les pages pré-rendues (dist).
// Tolère les blocages anti-robots (403, 405, 429) mais échoue sur 404/410, 5xx
// et les erreurs réseau après une nouvelle tentative.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
const TIMEOUT_MS = 12000;
const CONCURRENCY = 6;
const TOLERATED = new Set([401, 403, 405, 429, 999]);

if (!existsSync(dist)) {
  console.error('check-links : dist introuvable, lance le build d’abord.');
  process.exit(1);
}

function htmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stats = statSync(full);
    if (stats.isDirectory()) {
      if (entry === 'assets' || entry === 'images' || entry === 'og') continue;
      files.push(...htmlFiles(full));
    } else if (entry.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
}

const OWN_SITE = 'https://monsieurm2.github.io/monoquest';
const links = new Map();
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  const label = relative(dist, file);
  for (const match of html.matchAll(/(?:href|src)="(https?:\/\/[^"#]+)(?:#[^"]*)?"/g)) {
    const url = match[1];
    if (url.startsWith(OWN_SITE)) continue;
    if (!links.has(url)) links.set(url, new Set());
    links.get(url).add(label);
  }
}

const urls = [...links.keys()].sort();

async function check(url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'user-agent': 'Mozilla/5.0 (compatible; MonoQuestLinkCheck/1.0; +https://github.com/MonsieurM2/monoquest)',
          accept: 'text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8',
        },
      });
      clearTimeout(timer);
      if ((response.status === 405 || response.status === 429) && attempt === 0) {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 800));
        continue;
      }
      if (response.ok || TOLERATED.has(response.status)) {
        return { url, ok: true, status: response.status };
      }
      if (response.status < 500 && response.status !== 404 && response.status !== 410) {
        return { url, ok: true, status: response.status };
      }
      if (attempt === 1) return { url, ok: false, status: response.status };
    } catch (error) {
      clearTimeout(timer);
      if (attempt === 1) {
        return {
          url,
          ok: false,
          status: error.name === 'AbortError' ? 'timeout' : String(error.cause?.code ?? error.message),
        };
      }
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 600));
  }
  return { url, ok: false, status: 'inconnu' };
}

const results = [];
let index = 0;
async function worker() {
  while (index < urls.length) {
    const current = urls[index];
    index += 1;
    results.push(await check(current));
  }
}
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, urls.length) }, () => worker()));

const failures = results.filter((result) => !result.ok);
if (failures.length > 0) {
  for (const failure of failures) {
    const pages = [...(links.get(failure.url) ?? [])].join(', ');
    console.error(`Lien externe cassé (${failure.status}) : ${failure.url} — vu dans ${pages}`);
  }
  process.exit(1);
}
console.log(`Liens externes : ${urls.length} URLs vérifiées, aucune cassée.`);
