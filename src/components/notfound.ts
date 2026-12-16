import { lessons } from '../data';
import { escapeHtml, icon, slimeMark } from '../lib/dom';

const suggestedSlugs = ['monogame', 'installation', 'game1', 'gameplay-final'];

export function renderNotFound(): string {
  const suggested = suggestedSlugs
    .map((slug) => lessons.find((lesson) => lesson.slug === slug))
    .filter((lesson): lesson is (typeof lessons)[number] => Boolean(lesson));

  return `<section class="notfound">
    <div class="container notfound-inner">
      <div class="notfound-slime">${slimeMark(96)}</div>
      <p class="eyebrow">Erreur 404</p>
      <h1>Ce slime s’est perdu dans le donjon.</h1>
      <p>La page que tu cherches n’existe pas — ou pas encore. Recherche un concept, ou reprends le parcours par un chapitre suggéré.</p>
      <div class="notfound-actions">
        <button class="btn btn-primary" type="button" data-search-open aria-haspopup="dialog">${icon('search')} Rechercher dans le cours</button>
        <a class="btn btn-ghost" href="/parcours" data-link>Voir le parcours ${icon('arrow-right')}</a>
        <a class="btn btn-ghost" href="/" data-link>Retour à l’accueil</a>
      </div>
      ${
        suggested.length > 0
          ? `<div class="notfound-suggestions">
              <h2>Chapitres suggérés</h2>
              <ul>${suggested
                .map(
                  (lesson) => `<li>
                    <a href="/cours/${lesson.slug}" data-link>
                      <span class="notfound-suggestion-number">${String(lesson.chapter).padStart(2, '0')}</span>
                      <span>${escapeHtml(lesson.title)}</span>
                      ${icon('arrow-right')}
                    </a>
                  </li>`,
                )
                .join('')}</ul>
            </div>`
          : ''
      }
    </div>
  </section>`;
}
