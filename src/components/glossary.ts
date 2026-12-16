import { commonErrors, faqItems, glossaryTerms } from '../data/glossary';
import { getLesson } from '../data';
import { escapeHtml, icon, slugify } from '../lib/dom';

const issueUrl = `https://github.com/MonsieurM2/monoquest/issues/new?title=${encodeURIComponent(
  'Erreur ou suggestion sur MonoQuest',
)}&body=${encodeURIComponent('Page concernée :\n\nDescription :\n')}`;

function chapterLink(slug?: string): string {
  if (!slug) return '';
  const lesson = getLesson(slug);
  if (!lesson) return '';
  return `<a class="glossary-link" href="/cours/${lesson.slug}" data-link>Chapitre ${String(lesson.chapter).padStart(2, '0')} · ${escapeHtml(lesson.navTitle)} ${icon('arrow-right')}</a>`;
}

export function renderGlossary(): string {
  const sortedTerms = [...glossaryTerms].sort((a, b) => a.term.localeCompare(b.term, 'fr'));

  return `<div class="page glossary-page">
    <header class="page-hero glossary-hero">
      <div class="container">
        <p class="eyebrow">Aide-mémoire</p>
        <h1>Glossaire, FAQ et erreurs fréquentes.</h1>
        <p class="page-lead">
          Un terme inconnu, une question sur l’installation, un message d’erreur qui bloque ?
          Cherche ici d’abord : la réponse est souvent déjà là.
        </p>
        <div class="course-facts">
          <span>${icon('book')} ${sortedTerms.length} termes</span>
          <span>${icon('info')} ${faqItems.length} questions fréquentes</span>
          <span>${icon('alert')} ${commonErrors.length} erreurs courantes</span>
        </div>
        <nav class="resource-nav" aria-label="Sections de la page">
          <a class="resource-nav-link" href="#glossaire">Glossaire</a>
          <a class="resource-nav-link" href="#faq">FAQ</a>
          <a class="resource-nav-link" href="#erreurs">Erreurs fréquentes</a>
          <a class="resource-nav-link" href="/revision" data-link>Fiches de révision</a>
        </nav>
      </div>
    </header>

    <div class="container glossary-body">
      <section class="glossary-section" id="glossaire">
        <div class="section-head">
          <div>
            <p class="eyebrow">Glossaire</p>
            <h2>Le vocabulaire du cours, de A à Z.</h2>
          </div>
          <p class="section-head-note">Chaque terme est relié au chapitre où il est expliqué en détail.</p>
        </div>
        <div class="glossary-grid">
          ${sortedTerms
            .map(
              (item) => `<article class="glossary-item" id="terme-${slugify(item.term)}">
                <h3>${escapeHtml(item.term)}</h3>
                <p>${escapeHtml(item.definition)}</p>
                ${chapterLink(item.slug)}
              </article>`,
            )
            .join('')}
        </div>
      </section>

      <section class="glossary-section" id="faq">
        <div class="section-head">
          <div>
            <p class="eyebrow">FAQ</p>
            <h2>Les questions que tout le monde se pose.</h2>
          </div>
          <p class="section-head-note">Clique sur une question pour afficher la réponse.</p>
        </div>
        <div class="faq-list">
          ${faqItems
            .map(
              (item) => `<details class="faq-item">
                <summary>${escapeHtml(item.question)}</summary>
                <p>${escapeHtml(item.answer)}</p>
              </details>`,
            )
            .join('')}
        </div>
      </section>

      <section class="glossary-section" id="erreurs">
        <div class="section-head">
          <div>
            <p class="eyebrow">Dépannage</p>
            <h2>Les erreurs fréquentes et comment en sortir.</h2>
          </div>
          <p class="section-head-note">Lis le message, trouve la cause, applique la correction. Et si rien ne marche, signale-le.</p>
        </div>
        <div class="error-list">
          ${commonErrors
            .map(
              (error) => `<article class="error-card">
                <p class="error-symptom">${icon('alert')} <span>${escapeHtml(error.symptom)}</span></p>
                <dl>
                  <div><dt>Cause probable</dt><dd>${escapeHtml(error.cause)}</dd></div>
                  <div><dt>Correction</dt><dd>${escapeHtml(error.fix)}</dd></div>
                </dl>
                ${chapterLink(error.slug)}
              </article>`,
            )
            .join('')}
        </div>
      </section>

      <div class="revision-next">
        <div>
          <p class="eyebrow">Une erreur dans le cours ?</p>
          <h2>Aide à garder MonoQuest à jour.</h2>
          <p>Un lien cassé, une coquille, une explication floue : ouvre une issue sur GitHub. Les retours des lecteurs améliorent le parcours.</p>
        </div>
        <div class="revision-next-actions">
          <a class="btn btn-primary" href="${issueUrl}" target="_blank" rel="noreferrer">Signaler une erreur ${icon('external')}</a>
          <a class="btn btn-secondary" href="/revision" data-link>Fiches de révision</a>
          <a class="btn btn-ghost" href="/parcours" data-link>Retour au parcours</a>
        </div>
      </div>
    </div>
  </div>`;
}
