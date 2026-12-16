// Convertit les images raster de public/images en AVIF et WebP (le PNG reste
// en repli) et écrit src/data/images.json avec les dimensions intrinsèques.
// Idempotent : une sortie plus récente que la source n'est pas régénérée.
import { existsSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';
import sharp from 'sharp';

const root = resolve(import.meta.dirname, '..');
const imagesDir = join(root, 'public/images');
const manifestPath = join(root, 'src/data/images.json');

const files = readdirSync(imagesDir)
  .filter((file) => /\.(png|jpe?g|gif|svg)$/i.test(file))
  .sort();

const manifest = {};
let converted = 0;

for (const file of files) {
  const source = join(imagesDir, file);
  const url = `/images/${file}`;
  let width = 0;
  let height = 0;
  try {
    const meta = await sharp(source).metadata();
    width = meta.width ?? 0;
    height = meta.height ?? 0;
  } catch {
    // Format non décodable par sharp : on garde l'entrée sans dimensions.
  }

  const entry = { width, height };
  if (/\.(png|jpe?g)$/i.test(file)) {
    const stem = basename(file, extname(file));
    const avif = join(imagesDir, `${stem}.avif`);
    const webp = join(imagesDir, `${stem}.webp`);
    const stale = (output) => !existsSync(output) || statSync(output).mtimeMs < statSync(source).mtimeMs;

    if (stale(avif)) {
      await sharp(source).avif({ quality: 55, effort: 4 }).toFile(avif);
      converted += 1;
    }
    if (stale(webp)) {
      await sharp(source).webp({ quality: 82, effort: 4 }).toFile(webp);
      converted += 1;
    }
    entry.avif = `/images/${stem}.avif`;
    entry.webp = `/images/${stem}.webp`;
  }

  manifest[url] = entry;
}

writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
console.log(`Images : ${files.length} entrées, ${converted} variantes AVIF/WebP générées.`);
