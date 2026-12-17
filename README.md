# MonoQuest

Site d'apprentissage du **C#** et de **MonoGame** pour débutant total, en français.
Le fil rouge est la construction de *Dungeon Slime*, le jeu 2D du tutoriel officiel
MonoGame, revisité en 25 chapitres avec quiz et exercices.

<!-- versions:start -->
![MonoGame 3.8.6.1](https://img.shields.io/badge/MonoGame-3.8.6.1-0b6b53?style=flat-square)
![.NET 10](https://img.shields.io/badge/.NET-10-512bd4?style=flat-square)
![Vérifié décembre 2026](https://img.shields.io/badge/V%C3%A9rifi%C3%A9-d%C3%A9cembre%202026-8a5d0a?style=flat-square)
![Contenu CC BY-SA 4.0](https://img.shields.io/badge/Contenu-CC%20BY--SA%204.0-0b6b53?style=flat-square)

**Version vérifiée :** MonoGame 3.8.6.1 (4 novembre 2026), .NET 10.
<!-- versions:end -->

## Contenu

- **25 chapitres** répartis en 5 modules : Démarrer, Les fondations, Un jeu vivant, Le jeu complet et Pour aller plus loin (5 chapitres bonus : sauvegarde, débogage, tests, backends, accessibilité).
- **102 questions de quiz** avec explication après chaque réponse, plus un quiz final de 20 questions et un quiz C# de 8 questions.
- **71 exercices** optionnels avec solutions repliables à chaque chapitre, dont des exercices interactifs « remettre dans l’ordre ».
- **Des fiches de révision** (parcours express, fiches par module, architecture finale, quiz à revoir), un **glossaire**, une **FAQ** et un dépannage des erreurs fréquentes.
- **Des notes personnelles** par chapitre, enregistrées dans le navigateur.
- **Un guide C#** pour les prérequis du langage, une page de ressources et une page **Crédits et licence**.
- **Des schémas animés originaux** pour la boucle de jeu, les scènes et les atlas (animations coupées si `prefers-reduced-motion` est actif), des états vides soignés (recherche sans résultat, progression à zéro, quiz non commencé) et des transitions discrètes entre pages.
- Progression, scores et notes sauvegardés dans le navigateur, sans compte ni cookie.
- Recherche plein cours (`Ctrl`/`Cmd` + `K`), thème clair papier et émeraude, responsive.
- En ligne : [monsieurm2.github.io/monoquest](https://monsieurm2.github.io/monoquest/).

Le code C# des chapitres 1 à 20 reprend celui du dépôt officiel
[`MonoGame/MonoGame.Samples`](https://github.com/MonoGame/MonoGame.Samples)
(`Tutorials/learn-monogame-2d`), avec les commentaires et explications traduits.
Les cinq chapitres bonus proposent des exemples originaux (sauvegarde, débogage,
tests, backends, accessibilité).

## Stack

Vite 8 + TypeScript strict, sans framework UI. Le HTML est généré par des
fonctions de rendu, les styles sont écrits à la main dans un fichier unique
(`src/styles/site.css`, thèmes clair, sombre et contraste élevé), la coloration
syntaxique vient de `highlight.js`, le lint/format utilise Biome, les tests
utilisent Vitest (avec jsdom pour les interactions DOM) et Playwright + axe-core
pour le bout en bout et l’accessibilité.

- **Chargement à la demande** : l’accueil ne charge qu’un catalogue léger ; le
  contenu des chapitres, le quiz, le guide C# et la recherche arrivent dans des
  chunks séparés au moment utile.
- **Pages pré-rendues** : `npm run build` génère un HTML complet par route
  (33 pages), le `404.html`, le `sitemap.xml` et le `robots.txt`. Les URLs
  profondes sont servies avec un vrai contenu et leurs métadonnées (titre,
  description, canonical, Open Graph, Twitter, JSON-LD `Course`, `Quiz`,
  `LearningResource` et image OG 1200×630 par chapitre).
- **Images optimisées** : variantes AVIF et WebP générées par `sharp` avec repli
  PNG/GIF/SVG, dimensions intrinsèques dans `src/data/images.json` et
  préchargement de l’image et de la police du héros.
- **Polices locales** : seuls les sous-ensembles latins d’Inter, Space Grotesk et
  JetBrains Mono sont embarqués.
- **Accessibilité** : lien d’évitement, focus géré à chaque changement de page,
  région `aria-live` stable pour le quiz, recherche `listbox`/`option` avec
  `aria-activedescendant`, `aria-current` dans les sommaires, tableaux et blocs
  de code défilables au clavier, thème sombre (`prefers-color-scheme`),
  contraste élevé (bouton + préférence système), contrastes conformes, cibles
  tactiles élargies, transitions de page coupées par `prefers-reduced-motion` et
  styles d’impression.
- **Hors ligne** : service worker facultatif (`public/sw.js`) enregistré en
  production uniquement, jamais sur localhost ni 127.0.0.1.

## Développement

Node.js 22 ou plus récent (voir `.nvmrc` pour la version utilisée en CI).

```bash
npm install
npm run dev            # http://127.0.0.1:5173
npm run typecheck      # vérification TypeScript
npm run lint           # Biome : lint + format (lint:fix pour corriger)
npm run test           # tests Vitest
npm run test:watch     # tests en continu
npm run test:e2e       # Playwright : parcours, quiz, recherche, mobile, axe
npm run build          # validation contenu + images + OG + typecheck + build + pré-rendu + contrôles dist et totaux
npm run preview        # prévisualiser le build
npm run check          # lint + typecheck + tests + build
npm run check:dist     # vérifier un dist/ déjà construit (même base que le build : GITHUB_REPOSITORY ou SITE_BASE)
npm run check:totals   # vérifier les totaux affichés (chapitres, questions, exercices, durée)
npm run check:links    # vérifier les liens externes des pages pré-rendues
npm run version:sync   # synchroniser les badges de version du README et index.html depuis src/data/version.ts
npm run catalog:build  # régénérer src/data/catalog.json
npm run images:build   # régénérer AVIF/WebP et src/data/images.json
npm run og:build       # régénérer les images Open Graph des chapitres
npm run css:coverage   # mesurer la couverture CSS du build (Chromium requis)
npm run lighthouse     # budget Lighthouse CI (dist/ en base racine)
npm run versions:check # veille des versions (npm, MonoGame, Gum)
```

Les tests Playwright tournent par défaut sur Chromium, Firefox et WebKit (le moteur de Safari) :
`npx playwright install chromium firefox webkit`. Pour n’en lancer qu’un ou utiliser Edge en local :
`PLAYWRIGHT_BROWSERS=chromium PLAYWRIGHT_CHANNEL=msedge npm run test:e2e`
ou `PLAYWRIGHT_BROWSERS=firefox npm run test:e2e`, `PLAYWRIGHT_BROWSERS=webkit npm run test:e2e`.

## Structure

```
src/
  components/   rendu des pages (accueil, parcours, leçon, quiz, ressources,
                révision, glossaire, crédits…) et tests de rendu
  content/code/ extraits de code C# du tutoriel officiel
  data/         catalogue léger (catalog.json, images.json), modules de chapitres
                (un fichier par chapitre dans data/modules/<module>/),
                validation de schéma (validate.ts), révision, glossaire,
                version.ts (source unique des versions et dates), site.ts (URLs)
                all.ts réserve l’accès synchrone complet aux tests et au pré-rendu
  lib/          utilitaires (DOM, progression, notes, recherche, SEO, images,
                préférences de contraste, plateforme, scores de quiz, sommaire)
  styles/       site.css : polices, design system, pages et thèmes
  main.ts       point d’entrée, routeur, chargement différé, écran de secours
  prerender.ts  rendu statique utilisé par le build
scripts/
  sync-version.mjs      synchronise README et index.html depuis src/data/version.ts
  generate-catalog.mjs  met à jour catalog.json depuis les chapitres
  optimize-images.mjs   génère AVIF/WebP et le manifeste de dimensions
  generate-og.mjs       génère une image Open Graph par chapitre
  prerender.mjs         écrit les pages statiques, le 404, le sitemap et robots.txt
  check-dist.mjs        vérifie le HTML pré-rendu, les métadonnées, le 404, le sitemap et robots.txt
  check-totals.mjs      vérifie la cohérence des totaux affichés et du catalogue
  check-links.mjs       vérifie les liens externes des pages pré-rendues
  check-versions.mjs    compare les versions npm, MonoGame et Gum
  css-coverage.mjs      mesure la couverture CSS réelle via Chromium
public/images/  captures, schémas, variantes AVIF/WebP et architecture-finale.svg
public/og/      images Open Graph 1200×630 générées par chapitre
public/sw.js    service worker hors ligne facultatif
tests/e2e/      tests Playwright (navigation, quiz, progression, recherche, mobile, transitions, axe)
LICENSE         licence CC BY-SA 4.0 du contenu du site
LICENSE-CODE    licence MIT du code source du site
CONTRIBUTING.md guide de contribution et rappel des licences
.github/ISSUE_TEMPLATE/erreur-de-contenu.yml  formulaire d’issue « Erreur de contenu »
```

## Tests et maintenance

- **Vitest** couvre le routeur, la progression locale (données corrompues,
  stockage indisponible ou en quota), la recherche, les scores de quiz, les
  préférences de contraste, la détection de plateforme, le hash sécurisé, les
  métadonnées SEO/JSON-LD, le rendu des blocs (images AVIF/WebP, tableaux
  clavier), le pré-rendu, les interactions DOM (démarrage et quiz au clavier,
  région live, sommaire mobile, exercices à ordonner), la synchronisation des
  versions et l’intégrité du contenu.
- **Playwright + axe-core** tournent sur Chromium, Firefox et WebKit et
  vérifient la navigation, le quiz (état « non commencé » puis questions), la
  progression, la recherche `listbox`/`aria-activedescendant` et son état vide
  avec suggestions, le menu mobile, le hero mobile sans retour à la ligne de la
  version, le sommaire mobile persistant, les transitions de page (actives puis
  coupées avec `prefers-reduced-motion`), la page crédits, la 404 et l’absence
  de violation axe en thèmes clair, sombre et contraste élevé.
- **Validation de schéma** : `src/data/validate.ts` contrôle slugs uniques,
  chapitres ordonnés, bornes des bonnes réponses, options, durées, blocs,
  exercices et sources ; le pré-rendu échoue si le contenu est invalide.
- **En fin de build**, `scripts/check-dist.mjs` vérifie chaque page pré-rendue
  (titre, canonical, contenu, Open Graph/Twitter, JSON-LD, image OG par
  chapitre, préfixe de base GitHub Pages, assets, sitemap 33 URLs, `robots.txt`,
  `404.html` en `noindex` sans canonical) et `scripts/check-totals.mjs` compare
  chapitres, questions, exercices et durée affichés avec les données.
- **Source unique des versions** : `src/data/version.ts` alimente l’accueil, le
  pied de page, la description de `index.html`, les badges du README (via
  `scripts/sync-version.mjs`, exécuté au prebuild et vérifié au build), la veille
  `scripts/check-versions.mjs`, le contenu des chapitres et les tests ; un test
  échoue si la version ou sa date de sortie réapparaît en dur dans les données.
  Pour changer de version MonoGame ou de SDK .NET, modifie uniquement ce fichier
  puis lance `npm run version:sync`.
- **Qualité CSS** : `npm run css:coverage` mesure la couverture réelle du build
  dans Chromium (environ 75 % sur les pages principales desktop et mobile) ; la
  règle morte `.chip` a été supprimée lors de la fusion des feuilles dans
  `src/styles/site.css`.
- **Après une modification des titres, descriptions, durées ou du nombre de
  quiz/exercices**, `prebuild` régénère `src/data/catalog.json`, les images
  AVIF/WebP et les images OG ; le test d’intégrité échoue si le catalogue n’est
  plus synchronisé avec les modules.
- **CI** : `ci.yml` lance sur chaque PR le lint, le typecheck, Vitest, le build
  pré-rendu, la vérification des liens externes, Playwright + axe sur Chromium,
  Firefox et WebKit et le budget Lighthouse CI (`lighthouserc.json` :
  performance ≥ 0,85, accessibilité ≥ 0,95, SEO ≥ 0,90, meilleures pratiques
  ≥ 0,90, poids < 800 ko).
  `deploy.yml` relance lint, typecheck, tests et build avant chaque déploiement.
- **Veille** : Dependabot (`.github/dependabot.yml`) surveille npm et GitHub
  Actions chaque semaine ; `version-watch.yml` exécute chaque lundi
  `npm run versions:check` (Vite, highlight.js, fontsource, MonoGame, Gum) et
  publie le résultat dans le résumé du job.
- Les nouvelles routes doivent être ajoutées dans `src/router.ts`, `src/main.ts`
  et `src/prerender.ts` ; les métadonnées correspondantes vivent dans
  `src/lib/meta.ts`.

## Licence, crédits et contributions

- **Contenu original** : Creative Commons Attribution - Partage dans les mêmes conditions 4.0
  International (CC BY-SA 4.0), texte intégral dans [`LICENSE`](LICENSE).
- **Code du site** (TypeScript, CSS, scripts, tests) : licence MIT, texte intégral dans
  [`LICENSE-CODE`](LICENSE-CODE).
- **Code et assets du tutoriel** (chapitres 01 à 20) : `MonoGame/MonoGame.Samples` sous
  Microsoft Public License (Ms-PL) et portions MIT ; les notices d’attribution sont conservées.
- **Marque** : MonoGame et son logo appartiennent à la MonoGame Foundation, Inc. MonoQuest est
  une adaptation indépendante, sans affiliation ni approbation de la Fondation.
- La page [Crédits et licence](https://monsieurm2.github.io/monoquest/credits/) détaille chaque
  source et chaque licence ; le fichier [`CONTRIBUTING.md`](CONTRIBUTING.md) explique comment
  proposer une correction, et le formulaire d’issue « Erreur de contenu »
  (`.github/ISSUE_TEMPLATE/erreur-de-contenu.yml`) sert de point d’entrée aux lecteurs.

## Déploiement

Le site est publié sur GitHub Pages par GitHub Actions
([`deploy.yml`](.github/workflows/deploy.yml)). Chaque push sur `main` vérifie
les tests, construit le site et le déploie.

Le build détecte automatiquement le sous-dossier du dépôt à partir de
`GITHUB_REPOSITORY`. En local, le site reste à la racine ; pour simuler un
déploiement de projet :

```bash
GITHUB_REPOSITORY=utilisateur/monoquest npm run build
```

GitHub Pages renvoie un code HTTP 404 sur les routes profondes lorsqu’il se
contente de servir `404.html` comme coquille SPA. Le pré-rendu corrige ce point :
chaque page publique (par exemple `/cours/...`) est générée dans un dossier avec
son propre `index.html`, donc servie en HTTP 200 avec son contenu et ses
métadonnées, sans attendre JavaScript. Le `404.html` statique reste utilisé pour
les URLs réellement inconnues (page enrichie avec recherche et chapitres
suggérés, balise `noindex`, sans canonical).

Pour forcer une base racine (« / ») indépendamment de `GITHUB_REPOSITORY`
(utile pour Lighthouse CI) : `SITE_BASE=/ npm run build`.

## Sources

- [Tutoriel officiel MonoGame — Building 2D games](https://docs.monogame.net/articles/tutorials/building_2d_games/index.html)
- [Guide officiel — Getting Started](https://docs.monogame.net/articles/tutorials/getting_started/index.html)
- [Notes de version MonoGame 3.8.6.1](https://monogame.net/blog/2026-08-14-3.8.6.1-release-2026)
- [Notes de version MonoGame 3.8.6](https://monogame.net/blog/2026-10-26-3.8.6-release-2026/)
- [Documentation MonoGame](https://docs.monogame.net/)
