import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'debogage',
  chapter: 22,
  module: 'bonus',
  bonus: true,
  title: 'Déboguer, profiler et optimiser',
  navTitle: 'Déboguer et optimiser',
  description:
    'Lis une exception sans paniquer, pose des points d’arrêt, mesure les performances et traque les allocations cachées dans Update et Draw.',
  duration: 35,
  objectives: [
    'Lire une trace d’exception et trouver la ligne fautive',
    'Utiliser les points d’arrêt, les espions et Debug.Assert',
    'Mesurer les images par seconde et le temps passé',
    'Repérer et réduire les allocations dans la boucle de jeu',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un jeu qui rame n’est pas forcément un jeu qui dessine trop. Souvent, il alloue des objets à chaque image, recharge un asset dans <code>Update</code> ou attend une exception. Bonne nouvelle : on ne devine pas, on <strong>mesure</strong>. Ce chapitre t’apprend à lire une erreur, à poser un point d’arrêt et à trouver le vrai coupable.',
    },
    { t: 'h2', text: 'Lire une exception' },
    {
      t: 'p',
      html: 'Quand le jeu plante, le terminal affiche une <strong>trace d’appel</strong> (stack trace). Lis-la de haut en bas : le message donne la cause, puis chaque ligne indique une méthode traversée. La première ligne qui pointe vers <strong>ton</strong> code est presque toujours l’endroit à regarder.',
    },
    {
      t: 'code',
      lang: 'text',
      title: 'Exemple de trace d’appel',
      code: `Unhandled exception. Microsoft.Xna.Framework.Content.ContentLoadException: The content file was not found.
 ---> System.IO.FileNotFoundException: Could not find file '...\\Content\\images\\slime.xnb'.
   at Microsoft.Xna.Framework.Content.ContentManager.Load[T](String assetName)
   at DungeonSlime.Scenes.GameScene.LoadContent() in GameScene.cs:line 42
   at DungeonSlime.Core.TransitionScene() in Core.cs:line 118`,
    },
    {
      t: 'p',
      html: 'Ici, MonoGame ne trouve pas le fichier compilé <code>Content/images/slime.xnb</code> : la <code>ContentLoadException</code> enveloppe une <code>FileNotFoundException</code> (l’exception interne). La ligne fautive est <code>GameScene.cs:42</code>. Vérifie le chemin passé à <code>Content.Load</code> : il s’écrit sans extension et sans le dossier <code>Content</code> (par exemple <code>"images/slime"</code>), et l’asset doit avoir été ajouté au <code>Content.mgcb</code> puis compilé.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Lis aussi l’exception interne',
      html: 'Certaines erreurs en cachent une autre : <code>InnerException</code> contient la cause réelle. Dans Visual Studio Code, la fenêtre « Variables » et la pile d’appels l’affichent pendant le débogage.',
    },
    { t: 'h2', text: 'Points d’arrêt et espions' },
    {
      t: 'p',
      html: 'Avec C# Dev Kit dans Visual Studio Code, appuie sur <kbd>F5</kbd> pour lancer le jeu en mode débogage. Un clic dans la marge pose un <strong>point d’arrêt</strong> : l’exécution se met en pause à cette ligne. Tu peux alors survoler les variables, avancer pas à pas (<kbd>F10</kbd>) ou entrer dans une méthode (<kbd>F11</kbd>).',
    },
    {
      t: 'list',
      items: [
        'Un <strong>point d’arrêt conditionnel</strong> ne s’arrête que si une expression est vraie, par exemple <code>_score &gt; 100</code>.',
        'Un <strong>espion</strong> (watch) affiche la valeur d’une expression à chaque pause.',
        '<code>Debug.Assert(_slime != null, "Le slime doit être créé avant Draw");</code> signale une hypothèse fausse pendant le développement.',
        '<code>Debug.WriteLine</code> écrit dans la console de débogage sans casser l’exécution. Ces deux membres viennent de <code>System.Diagnostics</code> : ajoute <code>using System.Diagnostics;</code> en haut du fichier.',
      ],
    },
    { t: 'h2', text: 'Mesurer avant d’optimiser' },
    {
      t: 'p',
      html: 'À 60 images par seconde, chaque image dispose d’un budget de <strong>16,67 ms</strong> pour <code>Update</code>, <code>Draw</code> et le reste. Pour savoir où passe ce temps, affiche des compteurs simples :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Game1.cs — compteurs de développement',
      code: `using System.Diagnostics;

private int _frames;
private double _elapsed;

protected override void Update(GameTime gameTime)
{
    _frames++;
    _elapsed += gameTime.ElapsedGameTime.TotalSeconds;

    if (_elapsed >= 1.0)
    {
        double fps = _frames / _elapsed;
        Debug.WriteLine($"FPS : {fps:0.0} | GC gen0 : {GC.CollectionCount(0)}");
        _frames = 0;
        _elapsed = 0;
    }

    base.Update(gameTime);
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'La méthode en trois temps',
      html: '1. Mesure. 2. Change <strong>une seule chose</strong>. 3. Mesure à nouveau. Si tu modifies trois choses à la fois, tu ne sauras jamais laquelle a aidé — ni laquelle a tout cassé.',
    },
    { t: 'h2', text: 'Traquer les allocations cachées' },
    {
      t: 'p',
      html: 'En C#, chaque <code>new</code> sur un type référence, chaque concaténation de chaîne et chaque requête LINQ crée un objet sur le tas. Le ramasse-miettes (GC) finit par les nettoyer, mais s’il travaille à chaque image, le jeu marque des pauses. Les coupables habituels dans <code>Update</code> et <code>Draw</code> :',
    },
    {
      t: 'list',
      items: [
        'Concaténer ou interpoler une chaîne à chaque image pour afficher le score.',
        'Créer une <code>List</code>, un tableau ou un itérateur LINQ dans la boucle de jeu.',
        'Appeler <code>Content.Load</code> dans <code>Update</code> au lieu de <code>LoadContent</code>.',
        'Recréer une texture, une police ou un <code>SpriteBatch</code> à chaque frame.',
        'Boxer une valeur (par exemple <code>object o = _score;</code>) sans raison.',
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — reconstruire le texte seulement quand il change',
      code: `// Mauvais : une nouvelle chaîne allouée à chaque image.
Core.SpriteBatch.DrawString(_font, "Score : " + _score, _scorePosition, Color.White);

// Mieux : le texte n’est reconstruit que lorsque le score change.
if (_score != _displayedScore)
{
    _displayedScore = _score;
    _scoreText = $"Score : {_score}";
}

Core.SpriteBatch.DrawString(_font, _scoreText, _scorePosition, Color.White);`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'GC.Collect() n’est pas une solution',
      html: 'Le <code>GC.Collect()</code> présent dans <code>Core.TransitionScene()</code> est un choix pédagogique pour libérer la mémoire entre deux scènes. En jeu, un appel explicite à chaque image coûte cher. Réduis d’abord les allocations, puis laisse le ramasse-miettes faire son travail.',
    },
    { t: 'h2', text: 'Dessiner moins cher' },
    {
      t: 'list',
      items: [
        'Regroupe les dessins dans un seul <code>SpriteBatch.Begin/End</code> quand c’est possible.',
        'Utilise un atlas de textures pour limiter les changements de texture.',
        'Ne dessine pas ce qui est hors de l’écran : teste la position avant <code>Draw</code>.',
        'Pour un décor fixe, dessine-le une fois dans un <code>RenderTarget2D</code> puis réutilise cette texture.',
        'Utilise <code>SamplerState.PointClamp</code> pour un rendu pixel art net, sans flou.',
      ],
    },
    {
      t: 'p',
      html: 'Pour aller plus loin, les outils de diagnostic .NET (<code>dotnet-counters</code>, <code>dotnet-trace</code>) affichent en temps réel la mémoire, le GC et le temps processeur de ton jeu, sans modifier le code.',
    },
    {
      t: 'p',
      html: 'Un jeu fluide est un jeu mesuré. Le chapitre suivant montre comment éviter les régressions : écrire des tests pour ta logique.',
    },
  ],
  quiz: [
    {
      question: 'Dans une trace d’appel, quelle ligne est la plus utile pour corriger ton bug ?',
      options: [
        'La dernière ligne de la trace',
        'La première ligne qui pointe vers ton propre code',
        'Le nom de la machine',
        'La version de .NET',
      ],
      correct: 1,
      explanation:
        'Les lignes du moteur ou du framework expliquent le chemin, mais la première ligne de ton code indique l’appel à corriger.',
    },
    {
      question: 'Pourquoi faut-il mesurer avant d’optimiser ?',
      options: [
        'Pour savoir où passe réellement le temps et éviter des optimisations inutiles',
        'Parce que le compilateur l’exige',
        'Pour augmenter la résolution',
        'Parce que MonoGame interdit les optimisations sans mesure',
      ],
      correct: 0,
      explanation:
        'L’intuition se trompe souvent. Mesurer permet de cibler le vrai goulot d’étranglement et de vérifier que le changement a aidé.',
    },
    {
      question: 'Quelle pratique réduit les allocations dans Draw ?',
      options: [
        'Recréer le texte du score à chaque image',
        'Appeler Content.Load à chaque image',
        'Ne reconstruire le texte que lorsque sa valeur change',
        'Créer une nouvelle List à chaque image',
      ],
      correct: 2,
      explanation:
        'Mettre le texte en cache et ne le reconstruire que lorsqu’il change évite une allocation de chaîne à chaque image.',
    },
    {
      question: 'À 60 images par seconde, quel est le budget approximatif d’une image ?',
      options: ['1,67 ms', '16,67 ms', '60 ms', '166 ms'],
      correct: 1,
      explanation:
        '1 seconde divisée par 60 donne environ 16,67 ms pour Update, Draw et le reste du travail d’une image.',
    },
  ],
  exercises: [
    {
      title: 'Afficher les FPS à l’écran',
      level: 'Facile',
      prompt:
        'Reprends le compteur de FPS du chapitre (celui qui utilise <code>GameTime</code>) et affiche les FPS dans le coin de l’écran avec <code>SpriteBatch.DrawString</code>, uniquement quand le jeu tourne en Debug.',
      hint: 'Utilise <code>#if DEBUG</code> pour ne pas embarquer le compteur dans la version publiée. Dans <code>Game1</code>, dessine le compteur après <code>base.Draw(gameTime)</code> : la scène efface l’écran à chaque image.',
      solution: `// Dans Game1.cs : ajoute
// using Microsoft.Xna.Framework;
// using Microsoft.Xna.Framework.Graphics;

private SpriteFont _font;

#if DEBUG
private int _frames;
private double _elapsed;
private string _fpsText = "";
#endif

protected override void LoadContent()
{
    _themeSong = Content.Load<Song>("audio/theme");
#if DEBUG
    _font = Content.Load<SpriteFont>("fonts/04B_30");
#endif
}

protected override void Update(GameTime gameTime)
{
#if DEBUG
    _frames++;
    _elapsed += gameTime.ElapsedGameTime.TotalSeconds;
    if (_elapsed >= 1.0)
    {
        _fpsText = $"FPS : {_frames / _elapsed:0}";
        _frames = 0;
        _elapsed = 0;
    }
#endif
    base.Update(gameTime);
}

protected override void Draw(GameTime gameTime)
{
    // La scène dessine et efface l’écran : on ajoute le compteur APRÈS
    // base.Draw(gameTime) pour qu’il ne soit pas effacé.
    base.Draw(gameTime);
#if DEBUG
    Core.SpriteBatch.Begin();
    Core.SpriteBatch.DrawString(_font, _fpsText, new Vector2(10, 10), Color.White);
    Core.SpriteBatch.End();
#endif
}

// Autre possibilité : dessiner le compteur à la fin de GameScene.Draw,
// juste après _ui.Draw().`,
      solutionLang: 'csharp',
    },
    {
      title: 'Repérer l’allocation',
      level: 'Intermédiaire',
      prompt:
        'Ce code s’exécute à chaque image. Trouve ce qui alloue et propose une version qui n’alloue rien pendant la partie.',
      hint: 'Regarde la liste et la chaîne créées dans <code>Update</code>.',
      solution: `// Avant : deux allocations par image.
private void UpdateBats()
{
    var alive = new List<Bat>();
    foreach (Bat bat in _bats)
    {
        if (bat.IsAlive) alive.Add(bat);
    }
    _aliveText = "Chauves-souris : " + alive.Count;
}

// Après : on réutilise une liste et on ne reconstruit le texte
// que lorsque le nombre change.
private readonly List<Bat> _alive = new();
private int _displayedCount = -1;

private void UpdateBats()
{
    _alive.Clear();
    foreach (Bat bat in _bats)
    {
        if (bat.IsAlive) _alive.Add(bat);
    }

    if (_alive.Count != _displayedCount)
    {
        _displayedCount = _alive.Count;
        _aliveText = $"Chauves-souris : {_displayedCount}";
    }
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Mesurer Update et Draw séparément',
      level: 'Défi',
      prompt:
        'Écris un petit banc de mesure qui chronomètre séparément <code>Update</code> et <code>Draw</code> sur 300 images, puis affiche la moyenne en millisecondes. Explique comment tu interprètes les résultats.',
      hint: 'Deux <code>Stopwatch</code> ou un seul avec <code>Restart()</code> et des accumulateurs.',
      solution: `private readonly Stopwatch _sw = new();
private double _updateMs;
private double _drawMs;
private int _samples;

protected override void Update(GameTime gameTime)
{
    _sw.Restart();
    base.Update(gameTime);
    _updateMs += _sw.Elapsed.TotalMilliseconds;
    _samples++;
}

protected override void Draw(GameTime gameTime)
{
    _sw.Restart();
    base.Draw(gameTime);
    _drawMs += _sw.Elapsed.TotalMilliseconds;

    if (_samples >= 300)
    {
        Debug.WriteLine($"Update : {_updateMs / _samples:0.00} ms | Draw : {_drawMs / _samples:0.00} ms");
        _updateMs = 0;
        _drawMs = 0;
        _samples = 0;
    }
}

// Si Draw domine, réduis les dessins, les changements de texture ou les effets.
// Si Update domine, cherche les allocations, les boucles inutiles ou les accès disque.`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Microsoft Learn — Diagnostics .NET',
      url: 'https://learn.microsoft.com/fr-fr/dotnet/core/diagnostics/',
    },
    {
      label: 'Microsoft Learn — Stopwatch',
      url: 'https://learn.microsoft.com/fr-fr/dotnet/api/system.diagnostics.stopwatch',
    },
    {
      label: 'MonoGame — Documentation',
      url: 'https://docs.monogame.net/',
    },
  ],
};

export default lesson;
