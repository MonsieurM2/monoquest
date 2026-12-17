import type { ModuleId } from './types';
import { DOTNET_VERSION, MONOGAME_VERSION } from './version';

export interface ExpressStep {
  number: string;
  title: string;
  text: string;
  href: string;
  label: string;
}

export interface ModuleSheet {
  module: ModuleId;
  title: string;
  summary: string;
  keyPoints: string[];
  pitfalls: string[];
  checklist: string[];
}

export const expressSteps: ExpressStep[] = [
  {
    number: '01',
    title: 'Installer et lancer',
    text: `SDK .NET ${DOTNET_VERSION}, modèles MonoGame ${MONOGAME_VERSION}, un projet mgdesktopgl et une fenêtre bleu bleuet.`,
    href: '/cours/installation',
    label: 'Chapitre 02 · Installer son environnement',
  },
  {
    number: '02',
    title: 'Comprendre la boucle de jeu',
    text: 'Initialize, LoadContent, Update, Draw : le cycle qui fait tourner chaque jeu MonoGame.',
    href: '/cours/game1',
    label: 'Chapitre 03 · La boucle de jeu',
  },
  {
    number: '03',
    title: 'Compiler ses assets',
    text: 'Content Pipeline, MGCB, Content Builder : les fichiers deviennent des .xnb chargés par Content.Load.',
    href: '/cours/content-pipeline',
    label: 'Chapitre 05 · Le pipeline de contenu',
  },
  {
    number: '04',
    title: 'Afficher et animer des sprites',
    text: 'SpriteBatch, Texture2D, atlas et animations : le rendu 2D de base.',
    href: '/cours/sprite-animation',
    label: 'Chapitre 08 · Sprite et animation',
  },
  {
    number: '05',
    title: 'Gérer entrées et collisions',
    text: 'Clavier, souris, manette, InputManager, puis collisions cercle/cercle et rectangle/rectangle.',
    href: '/cours/collisions',
    label: 'Chapitre 11 · Les collisions',
  },
  {
    number: '06',
    title: 'Structurer le jeu',
    text: 'Scènes, tilemaps, audio, texte et interface Gum : Dungeon Slime prend forme.',
    href: '/cours/scenes',
    label: 'Chapitre 15 · Les scènes',
  },
  {
    number: '07',
    title: 'Publier et aller plus loin',
    text: 'Publier en Release, puis sauvegarde, tests, débogage, nouveaux backends et accessibilité.',
    href: '/cours/publication',
    label: 'Chapitre 20 · Packager et publier',
  },
];

