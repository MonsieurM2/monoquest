import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'bibliotheque',
  chapter: 4,
  module: 'demarrer',
  title: 'Une bibliothèque de jeu réutilisable',
  navTitle: 'La bibliothèque MonoGameLibrary',
  description:
    'Sépare ton moteur maison du jeu lui-même : crée une bibliothèque de classes, une classe Core et un point d’accès unique aux systèmes graphiques.',
  duration: 25,
  objectives: [
    'Créer un projet de bibliothèque de classes MonoGame',
    'Ajouter une référence de projet depuis le jeu',
    'Comprendre le patron singleton utilisé par Core',
    'Faire dériver Game1 de Core',
  ],
  blocks: [
    {
      t: 'p',
      html: 'À ce stade, tout vit dans <code>Game1.cs</code>. Ça fonctionne, mais ton jeu et ton « moteur » sont mélangés. Dans ce chapitre, tu sépares les deux : <code>DungeonSlime</code> contiendra le jeu, <code>MonoGameLibrary</code> contiendra les briques réutilisables (graphismes, entrées, audio, scènes).',
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi une bibliothèque de classes ?',
      html: 'Pour réutiliser ton code dans un autre jeu, pour garder une séparation nette entre infrastructure et contenu, et pour tester plus facilement. C’est aussi la structure utilisée par les projets MonoGame professionnels.',
    },
    { t: 'h2', text: 'Créer la bibliothèque' },
    {
      t: 'p',
      html: 'MonoGame fournit le modèle <strong>MonoGame Game Library</strong>, déjà configuré avec la bonne référence de framework. Place-toi dans le dossier parent de <code>DungeonSlime</code> (celui qui contient le dossier <code>DungeonSlime/</code> créé au chapitre 2). La bibliothèque se crée à côté du jeu, pas dedans :',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal, dans le dossier parent de DungeonSlime',
      code: `dotnet new mglib -n MonoGameLibrary
dotnet new sln -n DungeonSlime --format sln
dotnet sln DungeonSlime.sln add DungeonSlime/DungeonSlime.csproj MonoGameLibrary/MonoGameLibrary.csproj
dotnet add DungeonSlime/DungeonSlime.csproj reference MonoGameLibrary/MonoGameLibrary.csproj

dotnet build DungeonSlime.sln`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi `dotnet new sln` ?',
      html: 'Le modèle <code>mgdesktopgl</code> crée le projet, pas de fichier solution. Avec le SDK .NET 10, <code>dotnet new sln</code> produit par défaut une solution <code>.slnx</code> ; l’option <code>--format sln</code> génère le <code>DungeonSlime.sln</code> classique, comme dans le tutoriel officiel. Si tu as créé le projet depuis VS Code avec C# Dev Kit, une solution existe déjà : saute <code>dotnet new sln</code> et utilise son nom (<code>DungeonSlime.sln</code> ou <code>DungeonSlime.slnx</code>) dans la commande <code>dotnet sln</code>.',
    },
    {
      t: 'p',
      html: 'Tu obtiens deux dossiers côte à côte, <code>DungeonSlime/</code> et <code>MonoGameLibrary/</code>, réunis par la solution. <code>dotnet build DungeonSlime.sln</code> doit réussir sans erreur. Le modèle génère aussi un <code>Game1.cs</code>, un dossier <code>Content</code> et un dossier <code>.config</code> dans la bibliothèque. Supprime-les : une bibliothèque n’est pas un jeu exécutable. Elle n’a besoin ni de point d’entrée, ni de contenu propre.',
    },
    { t: 'h2', text: 'La classe Core' },
    {
      t: 'p',
      html: 'Crée <code>Core.cs</code> à la racine de <code>MonoGameLibrary</code>. Cette classe dérive de <code>Game</code> et centralise ce que tous tes jeux auront besoin de partager : le périphérique graphique, le <code>SpriteBatch</code>, le <code>ContentManager</code>, et plus tard l’audio, les entrées et les scènes.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Core.cs',
      code: code.core_04,
    },
    {
      t: 'p',
      html: 'Trois détails méritent ton attention :',
    },
    {
      t: 'list',
      ordered: true,
      items: [
        '<strong>Le singleton.</strong> <code>s_instance</code> est statique et <code>Instance</code> l’expose. Le constructeur lève une exception si on tente de créer un deuxième <code>Core</code> : un jeu, un point d’entrée.',
        '<strong>Les propriétés statiques.</strong> <code>Core.SpriteBatch</code>, <code>Core.Content</code> et <code>Core.GraphicsDevice</code> sont accessibles partout sans passer une référence. C’est pratique pour un petit jeu ; pour un gros projet, on préférerait l’injection de dépendances.',
        '<strong>Le mot-clé <code>new</code>.</strong> Sur <code>GraphicsDevice</code> et <code>Content</code>, il masque volontairement les propriétés d’instance héritées de <code>Game</code> par des propriétés statiques. À l’intérieur de <code>Core</code>, <code>base.Content</code> continue de pointer vers l’original.',
      ],
    },
    { t: 'h2', text: 'Faire dériver Game1 de Core' },
    {
      t: 'p',
      html: 'Dans <code>Game1.cs</code>, supprime les champs <code>_graphics</code> et <code>_spriteBatch</code>, ajoute <code>using MonoGameLibrary;</code>, puis fais dériver <code>Game1</code> de <code>Core</code>. Le constructeur appelle le constructeur de base avec le titre et la résolution.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs',
      code: code.game1_04,
    },
    {
      t: 'p',
      html: 'Lance le jeu : la fenêtre s’appelle désormais « Dungeon Slime » et mesure 1280 × 720. Le rendu est identique, mais l’architecture a changé. <code>Game1</code> ne s’occupe plus que du jeu ; <code>Core</code> s’occupe de la plomberie.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: '« The type or namespace name Core could not be found »',
      html: 'Deux causes possibles : le <code>using MonoGameLibrary;</code> manque, ou la référence de projet n’a pas été ajoutée. Vérifie que <code>dotnet add reference</code> a bien modifié le <code>.csproj</code> du jeu.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Un singulier détail de conception',
      html: 'Le singleton est simple et lisible, mais il crée un couplage global. C’est un choix assumé du tutoriel pour un jeu solo. Si tu réutilises <code>Core</code> dans plusieurs jeux en parallèle, il faudra le remettre en question.',
    },
  ],
  quiz: [
    {
      question: 'Quel modèle de projet crée la bibliothèque MonoGame ?',
      options: ['mglib', 'classlib', 'mgdesktopgl', 'mgtemplate'],
      correct: 0,
      explanation:
        'dotnet new mglib crée une bibliothèque de classes déjà configurée avec les références MonoGame. Un classlib standard demanderait d’ajouter les paquets à la main.',
    },
    {
      question: 'Pourquoi le constructeur de Core lève-t-il une exception si s_instance existe déjà ?',
      options: [
        'Pour empêcher deux jeux de tourner dans le même processus',
        'Parce que C# interdit deux instances de Game',
        'Pour libérer la mémoire du premier jeu',
        'Pour éviter un conflit de résolution',
      ],
      correct: 0,
      explanation:
        'Core applique le patron singleton : il ne doit exister qu’un seul point d’entrée de jeu. Cela garantit que Core.Instance, Core.SpriteBatch et Core.Content désignent toujours le même jeu.',
    },
    {
      question: 'Que fait le mot-clé new sur public static new GraphicsDevice GraphicsDevice ?',
      options: [
        'Il crée une nouvelle instance du GPU',
        'Il masque volontairement le membre hérité de Game par un membre statique',
        'Il rend la propriété accessible seulement dans Core',
        'Il initialise automatiquement le GraphicsDevice',
      ],
      correct: 1,
      explanation:
        'new indique au compilateur que l’on masque intentionnellement le membre hérité. Ici, il permet d’exposer une version statique de GraphicsDevice.',
    },
    {
      question: 'Pourquoi supprimer Content/ et .config/ de la bibliothèque ?',
      options: [
        'Parce qu’ils sont corrompus',
        'Parce qu’une bibliothèque n’a pas besoin de compiler ses propres assets ni de lancer un jeu',
        'Parce que MonoGame ne les supporte pas',
        'Parce qu’ils ralentissent le rendu',
      ],
      correct: 1,
      explanation:
        'Le modèle de bibliothèque reprend la structure d’un projet de jeu. Ici, les assets et les outils MGCB restent dans le projet de jeu ; la bibliothèque ne contient que du code réutilisable.',
    },
  ],
  exercises: [
    {
      title: 'Changer la configuration du jeu',
      level: 'Facile',
      prompt:
        'Modifie l’appel au constructeur de <code>Core</code> pour lancer le jeu en 1600 × 900 avec le titre « Dungeon Slime — Prototype ». Vérifie le résultat.',
      hint: 'Le constructeur de Core prend (title, width, height, fullScreen).',
      solution: `public Game1() : base("Dungeon Slime — Prototype", 1600, 900, false)
{
}`,
    },
    {
      title: 'Ajouter un accès pratique',
      level: 'Intermédiaire',
      prompt:
        'Ajoute à <code>Core</code> une propriété statique <code>public static Rectangle ScreenBounds</code> qui retourne un rectangle <code>(0, 0, width, height)</code> correspondant à la fenêtre. Initialise-la dans le constructeur.',
      hint: 'Graphics.PreferredBackBufferWidth et Height sont disponibles après avoir défini la résolution. Rectangle vient de Microsoft.Xna.Framework.',
      solution: `public static Rectangle ScreenBounds { get; private set; }

// Dans le constructeur, après avoir défini la taille :
ScreenBounds = new Rectangle(0, 0, width, height);`,
    },
    {
      title: 'Réfléchir au singleton',
      level: 'Défi',
      prompt:
        'Écris trois raisons pour lesquelles le singleton de Core peut poser problème dans un gros projet, puis propose une alternative simple.',
      hint: 'Pense aux tests, aux dépendances cachées et à l’ordre d’initialisation.',
      solution:
        '1) Les tests unitaires ne peuvent pas créer facilement un faux Core. 2) Les dépendances sont cachées : une méthode peut utiliser Core.SpriteBatch sans que sa signature l’indique. 3) L’ordre d’initialisation devient implicite et fragile. Alternative : passer les services nécessaires en paramètres de constructeur (injection de dépendances), ou créer un conteneur de services explicite.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 04 officiel — Creating a Class Library',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/04_creating_a_class_library/index.html',
    },
  ],
};

export default lesson;
