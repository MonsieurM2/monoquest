# Contribuer à MonoQuest

Merci de vouloir améliorer MonoQuest ! Les retours des lecteurs sont précieux : une coquille
corrigée, une explication clarifiée ou un lien mis à jour suffisent déjà à aider les prochains
apprenants.

## Signaler une erreur de contenu

Le moyen le plus simple est d’ouvrir une issue avec le formulaire
[« Erreur de contenu »](https://github.com/MonsieurM2/monoquest/issues/new?template=erreur-de-contenu.yml).
Il te demande :

- le chapitre ou la page concernée (URL ou titre) ;
- le passage exact à corriger et ce qui te semble faux, ambigu ou obsolète ;
- la correction proposée, si tu l’as déjà ;
- une source fiable (documentation officielle, note de version, commit) quand c’est utile.

Les liens « Signaler une erreur dans ce chapitre » présents au bas des chapitres et des pages
ouvrent déjà ce formulaire avec un titre pré-rempli.

## Proposer une modification

1. Ouvre d’abord une issue pour discuter d’un changement de fond, ou vérifie qu’il n’existe pas
   déjà une issue ou une pull request sur le sujet.
2. Crée une branche depuis `main` : `git switch -c correction/chapitre-game1`.
3. Installe les dépendances avec `npm install` (Node.js 22 ou plus récent ; la CI utilise la
   version de `.nvmrc`, Node.js 24).
4. Modifie les sources, puis lance les vérifications ci-dessous.
5. Ouvre une pull request courte, avec un seul sujet par PR. Explique ce qui change et pourquoi.

## Vérifications avant une pull request

| Commande | Ce qu’elle vérifie |
| --- | --- |
| `npm run lint` | Biome : lint et format (`npm run lint:fix` corrige) |
| `npm run typecheck` | TypeScript strict |
| `npm test` | Tests unitaires Vitest |
| `npm run build` | Versions, catalogue, images, OG, typecheck, build, pré-rendu et contrôles `dist` |
| `npm run test:e2e` | Playwright + axe sur Chromium, Firefox et WebKit |
| `npm run check` | Enchaîne lint, typecheck, tests et build |

Pour les tests de bout en bout, installe les navigateurs une fois :
`npx playwright install chromium firefox webkit`. En local, tu peux viser un seul navigateur :
`PLAYWRIGHT_BROWSERS=chromium PLAYWRIGHT_CHANNEL=msedge npm run test:e2e`,
`PLAYWRIGHT_BROWSERS=firefox npm run test:e2e` ou
`PLAYWRIGHT_BROWSERS=webkit npm run test:e2e`.

`npm run check:links` vérifie aussi les liens externes des pages pré-rendues (accès réseau
nécessaire). La CI lance en plus Lighthouse CI sur une base racine.

## Conventions de contenu

- Le contenu est rédigé en **français**, avec le **tutoiement** et des phrases courtes. Les noms
  techniques restent en anglais (`SpriteBatch`, `ContentManager`, `Update`…).
- Un chapitre vit dans un seul fichier : `src/data/modules/<module>/<slug>.ts`. Le fichier
  `index.ts` du module l’exporte dans l’ordre des chapitres.
- Ne modifie pas `src/data/catalog.json`, `src/data/images.json` ni les variantes
  AVIF/WebP/Open Graph à la main : `npm run build` (et `prebuild`) les régénère. Les tests
  échouent si le catalogue n’est plus synchronisé avec les modules.
- Les versions MonoGame et .NET viennent uniquement de `src/data/version.ts`. Le README et
  `index.html` sont synchronisés par `npm run version:sync`.
- Place les nouvelles images dans `public/images/` et ajoute-les avec un bloc `image` ou
  `gallery` muni d’un texte alternatif. Les schémas animés SVG doivent couper leurs animations
  avec `@media (prefers-reduced-motion: reduce)`.
- Vérifie l’accessibilité : titres hiérarchisés, contrastes suffisants, navigation clavier,
  thèmes clair/sombre/contraste élevé, libellés explicites. Les tests axe et Playwright doivent
  rester verts.
- Respecte l’esprit du parcours : explique le pourquoi, pas seulement le comment. Les extraits
  issus du tutoriel officiel gardent leurs commentaires traduits et leurs sources.

## Licence des contributions

En proposant une pull request, tu acceptes que tes contributions originales de contenu (textes,
schémas) soient publiées sous [CC BY-SA 4.0](LICENSE), comme le reste du contenu de MonoQuest,
et que tes contributions au code du site (TypeScript, CSS, scripts, tests) soient publiées sous
[MIT](LICENSE-CODE). Les extraits de code ou assets repris de `MonoGame/MonoGame.Samples` restent sous
Microsoft Public License (Ms-PL) et portions MIT ; conserve leurs notices d’attribution.
N’ajoute que du contenu dont tu détiens les droits, ou dont la licence est compatible, et cite
toujours tes sources. Les noms et logos de marques (MonoGame Foundation, Microsoft, etc.) ne
sont pas couverts par ces licences.

## Comportement

Sois bienveillant et respectueux. Les désaccords techniques se règlent avec des arguments et des
sources. Les mainteneurs peuvent reformuler, compléter ou refuser une contribution pour garder le
parcours exact, cohérent et accessible. Merci pour ton aide !
