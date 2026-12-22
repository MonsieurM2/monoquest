import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'gameplay-final',
  chapter: 18,
  module: 'pro',
  title: 'Le serpent, le score et la boucle complète',
  navTitle: 'Le jeu complet',
  description:
    'Assemble les mécaniques du serpent, la croissance, les collisions, le score et les états de jeu pour obtenir une boucle jouable de bout en bout.',
  duration: 55,
  objectives: [
    'Implémenter un déplacement sur grille avec interpolation',
    'Gérer une chaîne de segments, le buffer d’entrées et sa croissance',
    'Détecter la collision de la tête avec le corps',
    'Structurer les états Playing, Paused et GameOver',
    'Assembler les scènes, l’interface et le score dans un jeu complet',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Tu as toutes les briques. Il reste à les assembler en une boucle de jeu : le slime avance sur une grille, mange des chauves-souris, grandit, accélère peut-être, et meurt s’il se mord la queue. Chaque système doit rester petit et lisible. Ce chapitre te donne le code complet des fichiers concernés.',
    },
    { t: 'h2', text: 'Vue d’ensemble des fichiers' },
    {
      t: 'p',
      html: 'Le jeu final réutilise tout ce que tu as construit depuis le chapitre 4 : <code>Core</code>, <code>InputManager</code>, <code>AudioController</code>, <code>TextureAtlas</code>, <code>Tilemap</code>, <code>Scene</code> et les contrôles Gum du chapitre 17. Les seuls fichiers d’interface à créer sont ceux du chapitre 17 (<code>AnimatedButton.cs</code>, <code>OptionsSlider.cs</code>) ainsi que la version complète de <code>TextureRegion.cs</code> et les assets de l’atlas, du tileset et de la police bitmap.',
    },
    {
      t: 'list',
      items: [
        '<code>DungeonSlime/GameObjects/SlimeSegment.cs</code> — un segment de la chaîne',
        '<code>DungeonSlime/GameObjects/Slime.cs</code> — la chaîne, ses déplacements et son buffer d’entrées',
        '<code>DungeonSlime/GameObjects/Bat.cs</code> — la chauve-souris et ses rebonds',
        '<code>DungeonSlime/GameController.cs</code> — les actions du joueur',
        '<code>DungeonSlime/Scenes/GameScene.cs</code> — la partie en cours : états, score, collisions',
        '<code>DungeonSlime/Scenes/TitleScene.cs</code> — l’écran-titre et ses options',
        '<code>DungeonSlime/UI/GameSceneUI.cs</code> — le score, la pause et le game over',
        '<code>DungeonSlime/Game1.cs</code> — le point d’entrée final',
        '<code>MonoGameLibrary/Core.cs</code> — le noyau complet (entrées, audio, scènes)',
      ],
    },
    { t: 'h2', text: 'Le déplacement sur grille' },
    {
      t: 'p',
      html: 'Un serpent classique ne se déplace pas en continu : il avance d’une case tous les 200 ms, puis on interpole visuellement entre l’ancienne et la nouvelle position. Cette séparation entre <strong>logique discrète</strong> et <strong>rendu fluide</strong> simplifie les collisions et donne le « snap » caractéristique du genre.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameObjects/SlimeSegment.cs',
      code: code.slimeSegment,
    },
    {
      t: 'p',
      html: 'Chaque segment connaît sa position de départ (<code>At</code>), sa position d’arrivée (<code>To</code>) et sa direction. La tête est le premier élément de la liste. Pour avancer, on décale la tête, on l’insère au début et on retire la queue : les segments suivants n’ont pas besoin d’être recalculés.',
    },
    { t: 'h2', text: 'La classe Slime' },
    {
      t: 'p',
      html: 'Crée <code>DungeonSlime/GameObjects/Slime.cs</code> avec le code complet ci-dessous. Il contient le déplacement, la croissance, les bounds et le <strong>buffer d’entrées</strong> qui permet d’enchaîner deux virages rapides sans perdre la première touche.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameObjects/Slime.cs',
      code: code.slime,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Le buffer d’entrées',
      html: 'Le joueur peut appuyer sur deux directions avant le prochain déplacement. <code>HandleInput()</code> place la direction demandée dans une file (<code>Queue&lt;Vector2&gt;</code>) limitée à <code>MAX_BUFFER_SIZE = 2</code>. La validation anti-demi-tour compare la nouvelle direction à la dernière direction bufferisée, ou à la direction actuelle de la tête si la file est vide. Au début de <code>Move()</code>, <code>Dequeue()</code> applique la prochaine direction. Résultat : les virages rapides ne sont plus ignorés.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Interdire le demi-tour',
      html: 'Le slime ne doit pas pouvoir inverser sa direction instantanément, sinon il se rentre dedans. Compare la direction demandée à la direction de référence avec un produit scalaire : si <code>dot &lt; 0</code>, ignore l’entrée.',
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi retirer la queue ?',
      html: 'Insérer la tête au début et retirer le dernier segment décale toute la chaîne sans boucler pour recalculer chaque position. Chaque segment suit naturellement le chemin de la tête.',
    },
    { t: 'h2', text: 'La chauve-souris' },
    {
      t: 'p',
      html: 'La chauve-souris se déplace en ligne droite et rebondit sur les murs de la salle. <code>RandomizeVelocity()</code> choisit une direction aléatoire, <code>Bounce(normal)</code> réfléchit la vitesse avec <code>Vector2.Reflect</code>, écarte légèrement la chauve-souris du mur et joue le son de rebond.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameObjects/Bat.cs',
      code: code.bat,
    },
    { t: 'h2', text: 'Un contrôle abstrait' },
    {
      t: 'p',
      html: 'Ce fichier traduit les touches et les boutons de manette en actions du jeu : monter, descendre, gauche, droite, pause, action. Il s’appuie sur <code>Core.Input</code> construit au chapitre 10.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameController.cs',
      code: code.gameController,
    },
    { t: 'h2', text: 'Les états de jeu' },
    {
      t: 'p',
      html: 'La scène de jeu possède trois états : <code>Playing</code>, <code>Paused</code> et <code>GameOver</code>. La méthode <code>Update</code> décide de ce qui est mis à jour selon l’état ; <code>InitializeNewGame</code> replace le slime, la chauve-souris et le score pour une nouvelle partie. <code>CollisionChecks</code> vérifie dans l’ordre : slime contre chauve-souris (collecte, croissance, score, son), slime contre les bords de la salle (game over), puis chauve-souris contre les murs (rebond).',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Scenes/GameScene.cs',
      code: code.gameScene,
    },
    {
      t: 'p',
      html: '<code>PositionBatAwayFromSlime()</code> replace la chauve-souris près d’un mur, le plus loin possible du slime. <code>OnSlimeBodyCollision</code> est appelé quand la tête touche un segment du corps. <code>OnResumeButtonClicked</code>, <code>OnRetryButtonClicked</code> et <code>OnQuitButtonClicked</code> réagissent aux événements de l’interface.',
    },
    { t: 'h2', text: 'Score et interface de jeu' },
    {
      t: 'p',
      html: 'GameSceneUI assemble le score en haut à gauche, le panneau de pause et le panneau de game over. Elle charge le son <code>audio/ui</code>, la police bitmap <code>fonts/04b_30.fnt</code> et l’atlas défini au chapitre 17. Les boutons sont des <code>AnimatedButton</code> et les événements sont exposés à la scène.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/UI/GameSceneUI.cs',
      code: code.gameSceneUI,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Les événements plutôt que les références croisées',
      html: 'GameSceneUI expose des événements (<code>ResumeButtonClick</code>, <code>RetryButtonClick</code>, <code>QuitButtonClick</code>). GameScene s’y abonne et décide de la suite. L’UI ne connaît pas la scène, la scène connaît l’UI : la dépendance va dans un seul sens.',
    },
    { t: 'h2', text: 'L’écran-titre et le point d’entrée' },
    {
      t: 'p',
      html: 'L’écran-titre final utilise les contrôles Gum personnalisés du chapitre 17 : panneau principal avec Start et Options, panneau d’options avec deux sliders de volume et un bouton Retour. Le bouton Start reçoit le focus au démarrage : on peut valider avec Entrée ou la manette. Échap reste actif sur l’écran-titre pour quitter le jeu.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Scenes/TitleScene.cs',
      code: code.titleScene23,
    },
    {
      t: 'p',
      html: 'Le point d’entrée initialise Gum avant de changer de scène, joue la musique de fond et charge le thème. Remplace le contenu de <code>Game1.cs</code> par la version finale :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs',
      code: code.game1_23,
    },
    { t: 'h2', text: 'Le Core final' },
    {
      t: 'p',
      html: 'Le <code>Core</code> complet crée l’<code>InputManager</code> et l’<code>AudioController</code> dans <code>Initialize</code>, les met à jour dans <code>Update</code>, libère l’audio dans <code>UnloadContent</code> et gère les changements de scène. <code>ExitOnEscape</code> permet à l’écran-titre de quitter le jeu avec Échap ; la scène de jeu le désactive pour utiliser Échap comme pause.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Core.cs',
      code: code.core_23,
    },
    { t: 'h2', text: 'La boucle complète' },
    {
      t: 'steps',
      items: [
        {
          title: 'Titre → Jeu',
          html: 'Le bouton Start (focus Gum par défaut ; Entrée ou A à la manette) crée une <code>GameScene</code> et l’active via <code>Core.ChangeScene</code>.',
        },
        {
          title: 'Jeu → Pause',
          html: 'Échap ou Start à la manette ouvre le panneau de pause, met le focus sur « Resume » et gèle la logique du serpent.',
        },
        {
          title: 'Jeu → Game over',
          html: 'Une collision avec le corps ou un bord déclenche le panneau de game over et fige la partie.',
        },
        {
          title: 'Game over → Rejouer ou Quitter',
          html: '« Retry » réinitialise le slime, la chauve-souris et le score sans recharger les assets. « Quit » revient au titre.',
        },
      ],
    },
    {
      t: 'p',
      html: 'Tu as maintenant un jeu jouable. Le prochain chapitre ajoute un effet de shader pour le game over ; le suivant t’apprend à le packager et à le publier.',
    },
  ],
  quiz: [
    {
      question: 'Comment déplace-t-on la chaîne du serpent sans boucler sur chaque segment ?',
      options: [
        'En recalculant toutes les positions depuis la tête',
        'En insérant la nouvelle tête au début et en retirant la queue',
        'En inversant la liste',
        'En téléportant chaque segment',
      ],
      correct: 1,
      explanation:
        'La liste décrit le chemin parcouru. Insérer la tête et retirer la queue décale toute la chaîne sans boucler pour recalculer chaque segment.',
    },
    {
      question: 'Pourquoi interdire le demi-tour instantané ?',
      options: [
        'Pour des raisons esthétiques',
        'Parce que la tête entrerait immédiatement dans le corps',
        'Parce que la manette ne le permet pas',
        'Pour économiser de la mémoire',
      ],
      correct: 1,
      explanation:
        'Inverser la direction ferait que la tête occupe la case du cou, déclenchant une collision avec le corps. Le produit scalaire permet de filtrer.',
    },
    {
      question: 'Que fait Slime.Grow() ?',
      options: [
        'Il augmente la vitesse',
        'Il ajoute un segment derrière la queue',
        'Il change la couleur du slime',
        'Il recharge la tilemap',
      ],
      correct: 1,
      explanation:
        'Grow duplique la queue dans la direction opposée, ce qui allonge la chaîne au prochain déplacement.',
    },
    {
      question: 'Comment GameScene et GameSceneUI communiquent-ils ?',
      options: [
        'L’UI appelle directement les méthodes de la scène',
        'La scène s’abonne aux événements exposés par l’UI',
        'Ils partagent une variable globale',
        'Ils ne communiquent pas',
      ],
      correct: 1,
      explanation:
        'GameSceneUI expose des événements ; GameScene s’y abonne. La dépendance va de la scène vers l’UI, pas l’inverse.',
    },
    {
      question: 'Que doit faire Update lorsque l’état est Paused ?',
      options: [
        'Continuer à déplacer le serpent',
        'Mettre à jour l’UI et écouter la reprise, sans avancer la logique du jeu',
        'Arrêter complètement le jeu',
        'Changer de scène',
      ],
      correct: 1,
      explanation:
        'La pause gèle la simulation mais garde l’interface réactive pour permettre de reprendre ou de quitter.',
    },
  ],
  exercises: [
    {
      title: 'Accélérer avec le score',
      level: 'Facile',
      prompt:
        'Réduis le délai de déplacement du slime de 200 ms à 150 ms lorsque le score atteint 500 points. Le délai doit revenir à 200 ms quand on recommence une partie.',
      hint: 'Dans Slime.cs, remplace le champ statique s_movementTime par une propriété publique MovementTime initialisée à 200 ms et utilisée dans Update. Dans GameScene, modifie-la après la collecte quand le score atteint 500, et remets-la à 200 ms dans InitializeNewGame.',
      solution: `// Dans Slime.cs : remplacer la constante s_movementTime par une propriété
public TimeSpan MovementTime { get; set; } = TimeSpan.FromMilliseconds(200);

// Dans Initialize(), réinitialiser le délai :
MovementTime = TimeSpan.FromMilliseconds(200);

// Dans Update(GameTime gameTime), remplacer les deux usages de s_movementTime :
if (_movementTimer >= MovementTime)
{
    _movementTimer -= MovementTime;
    Move();
}
_movementProgress = (float)(_movementTimer.TotalSeconds / MovementTime.TotalSeconds);

// Dans GameScene.CollisionChecks, après avoir augmenté le score :
if (_score >= 500)
{
    _slime.MovementTime = TimeSpan.FromMilliseconds(150);
}

// Et dans GameScene.InitializeNewGame :
_slime.MovementTime = TimeSpan.FromMilliseconds(200);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Faire grandir le slime',
      level: 'Intermédiaire',
      prompt:
        'Appelle Grow() quand le slime collecte une chauve-souris et vérifie que la queue s’allonge correctement.',
      hint: 'L’appel se fait dans le bloc de collision, après le score.',
      solution: `if (slimeBounds.Intersects(batBounds))
{
    PositionBatAwayFromSlime();
    _bat.RandomizeVelocity();
    _slime.Grow();
    _score += 100;
    _ui.UpdateScoreText(_score);
    Core.Audio.PlaySoundEffect(_collectSoundEffect);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Screen shake',
      level: 'Défi',
      prompt:
        'Ajoute une secousse d’écran de 150 ms lors d’un game over. Comment l’implémenter sans déplacer la logique du jeu ?',
      hint: 'Décale la caméra ou la matrice de SpriteBatch.Begin, pas les positions des entités.',
      solution:
        'On stocke une durée et une intensité de shake. Pendant le Draw, on calcule un offset aléatoire (ou sinusoïdal) et on le passe à SpriteBatch.Begin(transformMatrix: Matrix.CreateTranslation(offset.X, offset.Y, 0)). Les positions logiques ne changent pas, seule la présentation est décalée. Il faut respecter une option d’accessibilité pour désactiver le shake.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 22 officiel — Snake Game Mechanics',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/22_snake_game_mechanics/index.html',
    },
    {
      label: 'Chapitre 23 officiel — Completing the Game',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/23_completing_the_game/index.html',
    },
  ],
};

export default lesson;
