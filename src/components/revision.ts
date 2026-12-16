import { getModule, lessons } from '../data';
import { expressSteps, moduleSheets } from '../data/revision';
import { escapeHtml, icon } from '../lib/dom';
import { getProgress } from '../lib/progress';

function renderQuizReview(): string {
  const progress = getProgress();
  const taken = lessons.filter((lesson) => progress.quizzes[`lesson-${lesson.slug}`]);
  const toReview = taken
    .map((lesson) => ({ lesson, result: progress.quizzes[`lesson-${lesson.slug}`] }))
    .filter(({ result }) => result.score < result.total);

  if (taken.length === 0) {
    return `<div class="review-empty">
      <p>Tu n’as pas encore passé de quiz. Commence par un chapitre, ou teste directement le <a href="/quiz-final" data-link>quiz final</a>.</p>
    </div>`;
  }

  if (toReview.length === 0) {
    return `<div class="review-empty is-success">
      <p>${icon('check')} Tous les quiz que tu as passés sont réussis sans faute. Bravo ! Tu peux retenter le <a href="/quiz-final" data-link>quiz final</a> ou aider quelqu’un d’autre à réviser.</p>
    </div>`;
  }

  return `<ul class="review-list">
    ${toReview
      .map(
        ({ lesson, result }) => `<li>
          <a href="/cours/${lesson.slug}#quiz" data-link>
            <span class="review-list-number">${String(lesson.chapter).padStart(2, '0')}</span>
            <span class="review-list-copy">
              <strong>${escapeHtml(lesson.title)}</strong>
              <small>${result.score} / ${result.total} bonnes réponses · relis les explications puis retente le quiz</small>
            </span>
            ${icon('arrow-right')}
          </a>
        </li>`,
      )
      .join('')}
  </ul>`;
}

