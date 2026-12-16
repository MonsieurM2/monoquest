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
    'Gérer une chaîne de segments et sa croissance',
    'Détecter la collision de la tête avec le corps',
    'Structurer les états Playing, Paused et GameOver',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Tu as toutes les briques. Il reste à les assembler en une boucle de jeu : le slime avance sur une grille, mange des chauves-souris, grandit, accélère peut-être, et meurt s’il se mord la queue. Chaque système doit rester petit et lisible.',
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
    {
      t: 'code',
      lang: 'csharp',
      title: 'Slime.cs — extrait de Move',
      code: `private void Move()
{
    SlimeSegment head = _segments[0];
    head.Direction = _nextDirection;
    head.At = head.To;
    head.To = head.At + head.Direction * _stride;

    _segments.Insert(0, head);
    _segments.RemoveAt(_segments.Count - 1);

    for (int i = 1; i < _segments.Count; i++)
    {
        if (head.At == _segments[i].At)
        {
            BodyCollision?.Invoke(this, EventArgs.Empty);
            return;
        }
    }
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Le déplacement est une file',
      html: 'Insérer en tête et retirer en queue déplace toute la chaîne sans boucle. C’est l’astuce qui rend le serpent à la fois simple et correct. La queue suit naturellement le chemin de la tête.',
    },
    { t: 'h2', text: 'La croissance' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Slime.cs — Grow',
      code: `public void Grow()
{
    SlimeSegment tail = _segments[^1];

    SlimeSegment newTail = new SlimeSegment();
    newTail.At = tail.To + tail.ReverseDirection * _stride;
    newTail.To = tail.At;
    newTail.Direction = Vector2.Normalize(tail.At - newTail.At);

    _segments.Add(newTail);
}`,
    },
    {
      t: 'p',
      html: 'On duplique la queue derrière elle, dans la direction opposée à son déplacement. Le nouveau segment est initialisé pour que son interpolation reste cohérente dès la frame suivante.',
    },
    { t: 'h2', text: 'Un contrôle abstrait' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameController.cs — extrait',
      code: `public static bool MoveUp()
{
    return s_keyboard.WasKeyJustPressed(Keys.Up) ||
           s_keyboard.WasKeyJustPressed(Keys.W) ||
           s_gamePad.WasButtonJustPressed(Buttons.DPadUp) ||
           s_gamePad.WasButtonJustPressed(Buttons.LeftThumbstickUp);
}

public static bool Pause()
{
    return s_keyboard.WasKeyJustPressed(Keys.Escape) ||
           s_gamePad.WasButtonJustPressed(Buttons.Start);
}`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Interdire le demi-tour',
      html: 'Le slime ne doit pas pouvoir inverser sa direction instantanément, sinon il se rentre dedans. Compare la direction demandée à la direction actuelle avec un produit scalaire : si <code>dot &lt; 0</code>, ignore l’entrée.',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `float dot = Vector2.Dot(potentialNextDirection, _segments[0].Direction);
if (dot >= 0)
{
    _nextDirection = potentialNextDirection;
}`,
    },
    { t: 'h2', text: 'Les états de jeu' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — extrait',
      code: `private enum GameState
{
    Playing,
    Paused,
    GameOver
}

private GameState _state;
private int _score;
private Slime _slime;
private Bat _bat;
private GameSceneUI _ui;

private void InitializeNewGame()
{
    Vector2 slimePos = new Vector2(
        (_tilemap.Columns / 2) * _tilemap.TileWidth,
        (_tilemap.Rows / 2) * _tilemap.TileHeight
    );

    _slime.Initialize(slimePos, _tilemap.TileWidth);
    _bat.RandomizeVelocity();
    PositionBatAwayFromSlime();

    _score = 0;
    _state = GameState.Playing;
}`,
    },
    {
      t: 'p',
      html: 'L’état décide de ce qui est mis à jour. En pause, on continue de mettre à jour l’UI mais pas le serpent. En game over, on affiche le panneau et on attend une action. Les entrées de pause et de reprise restent actives dans tous les états pertinents.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — extrait de Update',
      code: `public override void Update(GameTime gameTime)
{
    _ui.Update(gameTime);

    if (_state == GameState.Playing)
    {
        if (GameController.Pause())
        {
            TogglePause();
            return;
        }

        _slime.Update(gameTime);
        _bat.Update(gameTime);
        CollisionChecks();
    }
    else if (_state == GameState.Paused && GameController.Pause())
    {
        TogglePause();
    }
}`,
    },
    { t: 'h2', text: 'Score et interface de jeu' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — extraits de collision',
      code: `private void CollisionChecks()
{
    Circle slimeBounds = _slime.GetBounds();
    Circle batBounds = _bat.GetBounds();

    if (slimeBounds.Intersects(batBounds))
    {
        _score += 100;
        _ui.UpdateScoreText(_score);

        _slime.Grow();
        PositionBatAwayFromSlime();
        Core.Audio.PlaySoundEffect(_collectSoundEffect);
    }

    if (slimeBounds.Left < _roomBounds.Left ||
        slimeBounds.Right > _roomBounds.Right ||
        slimeBounds.Top < _roomBounds.Top ||
        slimeBounds.Bottom > _roomBounds.Bottom)
    {
        GameOver();
    }
}`,
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameSceneUI.cs — extrait',
      code: `public class GameSceneUI : ContainerRuntime
{
    public event EventHandler ResumeButtonClick;
    public event EventHandler RetryButtonClick;
    public event EventHandler QuitButtonClick;

    private Panel _pausePanel;
    private Panel _gameOverPanel;
    private Label _scoreText;
    private Button _resumeButton;
    private Button _retryButton;

    public void UpdateScoreText(int score)
    {
        _scoreText.Text = string.Format("SCORE: {0:000000}", score);
    }

    public void ShowPausePanel()
    {
        _pausePanel.IsVisible = true;
        _resumeButton.IsFocused = true;
        _gameOverPanel.IsVisible = false;
    }

    public void ShowGameOverPanel()
    {
        _gameOverPanel.IsVisible = true;
        _retryButton.IsFocused = true;
        _pausePanel.IsVisible = false;
    }
}`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Les événements plutôt que les références croisées',
      html: 'GameSceneUI expose des événements (<code>ResumeButtonClick</code>…). GameScene s’y abonne et décide de la suite. L’UI ne connaît pas la scène, la scène connaît l’UI : la dépendance va dans un seul sens.',
    },
    { t: 'h2', text: 'La boucle complète' },
    {
      t: 'steps',
      items: [
        {
          title: 'Titre → Jeu',
          html: 'Entrée ou bouton Start crée une <code>GameScene</code> et l’active via <code>Core.ChangeScene</code>.',
        },
        {
          title: 'Jeu → Pause',
          html: 'Échap ou Start ouvre le panneau de pause, met le focus sur « Resume » et gèle la logique du serpent.',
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
        'La liste décrit le chemin parcouru. Insérer la tête et retirer la queue décale toute la chaîne en temps constant.',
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
      prompt: 'Réduis le délai de déplacement du slime de 200 ms à 150 ms lorsque le score atteint 500 points.',
      hint: 'Le délai est s_time, une constante ou un champ de Slime. Rends-le configurable.',
      solution: `// Remplacer la constante par un champ :
private TimeSpan _movementTime = TimeSpan.FromMilliseconds(200);

// Dans Update, après la collecte :
if (_score >= 500)
{
    _slime.MovementTime = TimeSpan.FromMilliseconds(150);
}`,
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
    _score += 100;
    _ui.UpdateScoreText(_score);
    _slime.Grow();
    PositionBatAwayFromSlime();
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
