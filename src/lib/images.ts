import manifest from '../data/images.json';
import { escapeHtml } from './dom';

interface ImageEntry {
  width: number;
  height: number;
  avif?: string;
  webp?: string;
}

const images = manifest as Record<string, ImageEntry>;

export function imageInfo(src: string): ImageEntry | undefined {
  return images[src];
}

export interface PictureOptions {
  src: string;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
  decoding?: 'async' | 'sync';
  fetchpriority?: 'high' | 'low' | 'auto';
}

// Rend une image avec sources AVIF/WebP et repli PNG, dimensions intrinsèques
// et chargement différé. Les SVG et GIF restent des <img> simples.
export function renderPicture(options: PictureOptions): string {
  const { src, alt, className, loading = 'lazy', decoding = 'async', fetchpriority } = options;
  const info = imageInfo(src);
  const attrs = [
    `src="${escapeHtml(src)}"`,
    info?.width ? `width="${info.width}"` : '',
    info?.height ? `height="${info.height}"` : '',
    `alt="${escapeHtml(alt)}"`,
    `loading="${loading}"`,
    `decoding="${decoding}"`,
    fetchpriority && fetchpriority !== 'auto' ? `fetchpriority="${fetchpriority}"` : '',
  ]
    .filter(Boolean)
    .join(' ');
  const img = `<img ${attrs} />`;

  if (!info?.avif && !info?.webp) return img;

  const sources = [
    info.avif ? `<source type="image/avif" srcset="${escapeHtml(info.avif)}" />` : '',
    info.webp ? `<source type="image/webp" srcset="${escapeHtml(info.webp)}" />` : '',
  ]
    .filter(Boolean)
    .join('');
  const classAttr = className ? ` class="${escapeHtml(className)}"` : '';
  return `<picture${classAttr}>${sources}${img}</picture>`;
}
