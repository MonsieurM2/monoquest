// Génère une image Open Graph 1200×630 par chapitre dans public/og/.
// Le rendu passe par SVG + sharp, sans navigateur ni police externe.
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const outDir = join(root, 'public/og');
mkdirSync(outDir, { recursive: true });

function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function wrapText(text, maxChars) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function renderSvg(lesson, moduleTitle) {
  const lines = wrapText(lesson.title, 24);
  const titleSize = lines.length > 2 ? 58 : 68;
  const titleY = 268;
  const titleTspans = lines
    .map(
      (line, index) =>
        `<text x="84" y="${Math.round(titleY + index * titleSize * 1.12)}" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="${titleSize}" font-weight="700" fill="#ffffff">${escapeXml(line)}</text>`,
    )
    .join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#0d2b25"/>
        <stop offset="0.55" stop-color="#0f3a30"/>
        <stop offset="1" stop-color="#1a2230"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.86" cy="0.18" r="0.7">
        <stop offset="0" stop-color="#3ddc97" stop-opacity="0.32"/>
        <stop offset="1" stop-color="#3ddc97" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect width="1200" height="630" fill="url(#glow)"/>
    <circle cx="1030" cy="470" r="230" fill="#3ddc97" opacity="0.09"/>
    <circle cx="1120" cy="120" r="140" fill="#c98a12" opacity="0.1"/>

    <g transform="translate(84 70)">
      <rect width="46" height="46" rx="12" fill="#3ddc97"/>
      <circle cx="18" cy="24" r="4.5" fill="#0c1b17"/>
      <circle cx="30" cy="24" r="4.5" fill="#0c1b17"/>
      <text x="64" y="32" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="28" font-weight="700" fill="#ffffff">MonoQuest</text>
    </g>

    <text x="84" y="182" font-family="Consolas, Menlo, monospace" font-size="22" letter-spacing="3" fill="#7fe3c4">CHAPITRE ${String(lesson.chapter).padStart(2, '0')} · ${escapeXml(moduleTitle.toUpperCase())}</text>
    ${titleTspans}
    <text x="84" y="548" font-family="Segoe UI, Arial, Helvetica, sans-serif" font-size="25" fill="#c9d6e3">C# · MonoGame · Dungeon Slime — cours gratuit en français</text>
    <rect x="84" y="580" width="160" height="5" rx="2.5" fill="#3ddc97"/>
  </svg>`;
}

const server = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error',
});

let generated = 0;
try {
  const mod = await server.ssrLoadModule('/src/data/all.ts');
  const { allLessons, getModuleMeta } = mod;
  for (const lesson of allLessons) {
    const target = join(outDir, `${lesson.slug}.png`);
    const svg = renderSvg(lesson, getModuleMeta(lesson.module).title);
    await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(target);
    generated += 1;
  }
} finally {
  await server.close();
}

console.log(`Images OG : ${generated} générées dans public/og/.`);
