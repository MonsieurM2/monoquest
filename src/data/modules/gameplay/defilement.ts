import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'defilement',
  chapter: 16,
  module: 'gameplay',
  title: 'Un fond qui défile sans couture',
  navTitle: 'Le fond défilant',
  description:
    'Comprends les états d’échantillonnage et les coordonnées de texture pour créer un motif répété qui défile à l’infini.',
  duration: 30,
  objectives: [
    'Expliquer le filtrage et l’adressage de texture',
    'Choisir PointWrap, LinearWrap ou Clamp',
    'Faire défiler un motif en boucle',
    'Éviter les coutures visibles',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un fond qui défile donne de la profondeur à un écran-titre. La technique est simple : dessiner un motif plus petit que l’écran, en répétition, et décaler les coordonnées de texture. Mais pour que la répétition soit invisible, il faut comprendre le <strong>sampler state</strong>.',
    },
    { t: 'h2', text: 'Filtrage et adressage' },
    {
      t: 'table',
      head: ['SamplerState', 'Filtrage', 'Adressage', 'Usage'],
      rows: [
        ['<code>PointClamp</code>', 'Plus proche voisin', 'Bords étirés', 'Pixel art net, pas de répétition'],
        ['<code>PointWrap</code>', 'Plus proche voisin', 'Répétition', 'Motif pixel art qui défile'],
        ['<code>LinearClamp</code>', 'Interpolé', 'Bords étirés', 'Images lissées'],
        ['<code>LinearWrap</code>', 'Interpolé', 'Répétition', 'Textures photo qui défilent'],
      ],
    },
    {
      t: 'p',
      html: 'L’adressage <strong>Wrap</strong> signifie que dès que les coordonnées dépassent 1, la texture recommence à 0. On peut donc dessiner un rectangle plus grand que la texture et obtenir une répétition automatique, sans boucle de dessin.',
    },
    {
      t: 'image',
      src: '/images/background-pattern.png',
      alt: 'Motif de fond du donjon, petites chauves-souris sur fond bleu nuit',
      caption: 'Le motif de fond du tutoriel. Image : tutoriel officiel.',
    },
    { t: 'h2', text: 'Dessiner le fond en wrap' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'TitleScene.cs — extrait',
      code: `private Texture2D _backgroundPattern;
private Rectangle _backgroundDestination;
private Vector2 _backgroundOffset;
private float _scrollSpeed = 50.0f;

public override void Initialize()
{
    base.Initialize();
    _backgroundOffset = Vector2.Zero;
    _backgroundDestination = Core.GraphicsDevice.PresentationParameters.Bounds;
}

public override void LoadContent()
{
    _backgroundPattern = Content.Load<Texture2D>("images/background-pattern");
}

public override void Update(GameTime gameTime)
{
    float offset = _scrollSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;
    _backgroundOffset.X -= offset;
    _backgroundOffset.Y -= offset;

    _backgroundOffset.X %= _backgroundPattern.Width;
    _backgroundOffset.Y %= _backgroundPattern.Height;
}

public override void Draw(GameTime gameTime)
{
    Core.SpriteBatch.Begin(samplerState: SamplerState.PointWrap);
    Core.SpriteBatch.Draw(
        _backgroundPattern,
        _backgroundDestination,
        new Rectangle(_backgroundOffset.ToPoint(), _backgroundDestination.Size),
        Color.White * 0.5f
    );
    Core.SpriteBatch.End();
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Pourquoi le modulo ?',
      html: 'Sans modulo, l’offset grandit indéfiniment et perd de la précision après quelques minutes. En le ramenant dans la taille de la texture, le défilement est identique visuellement mais reste numériquement stable.',
    },
    {
      t: 'p',
      html: 'Le rectangle source a la taille de l’écran, mais ses coordonnées commencent à l’offset. Comme l’adressage est Wrap, les portions hors texture se répètent automatiquement. C’est le GPU qui fait le travail, pas une boucle C#.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Une couture visible ?',
      html: 'Vérifie que le motif est <strong>tileable</strong> : le bord droit doit prolonger le bord gauche, et le bas le haut. Un motif non tileable montrera une ligne nette, même avec le bon sampler.',
    },
    {
      t: 'p',
      html: 'Tu as maintenant tous les systèmes d’un jeu 2D : rendu, entrées, collisions, décor, audio, texte et scènes. Le module suivant les assemble en un jeu complet, avec une interface professionnelle.',
    },
  ],
  quiz: [
    {
      question: 'Que fait l’adressage Wrap ?',
      options: [
        'Il étire les bords de la texture',
        'Il répète la texture quand les coordonnées sortent de 0..1',
        'Il rend la texture floue',
        'Il désactive le filtrage',
      ],
      correct: 1,
      explanation:
        'Wrap répète la texture à l’infini. C’est ce qui permet de dessiner un rectangle plus grand que l’image source.',
    },
    {
      question: 'Quel SamplerState choisir pour un motif pixel art qui défile ?',
      options: ['PointClamp', 'PointWrap', 'LinearClamp', 'AnisotropicClamp'],
      correct: 1,
      explanation:
        'PointWrap combine un filtrage au plus proche voisin (net) et une répétition (défilement sans couture).',
    },
    {
      question: 'Pourquoi appliquer un modulo à l’offset ?',
      options: [
        'Pour accélérer le GPU',
        'Pour éviter la perte de précision quand la valeur grandit',
        'Pour changer la couleur',
        'Pour activer les collisions',
      ],
      correct: 1,
      explanation:
        'En ramenant l’offset dans la taille de la texture, on garde un défilement visuellement continu avec des valeurs stables.',
    },
    {
      question: 'Que se passe-t-il si le motif n’est pas tileable ?',
      options: [
        'Le jeu plante',
        'Une couture visible apparaît à la répétition',
        'Le fond devient noir',
        'Le sampler est ignoré',
      ],
      correct: 1,
      explanation: 'La répétition révèle la discontinuité entre les bords. Le motif doit être conçu pour se raccorder.',
    },
  ],
  exercises: [
    {
      title: 'Changer la direction',
      level: 'Facile',
      prompt: 'Fais défiler le fond horizontalement vers la droite uniquement, à 80 pixels par seconde.',
      hint: 'Modifie uniquement _backgroundOffset.X et le signe.',
      solution: `float offset = 80f * (float)gameTime.ElapsedGameTime.TotalSeconds;
_backgroundOffset.X += offset;
_backgroundOffset.X %= _backgroundPattern.Width;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Vitesse variable',
      level: 'Intermédiaire',
      prompt:
        'Fais en sorte que le fond accélère progressivement de 20 à 100 pixels par seconde sur 10 secondes, puis reste à 100.',
      hint: 'Utilise MathHelper.Clamp et le temps total écoulé.',
      solution: `float t = MathHelper.Clamp((float)gameTime.TotalGameTime.TotalSeconds / 10f, 0f, 1f);
float speed = MathHelper.Lerp(20f, 100f, t);
float offset = speed * (float)gameTime.ElapsedGameTime.TotalSeconds;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Deux couches de parallaxe',
      level: 'Défi',
      prompt:
        'Décris comment ajouter une seconde couche de fond plus lente pour créer un effet de parallaxe. Quelles textures et quels offsets faut-il ?',
      hint: 'Deux textures, deux offsets, deux vitesses, deux Begin/End ou un tri par profondeur.',
      solution:
        'On charge deux motifs (par exemple un fond lointain et un motif proche), on maintient deux offsets avec des vitesses différentes (20 et 50 px/s), et on dessine d’abord la couche lente puis la rapide. Chaque couche utilise PointWrap et son propre rectangle destination. L’effet de profondeur vient de la différence de vitesse, pas de la taille des textures.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 18 officiel — Texture Sampling',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/18_texture_sampling/index.html',
    },
  ],
};

export default lesson;
