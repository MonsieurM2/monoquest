import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'scenes',
  chapter: 15,
  module: 'gameplay',
  title: 'Organiser le jeu en scènes',
  navTitle: 'Les scènes',
  description:
    'Sépare l’écran-titre, le jeu et les menus dans des scènes autonomes, avec leur propre contenu et leur propre cycle de vie.',
  duration: 40,
  objectives: [
    'Concevoir une classe Scene réutilisable',
    'Gérer le chargement et la libération du contenu par scène',
    'Changer de scène sans fuite de ressources',
    'Construire un écran-titre et une scène de jeu',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un jeu n’est pas un seul écran. Il y a un titre, une partie, une pause, un game over. Si tout vit dans <code>Game1</code>, le code devient un labyrinthe de drapeaux. Une <strong>scène</strong> isole chaque écran avec son contenu, ses entrées et son rendu.',
    },
    { t: 'h2', text: 'Le cycle de vie d’une scène' },
    {
      t: 'list',
      ordered: true,
      items: [
        '<code>Initialize()</code> : initialise la scène et déclenche <code>LoadContent()</code>.',
        '<code>LoadContent()</code> : charge les assets spécifiques à la scène.',
        '<code>Update(gameTime)</code> : logique et entrées.',
        '<code>Draw(gameTime)</code> : rendu.',
        '<code>Dispose()</code> : libère le contenu et les abonnements.',
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Scenes/Scene.cs',
      code: code.scene,
    },
    {
      t: 'p',
      html: 'Chaque scène possède son propre <code>ContentManager</code>. Quand elle est détruite, <code>Content.Unload()</code> libère uniquement ses assets. C’est plus propre que de tout charger dans le Content global et de ne jamais rien décharger.',
    },
    { t: 'h2', text: 'Changer de scène' },
    {
      t: 'p',
      html: 'Plutôt que de changer la scène immédiatement au milieu d’un <code>Update</code>, <code>Core</code> stocke la scène suivante et effectue la transition entre deux frames. Cela évite de détruire l’objet en cours d’utilisation.',
    },
    {
      t: 'image',
      src: '/images/gestion-des-scenes.svg',
      alt: 'Schéma animé d’un changement de scène : ChangeScene mémorise la scène suivante, puis TransitionScene libère l’ancienne scène avec Dispose et Content.Unload avant d’initialiser la nouvelle avec Initialize et LoadContent.',
      caption:
        'Changer de scène entre deux frames, sans détruire la scène active pendant son Update. Schéma original MonoQuest. <a href="/images/gestion-des-scenes.svg" target="_blank" rel="noreferrer">Ouvrir le schéma en grand</a>.',
      wide: true,
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Core.cs — extraits',
      code: `private static Scene s_activeScene;
private static Scene s_nextScene;

protected override void Update(GameTime gameTime)
{
    Input.Update(gameTime);
    Audio.Update();

    if (s_nextScene != null)
    {
        TransitionScene();
    }

    s_activeScene?.Update(gameTime);
    base.Update(gameTime);
}

protected override void Draw(GameTime gameTime)
{
    s_activeScene?.Draw(gameTime);
    base.Draw(gameTime);
}

public static void ChangeScene(Scene next)
{
    if (s_activeScene != next)
    {
        s_nextScene = next;
    }
}

private static void TransitionScene()
{
    s_activeScene?.Dispose();
    GC.Collect();

    s_activeScene = s_nextScene;
    s_nextScene = null;
    s_activeScene?.Initialize();
}`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'GC.Collect explicite : un choix du tutoriel',
      html: 'Le tutoriel force la collecte après la destruction d’une scène pour rendre la libération déterministe sur toutes les plateformes. En production, tu préféreras souvent laisser le GC travailler et t’assurer que <code>Dispose</code> libère bien les ressources non managées. Les deux approches se défendent ; comprends le compromis.',
    },
    { t: 'h2', text: 'Une scène de titre' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'TitleScene.cs — extrait',
      code: `public class TitleScene : Scene
{
    private SpriteFont _font;
    private Texture2D _backgroundPattern;

    public override void Initialize()
    {
        base.Initialize();
        Core.ExitOnEscape = true;
    }

    public override void LoadContent()
    {
        _font = Content.Load<SpriteFont>("fonts/04B_30");
        _backgroundPattern = Content.Load<Texture2D>("images/background-pattern");
    }

    public override void Update(GameTime gameTime)
    {
        if (Core.Input.Keyboard.WasKeyJustPressed(Keys.Enter))
        {
            Core.ChangeScene(new GameScene());
        }
    }

    public override void Draw(GameTime gameTime)
    {
        Core.GraphicsDevice.Clear(new Color(32, 40, 78));
        Core.SpriteBatch.Begin(samplerState: SamplerState.PointClamp);
        Core.SpriteBatch.DrawString(_font, "PRESS ENTER", new Vector2(560, 600), Color.White);
        Core.SpriteBatch.End();
    }
}`,
    },
    {
      t: 'p',
      html: 'Dans <code>Game1</code>, il ne reste presque plus rien : charger la musique, initialiser Gum (plus tard), puis démarrer la première scène.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Game1.cs',
      code: code.game1_17,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Une scène = un écran',
      html: 'Ne crée pas une scène par entité. Les entités (slime, chauve-souris, UI) vivent dans une scène de jeu. La scène gère l’écran, pas chaque objet.',
    },
    {
      t: 'order',
      title: 'Remets une transition de scène dans l’ordre',
      intro: 'Comment passe-t-on de <code>TitleScene</code> à <code>GameScene</code> sans casser la boucle de jeu ?',
      items: [
        '<code>ChangeScene()</code> mémorise la scène suivante sans changer la scène active.',
        'À l’image suivante, <code>Core.Update</code> appelle <code>TransitionScene()</code>.',
        'L’ancienne scène est libérée (<code>Dispose</code>, déchargement du contenu).',
        'La nouvelle scène devient active et <code>Initialize()</code> déclenche <code>LoadContent()</code>.',
      ],
    },
  ],
  quiz: [
    {
      question: 'Pourquoi chaque scène a-t-elle son propre ContentManager ?',
      options: [
        'Pour charger plus vite les textures globales',
        'Pour décharger uniquement les assets de la scène quand elle se termine',
        'Parce que MonoGame l’impose',
        'Pour éviter d’utiliser SpriteBatch',
      ],
      correct: 1,
      explanation:
        'Un ContentManager par scène permet un Unload ciblé, sans toucher aux assets globaux comme la musique ou les polices communes.',
    },
    {
      question: 'Pourquoi ChangeScene ne bascule-t-il pas immédiatement ?',
      options: [
        'Pour attendre le chargement du GPU',
        'Pour éviter de détruire la scène active au milieu de son Update',
        'Pour synchroniser le son',
        'Pour empêcher les collisions',
      ],
      correct: 1,
      explanation:
        'Core stocke la scène suivante et effectue la transition entre deux frames, quand l’ancienne scène n’est plus en cours d’exécution.',
    },
    {
      question: 'Que doit faire une scène dans Dispose ?',
      options: [
        'Rien du tout',
        'Libérer son contenu et se désabonner des événements',
        'Changer de scène',
        'Réinitialiser le score',
      ],
      correct: 1,
      explanation:
        'Scene.UnloadContent appelle Content.Unload. Si la scène s’est abonnée à des événements, elle doit aussi s’en désabonner pour éviter les fuites.',
    },
    {
      question: 'Où doivent vivre les entités du jeu (slime, chauve-souris) ?',
      options: [
        'Dans une scène par entité',
        'Dans la scène de jeu',
        'Dans Game1 directement',
        'Dans le Content Pipeline',
      ],
      correct: 1,
      explanation:
        'Une scène représente un écran. Les entités sont des objets internes à la scène de jeu, pas des scènes.',
    },
  ],
  exercises: [
    {
      title: 'Écran de game over',
      level: 'Facile',
      prompt: 'Crée une scène GameOverScene qui affiche « GAME OVER » et revient au titre quand on appuie sur Entrée.',
      hint: 'Dérive de Scene, charge une SpriteFont, détecte WasKeyJustPressed(Keys.Enter) et appelle Core.ChangeScene(new TitleScene()).',
      solution: `public class GameOverScene : Scene
{
    private SpriteFont _font;

    public override void LoadContent()
    {
        _font = Content.Load<SpriteFont>("fonts/04B_30");
    }

    public override void Update(GameTime gameTime)
    {
        if (Core.Input.Keyboard.WasKeyJustPressed(Keys.Enter))
        {
            Core.ChangeScene(new TitleScene());
        }
    }

    public override void Draw(GameTime gameTime)
    {
        Core.GraphicsDevice.Clear(Color.Black);
        Core.SpriteBatch.Begin();
        Core.SpriteBatch.DrawString(_font, "GAME OVER", new Vector2(560, 340), Color.White);
        Core.SpriteBatch.End();
    }
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Transition en fondu',
      level: 'Intermédiaire',
      prompt:
        'Ajoute un fondu au noir de 0,5 seconde lors du changement de scène. Où placerais-tu l’état de transition ?',
      hint: 'Core peut dessiner un rectangle noir par-dessus la scène active, avec une alpha qui monte puis descend.',
      solution:
        'On ajoute dans Core un état de transition (opacité, sens, scène suivante). Pendant Update, on fait monter l’opacité ; quand elle atteint 1, on effectue la transition ; puis on la fait redescendre. Le Draw de Core dessine la scène active, puis un rectangle noir plein écran avec Color.Black * opacity. L’état appartient à Core car il concerne toutes les scènes.',
    },
    {
      title: 'Pause sans changer de scène',
      level: 'Défi',
      prompt: 'Pourquoi une pause ne devrait-elle pas être une nouvelle scène ? Propose une implémentation simple.',
      hint: 'Pense à l’état du jeu et à l’UI qui doit rester visible.',
      solution:
        'Changer de scène détruirait l’état de la partie. Une pause est un état interne à GameScene : un booléen _isPaused, un Update qui n’avance plus la logique du jeu, et un panneau d’UI par-dessus le rendu. Les entrées de pause restent actives pour reprendre.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 17 officiel — Scenes',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/17_scenes/index.html',
    },
  ],
};

export default lesson;
