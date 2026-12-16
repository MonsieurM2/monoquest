import { describe, expect, it } from 'vitest';
import { highlightCode, renderBlocks } from './blocks';

describe('rendu des blocs', () => {
  it('génère des identifiants de titres uniques et des ancres', () => {
    const { html, toc } = renderBlocks([
      { t: 'h2', text: 'Même titre' },
      { t: 'h2', text: 'Même titre' },
    ]);
    expect(toc.map((entry) => entry.id)).toEqual(['meme-titre', 'meme-titre-2']);
    expect(html).toContain('id="meme-titre"');
    expect(html).toContain('id="meme-titre-2"');
    expect(html).toContain('aria-label="Lien direct vers cette section"');
  });

  it('rend un exercice à ordonner accessible', () => {
    const { html } = renderBlocks([
      { t: 'order', title: 'Remets dans l’ordre', items: ['Un', '<code>Deux</code>', 'Trois'] },
    ]);
    expect(html).toContain('aria-label="Remets dans l’ordre"');
    expect(html).toContain('data-order-status');
    expect(html).toContain('aria-label="Monter :');
    expect(html).toContain('aria-label="Descendre :');
    expect(html).toMatch(/data-order-up[^>]*disabled|disabled[^>]*data-order-up/);
  });

  it('échappe le texte alternatif des images et charge les images en différé', () => {
    const { html } = renderBlocks([{ t: 'image', src: '/images/x.png', alt: 'Un "slime" & <ami>' }]);
    expect(html).toContain('alt="Un &quot;slime&quot; &amp; &lt;ami&gt;"');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('decoding="async"');
  });

  it('rend les images raster en AVIF/WebP avec repli PNG et dimensions intrinsèques', () => {
    const { html } = renderBlocks([{ t: 'image', src: '/images/atlas.png', alt: 'Atlas de textures' }]);
    expect(html).toContain('<picture>');
    expect(html).toContain('<source type="image/avif" srcset="/images/atlas.avif" />');
    expect(html).toContain('<source type="image/webp" srcset="/images/atlas.webp" />');
    expect(html).toMatch(/<img src="\/images\/atlas\.png" width="64" height="64" alt="Atlas de textures"/);
  });

  it('rend les tableaux défilables au clavier dans une région nommée', () => {
    const { html } = renderBlocks([{ t: 'table', head: ['Colonne A', 'Colonne B'], rows: [['1', '2']] }]);
    expect(html).toContain('<div class="table-wrap" tabindex="0" role="region"');
    expect(html).toContain('aria-label="Tableau : Colonne A · Colonne B');
  });

  it('colore le C# et échappe le code inconnu', () => {
    expect(highlightCode('public class Game1', 'csharp')).toContain('hljs-keyword');
    expect(highlightCode('<tag>', 'inconnu')).toBe('&lt;tag&gt;');
  });
});
