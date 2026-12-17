import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'game1',
  chapter: 3,
  module: 'demarrer',
  title: 'La classe Game1 et la boucle de jeu',
  navTitle: 'La classe Game1',
  description:
    'Constructeur, Initialize, LoadContent, Update, Draw : comprends l’ordre exact dans lequel MonoGame appelle ton code, et pourquoi le delta time change tout.',
  duration: 20,
  objectives: [
    'Décrire le cycle de vie d’une classe Game',
    'Expliquer le rôle de GraphicsDeviceManager et de SpriteBatch',
    'Comprendre la boucle Update / Draw et le delta time',
    'Modifier le code généré sans casser l’initialisation',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Ouvre <code>Game1.cs</code>. Ce fichier généré contient une classe qui dérive de <code>Game</code>, la classe centrale de MonoGame. Elle gère l’initialisation, le chargement des assets, la mise à jour et le rendu. Tout jeu MonoGame commence ici.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Game1.cs — généré par le modèle',
      code: code.game1_03,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Game1 est-il un nom obligatoire ?',
      html: 'Non. Tu peux renommer la classe, le fichier et la référence dans <code>Program.cs</code>. En revanche, la classe de base <code>Game</code> appartient à MonoGame : impossible de la renommer. Le tutoriel garde <code>Game1</code> par convention.',
    },
    { t: 'h2', text: 'L’ordre d’exécution' },
    {
      t: 'image',
      src: '/images/monogame-lifecycle.svg',
      alt: 'Diagramme du cycle de vie : constructeur, Initialize, LoadContent, Update, Draw',
      caption: 'Le cycle de vie d’un jeu MonoGame. Image : tutoriel officiel.',
      wide: true,
      light: true,
    },
    {
      t: 'steps',
      items: [
        {
          title: 'Le constructeur',
          html: 'Il crée le <code>GraphicsDeviceManager</code>, définit le dossier de contenu et rend la souris visible. Il doit rester léger : la fenêtre et le périphérique graphique ne sont pas encore complètement initialisés.',
        },
        {
          title: 'Initialize()',
          html: 'MonoGame appelle ensuite <code>Initialize()</code>. Tu y configures la résolution, le plein écran, et les systèmes qui n’ont pas besoin d’assets. <strong>Appelle toujours <code>base.Initialize()</code></strong> : c’est lui qui initialise le périphérique graphique et déclenche <code>LoadContent()</code>.',
        },
        {
          title: 'LoadContent()',
          html: 'Appelé une seule fois, pendant <code>base.Initialize()</code>. C’est ici que tu crées le <code>SpriteBatch</code> et charges textures, sons et polices via <code>Content.Load&lt;T&gt;</code>. Toute initialisation dépendante d’un asset doit venir après <code>base.Initialize()</code>, pas avant.',
        },
        {
          title: 'Update(GameTime) puis Draw(GameTime)',
          html: 'La boucle de jeu appelle <code>Update</code> (logique, entrées, physique) puis <code>Draw</code> (rendu), environ 60 fois par seconde. Elle tourne jusqu’à <code>Exit()</code>.',
        },
      ],
    },
    {
      t: 'image',
      src: '/images/boucle-de-jeu.svg',
      alt: 'Schéma animé de la boucle de jeu : Update lit les entrées et met à jour la logique avec le delta time, puis Draw efface l’écran et dessine l’image ; la boucle recommence environ 60 fois par seconde.',
      caption:
        'La boucle Update / Draw et le delta time. Schéma original MonoQuest ; les animations s’arrêtent si tu préfères réduire les mouvements. <a href="/images/boucle-de-jeu.svg" target="_blank" rel="noreferrer">Ouvrir le schéma en grand</a>.',
      wide: true,
    },
    { t: 'h2', text: 'Les deux objets graphiques' },
    {
      t: 'p',
      html: '<code>GraphicsDeviceManager</code> négocie la connexion au GPU, la résolution, le plein écran et le <code>GraphicsDevice</code>. <code>SpriteBatch</code> regroupe les appels de dessin 2D pour limiter les changements d’état du GPU : au lieu de dessiner chaque sprite séparément, il prépare un lot et l’envoie d’un coup.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Pourquoi SpriteBatch est-il créé dans LoadContent ?',
      html: 'Parce qu’il a besoin du <code>GraphicsDevice</code>, qui n’existe qu’après l’initialisation de la plateforme. Le créer dans le constructeur fonctionnerait parfois, mais pas de façon fiable selon les plateformes.',
    },
    { t: 'h2', text: 'Effacer l’écran, dessiner une frame' },
    {
      t: 'p',
      html: 'Chaque appel à <code>Draw</code> commence par <code>GraphicsDevice.Clear(...)</code>. Sans cet effacement, la nouvelle image serait dessinée par-dessus l’ancienne et l’écran se remplirait de traînées. Une image complète s’appelle une <strong>frame</strong>.',
    },
    {
      t: 'p',
      html: 'À 60 images par seconde, une frame dure environ 16,67 ms. Mais ce n’est jamais parfait : un chargement, un pic du système ou une machine lente peut allonger une frame. C’est pour cela que <code>Update</code> et <code>Draw</code> reçoivent un <code>GameTime</code>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Utiliser le delta time',
      code: `protected override void Update(GameTime gameTime)
{
    // Nombre de secondes écoulées depuis la frame précédente.
    float deltaTime = (float)gameTime.ElapsedGameTime.TotalSeconds;

    // Avancer de 120 pixels par seconde, quel que soit le framerate.
    _position.X += 120f * deltaTime;

    base.Update(gameTime);
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'La règle d’or du mouvement',
      html: 'Ne multiplie jamais une vitesse par un nombre de frames supposé constant. Multiplie-la par le delta time. Sinon, ton jeu ira deux fois plus vite sur une machine à 120 Hz.',
    },
    {
      t: 'p',
      html: 'Le <code>Draw</code> généré ne fait qu’effacer l’écran. Dans les chapitres suivants, nous y ajouterons un <code>SpriteBatch.Begin()</code>, des appels <code>Draw</code>, puis <code>End()</code>. Pour l’instant, expérimente : remplace <code>Color.CornflowerBlue</code> par <code>Color.MonoGameOrange</code>, relance, puis remets ta couleur préférée.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'L’erreur classique',
      html: 'Supprimer <code>base.Initialize()</code> ou <code>base.Update(gameTime)</code> « pour voir ». Le premier cas empêche le chargement du contenu et du périphérique graphique ; le second empêche MonoGame de mettre à jour ses systèmes internes. Garde toujours les appels à <code>base</code>.',
    },
    {
      t: 'order',
      title: 'Remets le démarrage dans l’ordre',
      intro: 'Utilise les flèches pour réordonner les étapes, puis vérifie ta réponse.',
      items: [
        'Le constructeur crée <code>GraphicsDeviceManager</code> et configure la fenêtre.',
        '<code>Initialize()</code> prépare les systèmes et appelle <code>base.Initialize()</code>.',
        '<code>LoadContent()</code> charge les assets et crée le <code>SpriteBatch</code>.',
        '<code>Update()</code> lit les entrées et met à jour la logique à chaque image.',
        '<code>Draw()</code> efface l’écran et dessine la scène.',
      ],
    },
  ],
  quiz: [
    {
      question: 'Dans quel ordre MonoGame appelle-t-il ces méthodes au démarrage ?',
      options: [
        'LoadContent → Initialize → Constructeur → Update',
        'Constructeur → Initialize → LoadContent → Update',
        'Initialize → Constructeur → Update → LoadContent',
        'Constructeur → LoadContent → Initialize → Draw',
      ],
      correct: 1,
      explanation:
        'Le constructeur s’exécute à la création de l’objet, puis Initialize est appelé. C’est base.Initialize() qui déclenche LoadContent, avant la première frame Update/Draw.',
    },
    {
      question: 'À quoi sert le GraphicsDeviceManager ?',
      options: [
        'À dessiner les sprites rapidement',
        'À gérer la fenêtre, la résolution et le périphérique graphique',
        'À charger les textures depuis le disque',
        'À détecter les collisions',
      ],
      correct: 1,
      explanation:
        'GraphicsDeviceManager gère la présentation (taille, plein écran) et crée le GraphicsDevice, l’interface avec le GPU.',
    },
    {
      question: 'Pourquoi utiliser gameTime.ElapsedGameTime ?',
      options: [
        'Pour connaître l’heure système',
        'Pour que les mouvements dépendent du temps réel et non du framerate',
        'Pour limiter le jeu à 60 images par seconde',
        'Pour mesurer la mémoire utilisée',
      ],
      correct: 1,
      explanation:
        'Le delta time permet de rendre les animations et déplacements indépendants de la vitesse de la machine. Une vitesse en pixels par seconde est multipliée par le temps écoulé.',
    },
    {
      question: 'Que se passe-t-il si on oublie GraphicsDevice.Clear() dans Draw ?',
      options: [
        'Le jeu plante immédiatement',
        'Les images s’accumulent et laissent des traînées',
        'Le SpriteBatch ne peut pas démarrer',
        'La fenêtre devient noire',
      ],
      correct: 1,
      explanation:
        'Sans effacement, chaque frame est dessinée par-dessus la précédente. On obtient un effet de rémanence, comme l’écran de victoire du solitaire de Windows XP.',
    },
  ],
  exercises: [
    {
      title: 'Changer la couleur de fond',
      level: 'Facile',
      prompt:
        'Remplace la couleur d’effacement par <code>Color.MonoGameOrange</code>. Vérifie que le jeu compile et que la fenêtre change bien de couleur. Reviens ensuite à <code>Color.CornflowerBlue</code>.',
      hint: 'Une seule ligne dans Draw, à l’intérieur de GraphicsDevice.Clear(...).',
      solution: `protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.MonoGameOrange);
    base.Draw(gameTime);
}`,
    },
    {
      title: 'Prédire l’ordre des appels',
      level: 'Intermédiaire',
      prompt:
        'Sans lancer le jeu, écris l’ordre des messages affichés si tu ajoutes <code>Console.WriteLine</code> dans le constructeur, <code>Initialize</code>, <code>LoadContent</code>, <code>Update</code> et <code>Draw</code>. Vérifie ensuite dans le terminal.',
      hint: 'Update et Draw sont appelés en boucle : tu verras leurs messages alterner après le démarrage.',
      solution:
        'Constructeur → Initialize (début) → LoadContent (pendant base.Initialize) → Initialize (fin) → Update → Draw → Update → Draw… C’est une excellente façon de visualiser que LoadContent est imbriqué dans Initialize.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 03 officiel — The Game1 File',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/03_the_game1_file/index.html',
    },
    {
      label: 'Documentation GameTime',
      url: 'https://docs.monogame.net/api/Microsoft.Xna.Framework.GameTime.html',
    },
  ],
};

export default lesson;