export const moduleSheets: ModuleSheet[] = [
  {
    module: 'demarrer',
    title: 'Démarrer',
    summary: 'Le vocabulaire MonoGame, l’environnement .NET 10 et la première boucle de jeu.',
    keyPoints: [
      'MonoGame est un framework C# : il fournit la boucle de jeu, le rendu, le son et les entrées, pas un éditeur.',
      'Le SDK .NET 10 est recommandé ; .NET 9 et .NET 8 ne sont plus supportés depuis le 10 novembre 2026.',
      'Le parcours utilise le modèle classique mgdesktopgl (net9.0, MGCB) ; le modèle monogame (net10.0, Content Builder) est la voie recommandée pour un nouveau projet.',
      'Game1 hérite de Game : Initialize prépare, LoadContent charge, Update met à jour, Draw dessine.',
      'MonoGameLibrary regroupe le code partagé (Core, InputManager, AudioController) dans une bibliothèque.',
    ],
    pitfalls: [
      'Oublier dotnet tool restore : l’outil MGCB local n’est pas installé et le build échoue.',
      'Mettre l’extension .png dans Content.Load : le chemin s’écrit sans extension.',
      'Confondre Update (logique, à chaque image) et Draw (rendu uniquement).',
    ],
    checklist: [
      'Je sais lancer un projet avec dotnet run et lire la sortie du terminal.',
      'Je peux expliquer le rôle de Initialize, LoadContent, Update et Draw.',
      'Je sais où se trouvent Game1.cs, Content.mgcb et le dossier Content.',
      'Je sais créer un projet avec mgdesktopgl et avec monogame.',
    ],
  },
  {
    module: 'fondations',
    title: 'Les fondations',
    summary: 'Assets, textures, atlas, animations et entrées : les briques du rendu 2D.',
    keyPoints: [
      'Le Content Pipeline compile les assets avant l’exécution ; Content.Load lit le résultat compilé.',
      'SpriteBatch.Begin et End encadrent les dessins ; PointClamp garde le pixel art net.',
      'Un atlas regroupe plusieurs images dans une seule texture pour limiter les changements de texture.',
      'Une animation est une suite de rectangles source découpés dans une planche de sprites.',
      'InputManager centralise clavier, souris et manette (IsKeyDown, WasKeyJustPressed, LeftThumbStick…) ; GameController transforme ces entrées en actions.',
    ],
    pitfalls: [
      'Dessiner sans appeler SpriteBatch.Begin/End, ou imbriquer deux Begin.',
      'Oublier d’ajouter un asset au projet de contenu : ContentLoadException au chargement.',
      'Utiliser une durée d’image fixe au lieu de gameTime.ElapsedGameTime.',
    ],
    checklist: [
      'Je sais ajouter une image au pipeline et la charger avec Content.Load.',
      'Je sais dessiner un sprite, le déplacer et le faire tourner.',
      'Je comprends comment un atlas et une animation fonctionnent ensemble.',
      'Je sais lire l’état du clavier et de la manette via InputManager.',
    ],
  },
  {
    module: 'gameplay',
    title: 'Un jeu vivant',
    summary: 'Collisions, tilemaps, audio, texte, scènes et défilement : le jeu prend vie.',
    keyPoints: [
      'Deux cercles se touchent quand la distance entre leurs centres est inférieure ou égale à la somme des rayons.',
      'Une tilemap est une grille de tuiles dessinées à partir d’un atlas ; seules les tuiles visibles doivent être dessinées.',
      'AudioController sépare musique et effets ; Song et SoundEffect se chargent via le pipeline.',
      'Le changement de scène passe par une scène suivante mémorisée, puis un TransitionScene sur la frame suivante.',
      'Le fond défilant se dessine avec un offset de texture et SamplerState.PointWrap : la texture se répète sans couture quand l’offset augmente.',
    ],
    pitfalls: [
      'Modifier la collection de scènes ou d’entités pendant qu’on la parcourt.',
      'Oublier de libérer l’ancienne scène (Dispose, Unload) lors d’une transition.',
      'Utiliser une vitesse en pixels par image au lieu de pixels par seconde.',
    ],
    checklist: [
      'Je sais détecter une collision entre le slime et une chauve-souris.',
      'Je sais dessiner une tilemap et limiter les tuiles dessinées.',
      'Je sais jouer une musique de fond et un effet sonore.',
      'Je sais passer d’un écran titre à une scène de jeu.',
    ],
  },
  {
    module: 'pro',
    title: 'Le jeu complet',
    summary: 'Interface Gum, mécaniques du serpent, finition, shaders et publication.',
    keyPoints: [
      'Gum gère la disposition, les contrôles et le focus clavier/manette ; le tutoriel officiel utilise la version 2026.5.8.1.',
      'Le serpent avance sur une grille : chaque segment suit le précédent, et la direction ne peut pas s’inverser d’un coup.',
      'Un shader pixel traite chaque fragment ; on lui passe des paramètres avec Effect.Parameters["Nom"].SetValue(...).',
      'La publication se fait en Release avec --self-contained et un identifiant de runtime (win-x64, linux-x64, osx-arm64).',
      'L’archive publiée doit contenir l’exécutable, les DLL et le dossier Content compilé.',
    ],
    pitfalls: [
      'Mélanger using MonoGameGum et using Gum avec une version récente de Gum.',
      'Publier sans le dossier Content ou tester uniquement depuis le dossier de build.',
      'Appliquer un shader à l’interface, qui doit rester nette et lisible.',
    ],
    checklist: [
      'Je sais créer un menu Gum et naviguer au clavier ou à la manette.',
      'Je sais implémenter la croissance du serpent et la condition de game over.',
      'Je sais charger et paramétrer un effet de shader.',
      'Je sais produire une archive publiable et la tester sur une autre machine.',
    ],
  },
  {
    module: 'bonus',
    title: 'Pour aller plus loin',
    summary: 'Sauvegarde, débogage, tests, nouveaux backends et accessibilité : les réflexes d’un jeu fini.',
    keyPoints: [
      'Une sauvegarde contient des données sérialisables, versionnées, écrites de façon atomique et relues sans jamais faire planter le jeu.',
      'StorageContainer (MonoGame 3.8.6, preview) est disponible sur les backends natifs : DesktopGL4, DesktopVK, WindowsDX12 et WebGL.',
      'On mesure avant d’optimiser : 16,67 ms de budget par image à 60 FPS, et on traque les allocations dans Update et Draw.',
      'La logique pure (score, collisions, déplacements) se teste avec xUnit et dotnet test, sans fenêtre ni GPU.',
      'Le modèle monogame crée une solution multi-plateformes : Source/, Content/ (Content Builder) et Platforms/.',
      'L’accessibilité passe par des options par défaut : remappage, réduction des effets, contraste, sous-titres.',
    ],
    pitfalls: [
      'Sauvegarder un objet MonoGame comme Texture2D ou SoundEffect.',
      'Écrire le fichier de sauvegarde à chaque image ou à côté de l’exécutable.',
      'Optimiser sans mesurer ou appeler GC.Collect() à chaque frame.',
      'Transmettre une information uniquement par la couleur.',
    ],
    checklist: [
      'Je sais sauvegarder et recharger un score et des options.',
      'Je sais lire une trace d’appel et poser un point d’arrêt.',
      'Je sais écrire un test unitaire sur une règle du jeu.',
      'Je sais créer et publier un projet avec le modèle monogame.',
      'Je sais proposer des options d’accessibilité et les sauvegarder.',
    ],
  },
];
