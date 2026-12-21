import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'monogame',
  chapter: 1,
  module: 'demarrer',
  title: 'Qu’est-ce que MonoGame ?',
  navTitle: 'Qu’est-ce que MonoGame ?',
  description:
    'Un framework de jeu libre et multiplateforme, héritier de XNA. Comprends ce qu’il fait, ce qu’il ne fait pas, et pourquoi il est un excellent terrain d’apprentissage.',
  duration: 15,
  objectives: [
    'Distinguer un framework d’un moteur de jeu',
    'Situer MonoGame dans l’histoire de XNA et du jeu indépendant',
    'Identifier les systèmes fournis par MonoGame',
    'Savoir à quoi ressemblera le jeu construit dans ce parcours',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Avant d’écrire la moindre ligne de code, une question utile : à quoi joue-t-on exactement quand on choisit MonoGame ? La réponse tient en une phrase : <strong>MonoGame te fournit les briques, pas la maison.</strong>',
    },
    {
      t: 'p',
      html: 'C’est un <em>framework</em> : une bibliothèque C# qui gère la boucle de jeu, l’affichage, le son et les entrées. Tu gardes la main sur l’architecture, les outils et le rendu. À l’inverse, un moteur comme Unity ou Godot t’impose un éditeur, une scène et un ensemble de systèmes déjà assemblés.',
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'La différence en une image',
      html: 'Un moteur de jeu est une cuisine équipée : tu arrives, tu ouvres les placards et tu cuisines. MonoGame est une cuisine vide avec un excellent four : tu choisis les casseroles, la disposition et la recette. Plus de travail au départ, beaucoup plus de contrôle ensuite.',
    },
    { t: 'h2', text: 'Un héritier de XNA' },
    {
      t: 'p',
      html: 'MonoGame descend de <strong>XNA Game Studio</strong>, l’outil que Microsoft a publié en 2006 pour créer des jeux sur Windows et Xbox 360. XNA a rendu le développement de jeux accessible à toute une génération d’indépendants. Des jeux comme <em>Bastion</em> ou <em>Terraria</em> en sont issus.',
    },
    {
      t: 'p',
      html: 'Quand Microsoft abandonne XNA en 2013, la communauté continue avec MonoGame, un projet open source qui reprend l’API familière et l’ouvre à Windows, macOS, Linux, iOS, Android et aux consoles. La <a href="https://monogame.net/about/" target="_blank" rel="noreferrer">MonoGame Foundation</a> voit le jour le 29 septembre 2023 pour pérenniser le projet.',
    },
    {
      t: 'gallery',
      items: [
        { src: '/images/celeste.png', alt: 'Celeste, jeu indépendant réalisé avec MonoGame' },
        { src: '/images/stardew-valley.png', alt: 'Stardew Valley, jeu indépendant réalisé avec MonoGame' },
      ],
    },
    {
      t: 'p',
      html: 'Parmi les jeux connus construits avec MonoGame : <em>Celeste</em>, <em>Stardew Valley</em>, <em>Streets of Rage 4</em>, <em>Bastion</em>… et des milliers de projets plus modestes. C’est un framework éprouvé, pas un jouet pédagogique.',
    },
    { t: 'h2', text: 'Ce que MonoGame fournit (et ce qu’il ne fournit pas)' },
    {
      t: 'table',
      head: ['Fourni par MonoGame', 'À construire toi-même'],
      rows: [
        ['La boucle de jeu et le timing (<code>GameTime</code>)', 'L’architecture de ton jeu : scènes, entités, états'],
        ['Le rendu 2D et 3D, les shaders', 'Un éditeur de niveaux ou de scènes'],
        ['Le clavier, la souris, les manettes, le tactile', 'La physique, les collisions avancées'],
        ['Le son et la musique', 'Un système d’interface complet'],
        ['Le Content Pipeline pour compiler les assets', 'Un moteur de sauvegarde clé en main'],
        ['Les mathématiques et les types de base', 'Un exporteur de jeu : tu choisis ton packaging'],
      ],
    },
    {
      t: 'p',
      html: 'Cette liste n’est pas une faiblesse : c’est le programme. Chaque système que tu écris t’apprend quelque chose de réutilisable. Et pour ce qui est vraiment coûteux à refaire — une interface, un moteur de tuiles — la communauté fournit des bibliothèques comme <strong>Gum</strong>, que nous utiliserons en fin de parcours.',
    },
    { t: 'h2', text: 'Ce que tu vas construire : Dungeon Slime' },
    {
      t: 'p',
      html: 'Le fil rouge du parcours est un jeu complet : <strong>Dungeon Slime</strong>, un serpent dans un donjon. Tu diriges une chaîne de slimes, tu collectes des chauves-souris pour marquer des points, et tu évites de te mordre la queue. Le projet est volontairement simple à comprendre et suffisamment riche pour aborder tous les fondamentaux.',
    },
    {
      t: 'image',
      src: '/images/dungeon-slime-game.png',
      alt: 'Capture du jeu Dungeon Slime : un slime bleu poursuivi par des chauves-souris dans un donjon',
      caption: 'Dungeon Slime, le jeu que tu vas réaliser. Image : tutoriel officiel MonoGame.',
      wide: true,
    },
    {
      t: 'list',
      items: [
        'Des sprites animés et un rendu 2D maîtrisé',
        'Des contrôles clavier, souris et manette',
        'Un donjon en tilemaps et des collisions fiables',
        'Des effets sonores, une musique et un contrôleur audio',
        'Des menus, un écran-titre et une interface avec Gum',
        'Un score, des états de jeu et une publication sur itch.io',
      ],
    },
    { t: 'h2', text: 'Comment suivre ce parcours' },
    {
      t: 'steps',
      items: [
        {
          title: 'Crée un seul projet, garde-le ouvert',
          html: 'Chaque chapitre s’appuie sur le précédent. Le projet s’appelle <code>DungeonSlime</code> et la bibliothèque <code>MonoGameLibrary</code>. Ne recrée pas un projet à chaque leçon.',
        },
        {
          title: 'Tape le code, ne le colle pas',
          html: 'La mémoire musculaire compte plus que la vitesse. Lis chaque bloc, essaie de prédire ce qu’il fait, puis lance le jeu. Les erreurs font partie du cours ; la section « En cas de blocage » de chaque chapitre t’aide à les lire.',
        },
        {
          title: 'Réponds aux quiz et fais les exercices',
          html: 'Les quiz vérifient les concepts, les exercices vérifient ta capacité à les réutiliser. Ils sont optionnels, mais ce sont eux qui transforment une lecture en compétence.',
        },
        {
          title: 'Valide chaque chapitre avec son quiz',
          html: 'Chaque chapitre se valide automatiquement quand tu réussis son quiz à 70 % ou plus : une coche apparaît dans le sommaire et ta progression est enregistrée dans ton navigateur. Tu peux reprendre à tout moment depuis l’accueil.',
        },
      ],
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Aucun prérequis en jeu vidéo',
      html: 'En revanche, une base de C# aide beaucoup. Si les classes, les propriétés ou les génériques te sont étrangers, commence par <a href="/bases-csharp" data-link>le guide C# express</a> : il couvre juste ce qu’il faut pour ce parcours.',
    },
    {
      t: 'p',
      html: 'Dans le prochain chapitre, tu installes les outils et tu fais apparaître ta première fenêtre MonoGame. C’est le moment où le cours devient concret.',
    },
  ],
  quiz: [
    {
      question: 'Quelle affirmation décrit le mieux MonoGame ?',
      options: [
        'Un moteur de jeu avec un éditeur visuel intégré',
        'Un framework C# qui fournit les briques de base du jeu',
        'Un langage de programmation spécialisé pour les jeux',
        'Un format de fichier pour stocker des niveaux',
      ],
      correct: 1,
      explanation:
        'MonoGame est un framework : il fournit le rendu, les entrées, l’audio, la boucle de jeu et le pipeline de contenu, mais pas d’éditeur ni d’architecture de jeu toute faite.',
    },
    {
      question: 'De quel projet Microsoft MonoGame est-il l’héritier direct ?',
      options: ['DirectX', 'XNA Game Studio', 'Silverlight', 'WPF'],
      correct: 1,
      explanation:
        'MonoGame reprend l’API de XNA Game Studio, abandonné par Microsoft en 2013, et la fait vivre sur de nouvelles plateformes.',
    },
    {
      question: 'Lequel de ces jeux n’a pas été réalisé avec MonoGame dans sa version finale ?',
      options: ['Celeste', 'Stardew Valley', 'Streets of Rage 4', 'Hades'],
      correct: 3,
      explanation:
        'La version finale de Hades tourne sur le moteur maison de Supergiant Games (The Forge), après un prototype en accès anticipé sous MonoGame. Celeste, Stardew Valley et Streets of Rage 4 sont des jeux MonoGame célèbres.',
    },
    {
      question: 'Pourquoi MonoGame ne fournit-il pas d’éditeur de scènes ?',
      options: [
        'Parce que la fonctionnalité est payante',
        'Parce que le rendu 3D est prioritaire',
        'Parce que son approche est « code-first » : tu choisis et construis tes outils',
        'Parce que les scènes sont gérées par le Content Pipeline',
      ],
      correct: 2,
      explanation:
        'MonoGame assume une approche code-first. Tu construis ton propre éditeur, ton propre système de scènes et tes propres outils, ce qui offre un contrôle total sur l’architecture.',
    },
  ],
  exercises: [
    {
      title: 'Explorer les jeux réalisés avec MonoGame',
      level: 'Facile',
      prompt:
        'Parcours la page <a href="https://monogame.net/showcase/" target="_blank" rel="noreferrer">Showcase de MonoGame</a> et choisis trois jeux. Pour chacun, note en une phrase ce qui, selon toi, aurait été difficile à reproduire sans contrôle direct sur le rendu ou la boucle de jeu.',
      hint: 'Pense aux effets visuels, au style graphique, au réseau, aux animations très précises.',
      solution:
        'Il n’y a pas de réponse unique. L’objectif est de relier une contrainte technique à un choix de framework. Par exemple : Celeste utilise des mouvements très précis et des effets de particules sur mesure ; un moteur généraliste imposerait ses propres composants. Streets of Rage 4 a besoin d’un rendu 2D et d’un contrôle fin du timing des combos. Un petit jeu de puzzle peut, lui, très bien se contenter d’un moteur plus lourd.',
    },
    {
      title: 'Framework ou moteur : ton premier choix',
      level: 'Intermédiaire',
      prompt:
        'Tu veux prototyper en un week-end un jeu de cartes 2D sans animation complexe. Choisirais-tu MonoGame ou un moteur comme Godot ? Rédige trois arguments, puis un contre-argument honnête.',
      hint: 'Pense au temps d’installation, à l’interface utilisateur, à ton envie d’apprendre.',
      solution:
        'Pour un prototype très court, un moteur avec éditeur et UI intégrée est souvent plus rapide. MonoGame devient intéressant si tu veux apprendre les rouages, réutiliser ton code C#, ou si le jeu repose sur un rendu et un timing très contrôlés. Le contre-argument : avec MonoGame, tu devras écrire toi-même le glisser-déposer des cartes et la gestion des menus — un vrai coût au départ.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 01 officiel — What Is MonoGame',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/01_what_is_monogame/index.html',
    },
    { label: 'À propos de MonoGame', url: 'https://monogame.net/about/' },
  ],
};

export default lesson;
