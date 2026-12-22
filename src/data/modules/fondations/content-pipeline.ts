import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'content-pipeline',
  chapter: 5,
  module: 'fondations',
  title: 'Le Content Pipeline',
  navTitle: 'Le Content Pipeline',
  description:
    'Une image PNG n’est pas une texture. Découvre comment MonoGame compile tes assets en formats optimisés, puis charge ton premier logo.',
  duration: 25,
  objectives: [
    'Expliquer la différence entre un asset brut et un asset compilé',
    'Ouvrir l’éditeur MGCB et ajouter une image',
    'Charger une texture avec ContentManager',
    'Diagnostiquer les erreurs de chemin de contenu',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Ton jeu a besoin d’images, de sons et de polices. Ces fichiers sont livrés dans des formats pensés pour le stockage (PNG, OGG, TTF), pas pour le GPU. Le <strong>Content Pipeline</strong> fait la traduction : il compile chaque asset en un format que la plateforme cible comprend, puis le copie dans le dossier de sortie du jeu.',
    },
    {
      t: 'table',
      head: ['Approche', 'Ce que tu fais', 'Ce que tu obtiens'],
      rows: [
        [
          'Chargement direct',
          'Copier le PNG et appeler <code>Texture2D.FromFile</code>',
          'Simple, mais décodage à l’exécution et formats variables selon la plateforme',
        ],
        [
          'Content Pipeline',
          'Déclarer l’asset dans <code>Content.mgcb</code>, compiler',
          'Asset optimisé, compressé, prêt pour le GPU et la plateforme',
        ],
      ],
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Pourquoi compiler les assets ?',
      html: 'Une texture compressée en PNG doit être décompressée en mémoire avant d’être envoyée au GPU. Le pipeline peut la convertir en DXT ou en d’autres formats directement lisibles par la carte graphique, ce qui réduit la mémoire et le temps de chargement. Il applique aussi les bons réglages pour la plateforme cible.',
    },
    { t: 'h2', text: 'Ouvrir l’éditeur MGCB' },
    {
      t: 'p',
      html: 'L’éditeur MGCB est l’interface graphique du pipeline. Selon ton environnement, ouvre-le depuis l’extension MonoGame for VSCode (icône en haut à droite d’un fichier C#), depuis Visual Studio en double-cliquant sur <code>Content.mgcb</code>, ou en ligne de commande :',
    },
    {
      t: 'code',
      lang: 'bash',
      title: 'Terminal, à la racine du projet',
      code: `dotnet tool restore
dotnet mgcb-editor ./Content/Content.mgcb`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Si l’éditeur ne s’ouvre pas',
      html: 'L’outil est déclaré dans <code>.config/dotnet-tools.json</code>. <code>dotnet tool restore</code> l’installe localement. Vérifie ensuite que le fichier <code>Content.mgcb</code> existe bien dans le dossier <code>Content</code> du projet de jeu.',
    },
    {
      t: 'image',
      src: '/images/content-pipeline-workflow-full.svg',
      alt: 'Schéma du workflow du Content Pipeline : fichier brut, MGCB, fichier xnb, jeu',
      caption: 'Le pipeline transforme les fichiers bruts en assets compilés. Image : tutoriel officiel.',
      wide: true,
      light: true,
    },
    { t: 'h2', text: 'Ajouter le logo MonoGame' },
    {
      t: 'steps',
      items: [
        {
          title: 'Créer un dossier images',
          html: 'Dans le panneau de gauche, fais un clic droit sur le nœud <code>Content</code>, puis <em>Add → New Folder…</em> et nomme-le <code>images</code>.',
        },
        {
          title: 'Ajouter le fichier PNG',
          html: 'Télécharge le logo officiel MonoGame : <a href="/images/monogame-logo.png" target="_blank" rel="noreferrer">monogame-logo.png</a> (608 × 128 px), et enregistre-le sous le nom <code>logo.png</code>. Dans MGCB, fais <em>Add → Existing Item…</em>, sélectionne l’image, puis réponds <em>Copy the file to the directory</em>. Elle apparaît sous <code>images/logo.png</code>. Utilise bien ce logo : le chapitre 6 découpe ses coordonnées exactes.',
        },
        {
          title: 'Compiler',
          html: 'Enregistre, puis lance le jeu ou construis le projet. Le fichier <code>.xnb</code> généré est copié dans <code>bin/Debug/net9.0/Content/images/</code> (ou <code>net10.0</code> avec le nouveau modèle <code>monogame</code>). C’est cet asset compilé que ton jeu chargera.',
        },
      ],
    },
    { t: 'h2', text: 'Charger l’asset dans le jeu' },
    {
      t: 'p',
      html: 'Le <code>ContentManager</code> expose une méthode générique <code>Load&lt;T&gt;</code>. Le chemin est relatif au dossier <code>Content</code>, <strong>sans extension</strong>, et utilise des barres obliques vers l’avant.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — extrait',
      code: `private Texture2D _logo;

protected override void LoadContent()
{
    _logo = Content.Load<Texture2D>("images/logo");
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);

    SpriteBatch.Begin();
    SpriteBatch.Draw(_logo, new Vector2(100, 100), Color.White);
    SpriteBatch.End();

    base.Draw(gameTime);
}`,
    },
    {
      t: 'p',
      html: 'Trois choses à retenir sur ce code : <code>LoadContent</code> est appelé une seule fois, <code>Content.Load</code> renvoie un objet typé, et <code>SpriteBatch</code> doit être encadré par <code>Begin()</code> / <code>End()</code>. Sans <code>End()</code>, aucun sprite n’est envoyé au GPU.',
    },
    { t: 'h2', text: 'Comprendre les chemins de contenu' },
    {
      t: 'table',
      head: ['Fichier', 'Chemin à passer à Content.Load'],
      rows: [
        ['<code>Content/images/logo.png</code>', '<code>"images/logo"</code>'],
        ['<code>Content/audio/bounce.wav</code>', '<code>"audio/bounce"</code>'],
        ['<code>Content/fonts/04B_30.spritefont</code>', '<code>"fonts/04B_30"</code>'],
      ],
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Les erreurs classiques',
      html: '« <em>The content file was not found.</em> », souvent accompagné de « <em>Could not load … asset!</em> » : le chemin ou le nom est faux, ou l’asset n’a pas été ajouté au <code>.mgcb</code>. MonoGame cherche alors <code>images/logo.png.xnb</code> et ne trouve que <code>images/logo.xnb</code>. Vérifie le chemin relatif et retire l’extension : ne mets jamais <code>.png</code> dans <code>Content.Load</code>.',
    },
    { t: 'h2', text: 'Le Content Builder, la méthode recommandée' },
    {
      t: 'p',
      html: 'Depuis MonoGame 3.8.6, le <strong>Content Builder</strong> est la méthode recommandée par la documentation officielle : une approche code-first où tu décris la compilation dans un projet C# dédié (<code>Content/Builder/Builder.cs</code>), sans éditeur graphique. Le nouveau modèle <code>monogame</code> l’inclut par défaut. L’éditeur MGCB et <code>Content.mgcb</code> restent pris en charge pour les projets existants, et ce parcours les utilise comme le tutoriel officiel 2D. Retiens surtout le principe : les assets sont compilés avant l’exécution, pas chargés à l’aveugle depuis le disque. Pour passer un projet MGCB au Content Builder, suis le <a href="https://docs.monogame.net/articles/getting_started/content_pipeline/content_builder/migrating_from_mgcb.html" target="_blank" rel="noreferrer">guide de migration officiel</a>.',
    },
    {
      t: 'p',
      html: 'Dans le prochain chapitre, tu utilises ce logo pour explorer tous les paramètres de <code>SpriteBatch.Draw</code> : rotation, échelle, origine, teinte et découpe.',
    },
    {
      t: 'order',
      title: 'Remets le parcours d’un asset dans l’ordre',
      intro: 'Du fichier PNG jusqu’au pixel à l’écran, remets les étapes dans le bon ordre.',
      items: [
        'Ajouter le fichier PNG dans <code>Content/images</code> avec l’éditeur MGCB.',
        'Compiler le projet : le pipeline génère le fichier <code>.xnb</code>.',
        'Charger l’asset avec <code>Content.Load&lt;Texture2D&gt;("images/logo")</code>.',
        'Dessiner la texture entre <code>SpriteBatch.Begin()</code> et <code>End()</code>.',
      ],
    },
  ],
  quiz: [
    {
      question: 'Que fait le Content Pipeline ?',
      options: [
        'Il dessine les sprites à l’écran',
        'Il compile les assets bruts en fichiers optimisés pour la plateforme',
        'Il crée les niveaux du jeu',
        'Il gère les entrées clavier',
      ],
      correct: 1,
      explanation:
        'Le pipeline transforme PNG, WAV, TTF et autres fichiers en assets compilés (.xnb), adaptés au GPU et à la plateforme cible.',
    },
    {
      question: 'Quel chemin faut-il passer pour charger Content/images/logo.png ?',
      options: ['"Content/images/logo.png"', '"images/logo.png"', '"images/logo"', '"logo"'],
      correct: 2,
      explanation:
        'Le chemin est relatif à Content, sans extension. Le ContentManager ajoute lui-même le .xnb compilé.',
    },
    {
      question: 'Quand LoadContent est-il appelé ?',
      options: [
        'À chaque frame',
        'Une fois, pendant base.Initialize()',
        'À chaque changement de scène',
        'Uniquement quand on appelle Content.Load',
      ],
      correct: 1,
      explanation:
        'LoadContent est appelé une seule fois au démarrage, via base.Initialize(). Toute logique dépendante d’un asset doit venir après cet appel.',
    },
    {
      question: 'Que se passe-t-il si on oublie SpriteBatch.End() ?',
      options: [
        'Le jeu plante au démarrage',
        'Les sprites ne sont pas envoyés au GPU',
        'Les textures sont floues',
        'Le Content Pipeline échoue',
      ],
      correct: 1,
      explanation:
        'SpriteBatch accumule les draw calls entre Begin et End. Sans End, le lot n’est jamais soumis et rien n’apparaît.',
    },
  ],
  exercises: [
    {
      title: 'Ajouter une deuxième image',
      level: 'Facile',
      prompt:
        'Ajoute une seconde image PNG dans le dossier <code>images</code> du Content, charge-la dans une nouvelle variable et dessine-la à côté du logo.',
      hint: 'Deux appels Content.Load, deux appels SpriteBatch.Draw avec des positions différentes.',
      solution: `private Texture2D _logo;
private Texture2D _icon;

protected override void LoadContent()
{
    _logo = Content.Load<Texture2D>("images/logo");
    _icon = Content.Load<Texture2D>("images/icon");
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);
    SpriteBatch.Begin();
    SpriteBatch.Draw(_logo, new Vector2(100, 100), Color.White);
    SpriteBatch.Draw(_icon, new Vector2(100, 300), Color.White);
    SpriteBatch.End();
    base.Draw(gameTime);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Provoquer une erreur de chemin',
      level: 'Intermédiaire',
      prompt:
        'Remplace volontairement le chemin par <code>"images/logo.png"</code>, lance le jeu et lis le message d’erreur. Que t’apprend-il ? Remets ensuite le bon chemin.',
      hint: 'L’exception indique le nom de l’asset recherché et le dossier de contenu.',
      solution:
        'MonoGame cherche un fichier compilé nommé « logo.png.xnb » ; il ne le trouve pas car le pipeline a produit « logo.xnb ». Le message ContentLoadException indique l’asset demandé (« Could not load images/logo.png asset! ») et son exception interne nomme le fichier .xnb introuvable ; il ne précise pas la plateforme. C’est le premier réflexe à avoir devant une erreur de contenu : vérifier le chemin relatif et l’absence d’extension.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 05 officiel — Content Pipeline',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/05_content_pipeline/index.html',
    },
    {
      label: 'Documentation du Content Pipeline',
      url: 'https://docs.monogame.net/articles/getting_started/content_pipeline/index.html',
    },
    {
      label: 'Guide du Content Builder',
      url: 'https://docs.monogame.net/articles/getting_started/content_pipeline/content_builder/index.html',
    },
  ],
};

export default lesson;
