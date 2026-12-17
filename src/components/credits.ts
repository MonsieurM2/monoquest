import { REPO_URL } from '../data/site';
import { VERIFIED_DATE } from '../data/version';
import { icon, slimeMark } from '../lib/dom';

interface LicenseEntry {
  title: string;
  origin: string;
  license: string;
  details: string;
}

const licenses: LicenseEntry[] = [
  {
    title: 'Tutoriel et code C# des chapitres 01 à 20',
    origin:
      '<em>Building 2D Games with MonoGame</em> de Christopher Whitley et le dépôt <a href="https://github.com/MonoGame/MonoGame.Samples/tree/3.8.5/Tutorials/learn-monogame-2d" target="_blank" rel="noreferrer">MonoGame/MonoGame.Samples</a> (<code>Tutorials/learn-monogame-2d</code>).',
    license: 'Ms-PL et MIT',
    details:
      'Le dépôt MonoGame.Samples est publié sous Microsoft Public License (Ms-PL), avec des portions sous MIT (The Mono.Xna Team). Les notices de copyright et d’attribution sont conservées : « MonoGame - Copyright © 2009-2020 The MonoGame Team ».',
  },
  {
    title: 'Traduction, adaptation et contenus rédactionnels',
    origin:
      'MonoQuest — textes français, explications, quiz, exercices, fiches de révision, glossaire, FAQ et cinq chapitres bonus, réalisés par MonsieurM2.',
    license: 'CC BY-SA 4.0',
    details:
      'Les contenus originaux de MonoQuest sont publiés sous Creative Commons Attribution - Partage dans les mêmes conditions 4.0 International. Vous pouvez les réutiliser avec attribution, en signalant les modifications et en partageant l’adaptation sous la même licence.',
  },
  {
    title: 'Code du site et outils',
    origin: 'MonoQuest — TypeScript, CSS, scripts de construction et tests, écrits pour ce site.',
    license: 'MIT',
    details: `Sauf mention contraire, le code propre à MonoQuest est publié sous licence MIT : <a href="${REPO_URL}/blob/main/LICENSE-CODE" target="_blank" rel="noreferrer">texte intégral de LICENSE-CODE</a>. Les dépendances tierces (Vite, TypeScript, Biome, Vitest, Playwright, sharp, highlight.js, fontsource…) restent sous leurs licences respectives, détaillées dans <code>package-lock.json</code> et leurs dépôts.`,
  },
  {
    title: 'Illustrations et schémas',
    origin:
      'Schéma d’architecture, schémas animés de la boucle de jeu, des scènes et des atlas : créations originales MonoQuest. Captures et visuels de Dungeon Slime : tutoriel officiel MonoGame.',
    license: 'CC BY-SA 4.0 / Ms-PL',
    details:
      'Les schémas originaux sont couverts par CC BY-SA 4.0. Les captures, atlas, tuiles et autres assets du tutoriel proviennent de MonoGame.Samples et restent sous Ms-PL ; ils sont utilisés ici à titre pédagogique avec leur attribution.',
  },
  {
    title: 'Polices et coloration syntaxique',
    origin:
      'Inter, Space Grotesk et JetBrains Mono (auto-hébergées via fontsource) ; highlight.js pour la coloration du code.',
    license: 'SIL OFL 1.1 / BSD-3-Clause',
    details:
      'Les polices sont distribuées sous SIL Open Font License 1.1. highlight.js est distribué sous licence BSD 3-Clause.',
  },
  {
    title: 'Framework MonoGame',
    origin:
      '<a href="https://github.com/MonoGame/MonoGame" target="_blank" rel="noreferrer">MonoGame/MonoGame</a>, framework open source utilisé dans tous les chapitres du parcours.',
    license: 'Ms-PL',
    details:
      'MonoGame est publié sous Microsoft Public License, avec quelques portions sous d’autres licences indiquées dans son dépôt. MonoGame n’est pas inclus dans le site : le parcours apprend à l’utiliser.',
  },
];

const licenseSummary = [
  'Code C# du tutoriel : Microsoft Public License (Ms-PL), portions MIT.',
  'Contenu original : CC BY-SA 4.0 ; code du site : MIT.',
  'Polices : SIL Open Font License 1.1. highlight.js : BSD 3-Clause.',
  'Nom et logo MonoGame : marques de la MonoGame Foundation, Inc.',
];

