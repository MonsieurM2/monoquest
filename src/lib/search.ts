import type { Block } from '../data/types';

export interface SearchEntry {
  title: string;
  description: string;
  url: string;
  kind: string;
  meta: string;
  body?: string;
}

export interface SearchResult {
  entry: SearchEntry;
  score: number;
}

export function plainText(html: string): string {
  return html.replace(/<[^>]*>/g, ' ');
}

export function blockText(blocks: Block[]): string {
  return blocks
    .map((block) => {
      switch (block.t) {
        case 'p':
        case 'quote':
          return plainText(block.html);
        case 'h2':
        case 'h3':
          return block.text;
        case 'code':
          return block.code;
        case 'callout':
          return `${block.title ?? ''} ${plainText(block.html)}`;
        case 'list':
          return block.items.map(plainText).join(' ');
        case 'steps':
          return block.items.map((item) => `${item.title} ${plainText(item.html)}`).join(' ');
        case 'table':
          return [...block.head, ...block.rows.flat()].map(plainText).join(' ');
        case 'image':
          return `${block.alt} ${block.caption ?? ''}`;
        case 'gallery':
          return block.items.map((item) => `${item.alt} ${item.caption ?? ''}`).join(' ');
        case 'order':
          return `${block.title} ${block.intro ?? ''} ${block.items.map(plainText).join(' ')}`;
        default:
          return '';
      }
    })
    .join(' ');
}

export function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export function searchEntries(query: string, entries: SearchEntry[], limit = 8): SearchEntry[] {
  const terms = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return entries.slice(0, Math.min(5, limit));

  return entries
    .map((entry) => {
      const haystack = normalizeSearch(
        `${entry.title} ${entry.description} ${entry.meta} ${entry.kind} ${entry.body ?? ''}`,
      );
      const title = normalizeSearch(entry.title);
      let score = 0;
      for (const term of terms) {
        if (!haystack.includes(term)) return { entry, score: -1 };
        if (title.startsWith(term)) score += 4;
        else if (title.includes(term)) score += 2;
        else score += 1;
      }
      return { entry, score };
    })
    .filter((item) => item.score >= 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.entry);
}