export function renderRevision(): string {
  const progress = getProgress();
  const done = lessons.filter((lesson) => progress.completed.includes(lesson.slug)).length;

  return `<div class="page revision-page">
    <header class="page-hero revision-hero">
      <div class="container">
        <p class="eyebrow">Révision</p>
        <h1>Réviser l’essentiel, sans relire tout le cours.</h1>
        <p class="page-lead">
          Un parcours express en 7 étapes, une fiche par module et un schéma de l’architecture finale.
          Utilise cette page avant le quiz final, ou dès qu’un concept te semble flou.
        </p>
        <div class="course-facts">
          <span>${icon('target')} ${expressSteps.length} étapes express</span>
          <span>${icon('book')} ${moduleSheets.length} fiches de révision</span>
          <span>${icon('check')} ${done} / ${lessons.length} chapitres terminés</span>
        </div>
        <nav class="resource-nav" aria-label="Sections de la page">
          <a class="resource-nav-link" href="#express">Parcours express</a>
          <a class="resource-nav-link" href="#fiches">Fiches par module</a>
          <a class="resource-nav-link" href="#architecture">Architecture finale</a>
          <a class="resource-nav-link" href="#quiz-a-revoir">Quiz à revoir</a>
        </nav>
      </div>
    </header>

    <div class="container revision-body">
      <section class="revision-section" id="express">
        <div class="section-head">
          <div>
            <p class="eyebrow">Parcours express</p>
            <h2>7 étapes pour se remettre dans le bain.</h2>
          </div>
          <p class="section-head-note">Chaque étape renvoie au chapitre clé. Compte 20 à 30 minutes pour relire les passages essentiels.</p>
        </div>
        <ol class="express-grid">
          ${expressSteps
            .map(
              (step) => `<li class="express-card">
                <span class="express-number">${step.number}</span>
                <h3>${escapeHtml(step.title)}</h3>
                <p>${escapeHtml(step.text)}</p>
                <a class="text-link" href="${step.href}" data-link>${escapeHtml(step.label)} ${icon('arrow-right')}</a>
              </li>`,
            )
            .join('')}
        </ol>
      </section>

      <section class="revision-section" id="fiches">
        <div class="section-head">
          <div>
            <p class="eyebrow">Fiches de révision</p>
            <h2>Les points clés, les pièges et la checklist.</h2>
          </div>
          <p class="section-head-note">Une fiche par module. Si une case de la checklist n’est pas cochée, retourne au chapitre correspondant.</p>
        </div>
        <div class="sheet-list">
          ${moduleSheets
            .map((sheet) => {
              const module = getModule(sheet.module);
              return `<article class="sheet-card accent-${module.accent}">
                <header class="sheet-head">
                  <span class="sheet-number">${module.number}</span>
                  <div>
                    <h3>${escapeHtml(sheet.title)}</h3>
                    <p>${escapeHtml(sheet.summary)}</p>
                  </div>
                  <a class="text-link" href="/parcours#module-${module.id}" data-link>Voir le module ${icon('arrow-right')}</a>
                </header>
                <div class="sheet-columns">
                  <div class="sheet-col">
                    <p class="sheet-label">Points clés</p>
                    <ul class="sheet-points">${sheet.keyPoints.map((point) => `<li>${point}</li>`).join('')}</ul>
                  </div>
                  <div class="sheet-col">
                    <p class="sheet-label">Pièges à éviter</p>
                    <ul class="sheet-pitfalls">${sheet.pitfalls.map((pitfall) => `<li>${pitfall}</li>`).join('')}</ul>
                  </div>
                  <div class="sheet-col">
                    <p class="sheet-label">Checklist</p>
                    <ul class="sheet-checklist">${sheet.checklist.map((item) => `<li>${icon('check')} ${item}</li>`).join('')}</ul>
                  </div>
                </div>
              </article>`;
            })
            .join('')}
        </div>
      </section>

      <section class="revision-section" id="architecture">
        <div class="section-head">
          <div>
            <p class="eyebrow">Schéma</p>
            <h2>L’architecture finale de Dungeon Slime.</h2>
          </div>
          <p class="section-head-note">Un point d’entrée, un noyau, des scènes et des services spécialisés. C’est la structure que tu construis au fil du parcours.</p>
        </div>
        <figure class="architecture-figure">
          <img src="/images/architecture-finale.svg" width="1200" height="700" alt="Schéma de l’architecture de Dungeon Slime : Game1, Core, scènes, entités, services, pipeline de contenu et sauvegarde" loading="lazy" decoding="async" />          <figcaption>
            Le code partagé vit dans <code>MonoGameLibrary</code> et <code>DungeonSlime</code>. Les scènes orchestrent les entités et les services ;
            le contenu compilé est chargé par <code>Content.Load</code>. Voir les chapitres
            <a href="/cours/game1" data-link>03</a>, <a href="/cours/scenes" data-link>15</a> et <a href="/cours/interface" data-link>17</a>.
          </figcaption>
        </figure>
      </section>

      <section class="revision-section" id="quiz-a-revoir">
        <div class="section-head">
          <div>
            <p class="eyebrow">Quiz à revoir</p>
            <h2>Les chapitres où un quiz n’est pas encore sans faute.</h2>
          </div>
          <p class="section-head-note">Calculé à partir de tes meilleurs scores enregistrés dans ce navigateur.</p>
        </div>
        ${renderQuizReview()}
      </section>

      <div class="revision-next">
        <div>
          <p class="eyebrow">Continuer</p>
          <h2>Besoin d’un coup d’œil rapide ?</h2>
          <p>Le glossaire explique les termes du cours, la FAQ répond aux questions fréquentes et la page ressources rassemble les liens utiles.</p>
        </div>
        <div class="revision-next-actions">
          <a class="btn btn-primary" href="/glossaire" data-link>Glossaire et FAQ ${icon('arrow-right')}</a>
          <a class="btn btn-secondary" href="/quiz-final" data-link>Quiz final</a>
          <a class="btn btn-ghost" href="/ressources" data-link>Ressources</a>
        </div>
      </div>
    </div>
  </div>`;
}
