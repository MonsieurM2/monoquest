# MonoQuest

Site d'apprentissage du **C#** et de **MonoGame** pour débutant total, en français.
Le fil rouge est la construction de *Dungeon Slime*, le jeu 2D du tutoriel officiel
MonoGame, revisité en 25 chapitres avec quiz et exercices.

**Version vérifiée :** MonoGame 3.8.6.1 (4 novembre 2026), .NET 10.

## Contenu

- **25 chapitres** répartis en 5 modules : Démarrer, Les fondations, Un jeu vivant, Le jeu complet et Pour aller plus loin (5 chapitres bonus : sauvegarde, débogage, tests, backends, accessibilité).
- **102 questions de quiz** avec explication après chaque réponse.
- **Des exercices optionnels** avec solutions repliables à chaque chapitre, dont des exercices interactifs « remettre dans l’ordre ».
- **Des fiches de révision** (parcours express, fiches par module, architecture finale, quiz à revoir), un **glossaire**, une **FAQ** et un dépannage des erreurs fréquentes.
- **Des notes personnelles** par chapitre, enregistrées dans le navigateur.
- **Un guide C#** pour les prérequis du langage.
- **Un quiz final de 20 questions** et une page de ressources.
- Progression, scores, notes et chapitre en cours sauvegardés dans le navigateur.
- Recherche plein cours (`Ctrl`/`Cmd` + `K`), thème clair papier et émeraude, responsive.
- En ligne : [monsieurm2.github.io/monoquest](https://monsieurm2.github.io/monoquest/).

Le code C# des chapitres 1 à 20 reprend celui du dépôt officiel
[`MonoGame/MonoGame.Samples`](https://github.com/MonoGame/MonoGame.Samples)
(`Tutorials/learn-monogame-2d`), avec les commentaires et explications traduits.
Les cinq chapitres bonus proposent des exemples originaux (sauvegarde, débogage,
tests, backends, accessibilité).

## Stack

Vite 8 + TypeScript strict, sans framework UI. Le HTML est généré par des
fonctions de rendu, les styles sont écrits à la main (thème clair), la
coloration syntaxique vient de `highlight.js`.

## Développement

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run typecheck  # vérification TypeScript
npm run build      # build de production dans dist/
npm run preview    # prévisualiser le build
```

## Structure

```
src/
  components/   rendu des pages (accueil, parcours, leçon, quiz, ressources,
                révision, glossaire…)
  content/code/ extraits de code C# du tutoriel officiel
  data/         contenu pédagogique : modules, chapitres (dont bonus.ts),
                quiz, exercices, révision, glossaire, constantes de version
  lib/          utilitaires (DOM, progression locale, notes personnelles)
  styles/       design system et styles des pages
  main.ts       point d'entrée et routeur
public/images/  captures, schémas et architecture-finale.svg
```

## Déploiement

Le site est publié sur GitHub Pages par GitHub Actions
([`deploy.yml`](.github/workflows/deploy.yml)). Chaque push sur `main` construit
le site et le déploie.

Le build détecte automatiquement le sous-dossier du dépôt à partir de
`GITHUB_REPOSITORY` et génère un `404.html` qui sert la coquille de
l'application, afin que les URLs propres (`/cours/...`) fonctionnent aussi au
rechargement direct.

Pour un build manuel destiné à un sous-dossier :

```bash
GITHUB_REPOSITORY=utilisateur/monogame npm run build
```

## Sources

- [Tutoriel officiel MonoGame — Building 2D games](https://docs.monogame.net/articles/tutorials/building_2d_games/index.html)
- [Guide officiel — Getting Started](https://docs.monogame.net/articles/tutorials/getting_started/index.html)
- [Notes de version MonoGame 3.8.6.1](https://monogame.net/blog/2026-08-14-3.8.6.1-release-2026)
- [Notes de version MonoGame 3.8.6](https://monogame.net/blog/2026-10-26-3.8.6-release-2026/)
- [Documentation MonoGame](https://docs.monogame.net/)