export function renderCredits(): string {
  return `<div class="page credits-page">
    <header class="page-hero credits-hero">
      <div class="container">
        <nav class="breadcrumb" aria-label="Fil d’Ariane">
          <a href="/" data-link>Accueil</a><span>/</span><span>Crédits et licence</span>
        </nav>
        <p class="eyebrow">Transparence</p>
        <h1>Crédits et licence.</h1>
        <p class="page-lead">
          MonoQuest est une adaptation française non officielle du tutoriel MonoGame
          <em>Building 2D Games with MonoGame</em>. Ce qui vient du tutoriel garde sa licence d’origine ;
          le reste du contenu original du site est publié sous licence Creative Commons Attribution - Partage
          dans les mêmes conditions 4.0, et son code sous licence MIT.
        </p>
        <div class="guide-meta">
          <span>${icon('book')} Licence du contenu : CC BY-SA 4.0</span>
          <span>${icon('code')} Code du tutoriel : Ms-PL</span>
          <span>${icon('clock')} Mis à jour en ${VERIFIED_DATE}</span>
        </div>
        <nav class="resource-nav" aria-label="Sections de la page">
          <a class="resource-nav-link" href="#credits">Crédits</a>
          <a class="resource-nav-link" href="#licences">Licences détaillées</a>
          <a class="resource-nav-link" href="#marque">Marque et indépendance</a>
        </nav>
      </div>
    </header>

    <div class="container credits-body">
      <section class="credits-section" id="credits">
        <div class="section-head">
          <div>
            <p class="eyebrow">Crédits</p>
            <h2>Un cours construit sur un travail collectif.</h2>
          </div>
          <p class="section-head-note">
            Le tutoriel officiel fournit la progression, le code et les assets de Dungeon Slime.
            MonoQuest ajoute la traduction, les explications, les quiz et les exercices.
          </p>
        </div>
        <div class="credit-grid">
          <article class="credit-card">
            <span class="credit-role">Tutoriel original</span>
            <h3>Christopher Whitley</h3>
            <p>
              Auteur de <em>Building 2D Games with MonoGame</em>, le tutoriel officiel MonoGame dont ce
              parcours est l’adaptation. Retrouvez le tutoriel complet, ses vidéos et son code source sur
              la documentation MonoGame.
            </p>
            <a class="text-link" href="https://docs.monogame.net/articles/tutorials/building_2d_games/index.html" target="_blank" rel="noreferrer">Lire le tutoriel officiel ${icon('external')}</a>
          </article>
          <article class="credit-card">
            <span class="credit-role">Code et assets</span>
            <h3>MonoGame.Samples</h3>
            <p>
              Le dépôt officiel <code>MonoGame/MonoGame.Samples</code> contient le code de Dungeon Slime
              chapitre par chapitre, ses atlas, ses tuiles, ses sons et ses captures. Les chapitres 01 à 20
              s’appuient sur ces sources, avec les commentaires traduits.
            </p>
            <a class="text-link" href="https://github.com/MonoGame/MonoGame.Samples/tree/3.8.5/Tutorials/learn-monogame-2d" target="_blank" rel="noreferrer">Voir le code source ${icon('external')}</a>
          </article>
          <article class="credit-card">
            <span class="credit-role">Adaptation française</span>
            <h3>MonoQuest · MonsieurM2</h3>
            <p>
              Traduction et adaptation du parcours, explications, quiz, exercices, fiches de révision,
              glossaire, chapitres bonus, schémas animés et développement du site. Les retours des
              lecteurs sur GitHub améliorent le cours chaque semaine.
            </p>
            <a class="text-link" href="${REPO_URL}" target="_blank" rel="noreferrer">Voir le dépôt MonoQuest ${icon('github')}</a>
          </article>
          <article class="credit-card credit-card-foundation">
            <span class="credit-role">Cadre du projet</span>
            <h3>MonoGame Foundation</h3>
            <p>
              MonoGame est développé et porté par la MonoGame Foundation, organisation à but non lucratif
              qui finance le framework, sa documentation et ses tutoriels. Découvrez le projet et soutenez
              la communauté.
            </p>
            <a class="text-link" href="https://monogame.net/" target="_blank" rel="noreferrer">Découvrir MonoGame ${icon('external')}</a>
          </article>
        </div>
      </section>

      <section class="credits-section" id="licences">
        <div class="section-head">
          <div>
            <p class="eyebrow">Licences</p>
            <h2>Qui peut réutiliser quoi, et à quelles conditions.</h2>
          </div>
          <p class="section-head-note">
            Le texte complet de la licence du contenu du site est dans le fichier
            <a href="${REPO_URL}/blob/main/LICENSE" target="_blank" rel="noreferrer">LICENSE ${icon('external')}</a>
            du dépôt, et celui du code du site dans
            <a href="${REPO_URL}/blob/main/LICENSE-CODE" target="_blank" rel="noreferrer">LICENSE-CODE ${icon('external')}</a>
            (MIT).
          </p>
        </div>

        <div class="credits-license-summary">
          <span class="credits-summary-mark">${slimeMark(42)}</span>
          <ul>${licenseSummary.map((line) => `<li>${icon('check')} ${line}</li>`).join('')}</ul>
        </div>

        <ul class="credits-license-list">
          ${licenses
            .map(
              (entry) => `<li class="credits-license">
                <div class="credits-license-head">
                  <h3>${entry.title}</h3>
                  <span class="license-tag">${entry.license}</span>
                </div>
                <p class="credits-license-origin">${entry.origin}</p>
                <p class="credits-license-details">${entry.details}</p>
              </li>`,
            )
            .join('')}
        </ul>

        <div class="credits-note">
          <p>
            ${icon('info')} En réutilisant un extrait de code des chapitres 01 à 20, conservez les notices de
            copyright et d’attribution de MonoGame.Samples et indiquez vos modifications. Pour les textes et
            schémas originaux, créditez « MonoQuest — MonsieurM2 », indiquez les modifications et partagez
            votre adaptation sous CC BY-SA 4.0. Consultez aussi le
            <a href="https://github.com/MonoGame/MonoGame.Samples/blob/3.8.5/LICENSE.TXT" target="_blank" rel="noreferrer">texte intégral de MonoGame.Samples ${icon('external')}</a>
            et la
            <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">licence CC BY-SA 4.0 ${icon('external')}</a>.
          </p>
        </div>
      </section>

      <section class="credits-section" id="marque">
        <div class="section-head">
          <div>
            <p class="eyebrow">Marque et indépendance</p>
            <h2>MonoQuest n’est pas un site officiel MonoGame.</h2>
          </div>
          <p class="section-head-note">
            Les licences open source couvrent le code et les contenus, pas les noms, logos ni marques.
          </p>
        </div>
        <div class="credits-brand-card">
          <div>
            <p>
              <strong>MonoGame</strong>, le logo MonoGame et les noms associés sont des marques de la
              <strong>MonoGame Foundation, Inc.</strong> Ils sont utilisés ici uniquement pour désigner le
              framework enseigné et renvoyer vers ses ressources officielles.
            </p>
            <p>
              MonoQuest est un projet indépendant, sans affiliation, parrainage ni approbation de la
              MonoGame Foundation. La Microsoft Public License ne concède aucun droit d’utilisation des
              marques des contributeurs. Les règles d’usage du logo sont publiées dans le dépôt
              <a href="https://github.com/MonoGame/MonoGame.Logo" target="_blank" rel="noreferrer">MonoGame.Logo ${icon('external')}</a>.
            </p>
            <p>
              .NET et C# sont des marques de Microsoft Corporation. Les autres noms de produits ou de
              services cités appartiennent à leurs propriétaires respectifs.
            </p>
          </div>
          <div class="credits-brand-mark" aria-hidden="true">${slimeMark(104)}</div>
        </div>

        <div class="credits-actions">
          <a class="btn btn-primary" href="${REPO_URL}/blob/main/LICENSE" target="_blank" rel="noreferrer">Lire la licence du contenu ${icon('external')}</a>
          <a class="btn btn-secondary" href="${REPO_URL}/blob/main/CONTRIBUTING.md" target="_blank" rel="noreferrer">Contribuer au projet ${icon('external')}</a>
          <a class="btn btn-ghost" href="/parcours" data-link>Retour au parcours</a>
        </div>
      </section>
    </div>
  </div>`;
}
