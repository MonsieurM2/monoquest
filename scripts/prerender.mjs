// Après `vite build`, génère une page HTML statique par route, le 404.html,
// le sitemap.xml et le robots.txt. Les pages profondes sont ainsi servies en
// HTTP 200 par GitHub Pages, avec titre, description et contenu indexables.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { createServer } from 'vite';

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

function escapeHtml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function withBase(html) {
  if (base === '/') return html;
  return html.replace(/(\b(?:href|src|srcset)=")\/(?!\/)/g, `$1${base}`);
}

function setMetaTag(html, attribute, key, content) {
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"[^>]*>`);
  if (pattern.test(html)) return html.replace(pattern, tag);
  return html.replace('</head>', `    ${tag}\n  </head>`);
}

function injectPage(template, meta, bodyHtml, siteUrl) {
  let html = template;

  if (!/<title>[\s\S]*?<\/title>/.test(html)) throw new Error('Gabarit index.html sans balise <title>');
  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`);
  html = setMetaTag(html, 'name', 'description', meta.description);
  html = setMetaTag(html, 'name', 'robots', meta.robots);
  html = setMetaTag(html, 'property', 'og:title', meta.title);
  html = setMetaTag(html, 'property', 'og:description', meta.description);
  html = setMetaTag(html, 'property', 'og:type', meta.type);
  html = setMetaTag(html, 'property', 'og:url', meta.canonical ?? `${siteUrl}/`);
  html = setMetaTag(html, 'name', 'twitter:title', meta.title);
  html = setMetaTag(html, 'name', 'twitter:description', meta.description);
  html = setMetaTag(html, 'property', 'og:image', meta.image);
  html = setMetaTag(html, 'property', 'og:image:type', 'image/png');
  html = setMetaTag(html, 'property', 'og:image:width', String(meta.imageWidth));
  html = setMetaTag(html, 'property', 'og:image:height', String(meta.imageHeight));
  html = setMetaTag(html, 'property', 'og:image:alt', meta.imageAlt);
  html = setMetaTag(html, 'name', 'twitter:image', meta.image);
  html = setMetaTag(html, 'name', 'twitter:image:alt', meta.imageAlt);

  const jsonLdPattern = /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/;
  if (meta.jsonLd) {
    const json = JSON.stringify(meta.jsonLd).replaceAll('<', '\\u003c');
    const script = `<script type="application/ld+json">\n      ${json}\n    </script>`;
    if (jsonLdPattern.test(html)) html = html.replace(jsonLdPattern, script);
    else html = html.replace('</head>', `    ${script}\n  </head>`);
  } else {
    html = html.replace(new RegExp(`\\s*${jsonLdPattern.source}`), '');
  }

  if (meta.canonical) {
    html = html.replace(
      /<link\s+rel="canonical"[^>]*>/,
      `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    );
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"[^>]*>/, '');
  }

  const appShell = '<div id="app"></div>';
  if (!html.includes(appShell)) throw new Error('Gabarit index.html sans <div id="app"></div>');
  html = html.replace(appShell, `<div id="app">${withBase(bodyHtml)}</div>`);
  return html;
}

function writePage(path, html) {
  const target = path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html');
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html, 'utf8');
}

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

try {
  const mod = await server.ssrLoadModule('/src/prerender.ts');
  const { pages, notFound, publicPaths, siteUrl } = mod.buildStaticPages();
  if (!siteUrl) throw new Error('URL du site manquante pour le pré-rendu');
  const template = readFileSync(join(dist, 'index.html'), 'utf8');

  const assetsDir = join(dist, 'assets');
  const fontFile = existsSync(assetsDir)
    ? readdirSync(assetsDir).find(
        (file) => file.startsWith('space-grotesk-latin-wght-normal') && file.endsWith('.woff2'),
      )
    : undefined;
  const preloadTags = [];
  if (fontFile) {
    preloadTags.push(`<link rel="preload" as="font" type="font/woff2" href="${base}assets/${fontFile}" crossorigin />`);
  }
  const preloadBlock = preloadTags.length > 0 ? `    ${preloadTags.join('\n    ')}\n` : '';
  const heroPreload = `<link rel="preload" as="image" type="image/avif" href="${base}images/dungeon-slime-title.avif" />`;

  const withPreloads = (html, path) => {
    let extra = preloadBlock;
    if (path === '/') extra += `    ${heroPreload}\n`;
    return extra ? html.replace('</head>', `${extra}  </head>`) : html;
  };

  for (const page of pages) {
    writePage(page.path, withPreloads(injectPage(template, page.meta, page.html, siteUrl), page.path));
  }

  writeFileSync(
    join(dist, '404.html'),
    injectPage(template, notFound.meta, notFound.html, siteUrl).replace('</head>', `${preloadBlock}  </head>`),
    'utf8',
  );

  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = publicPaths
    .map((path) => `  <url>\n    <loc>${siteUrl}${path}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`)
    .join('\n');
  writeFileSync(
    join(dist, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    'utf8',
  );
  writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');

  console.log(`Pré-rendu : ${pages.length} pages + 404.html, sitemap (${publicPaths.length} URLs) et robots.txt.`);
} finally {
  await server.close();
}
