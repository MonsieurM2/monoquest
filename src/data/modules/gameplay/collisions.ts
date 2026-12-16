import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'collisions',
  chapter: 11,
  module: 'gameplay',
  title: 'Détecter et résoudre les collisions',
  navTitle: 'Les collisions',
  description:
    'Cercles, rectangles, distance au carré et réponse aux collisions : fais interagir le slime, la chauve-souris et les bords du donjon.',
  duration: 35,
  objectives: [
    'Choisir une forme de collision adaptée',
    'Utiliser la distance au carré pour les cercles',
    'Distinguer détection et réponse',
    'Empêcher un sprite de sortir de l’écran',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Détecter une collision, c’est répondre à une question géométrique : est-ce que deux formes se chevauchent ? La <strong>réponse</strong> est une autre question : que fait-on ensuite ? Repousser, rebondir, déclencher une collecte, terminer la partie. Le tutoriel sépare les deux, et c’est une bonne habitude.',
    },
    { t: 'h2', text: 'Cercles ou rectangles ?' },
    {
      t: 'table',
      head: ['Forme', 'Quand l’utiliser', 'Test'],
      rows: [
        ['Cercle', 'Personnages, projectiles, objets ronds', 'distance entre centres < somme des rayons'],
        ['Rectangle (AABB)', 'Tuiles, murs, interfaces, objets alignés', '<code>Rectangle.Intersects</code>'],
        ['Pixel-perfect', 'Jeux de tir ou de précision, rarement nécessaire', 'Coûteux, à réserver aux cas critiques'],
      ],
    },
    {
      t: 'p',
      html: 'Le slime et la chauve-souris sont globalement ronds : un cercle suffit et reste très rapide. Un cercle épouse mieux leur silhouette qu’un rectangle, sans le coût du pixel-perfect.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Circle.cs — extrait',
      code: `public readonly struct Circle : IEquatable<Circle>
{
    public readonly int X;
    public readonly int Y;
    public readonly int Radius;

    public Point Location => new Point(X, Y);
    public int Left => X - Radius;
    public int Right => X + Radius;
    public int Top => Y - Radius;
    public int Bottom => Y + Radius;

    public bool Intersects(Circle other)
    {
        int radiiSquared = (Radius + other.Radius) * (Radius + other.Radius);
        float distanceSquared = Vector2.DistanceSquared(
            Location.ToVector2(),
            other.Location.ToVector2()
        );
        return distanceSquared < radiiSquared;
    }
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Pourquoi distancer au carré ?',
      html: 'La condition « distance < rayons additionnés » est équivalente à « distance² < (rayons additionnés)² ». Comparer les carrés évite une racine carrée par vérification. Sur des milliers de tests par frame, cela compte.',
    },
    { t: 'h2', text: 'Construire les bounds d’un sprite' },
    {
      t: 'p',
      html: 'La position d’un sprite est son coin supérieur gauche. Le cercle de collision se calcule à partir du centre et de la moitié de la taille réelle (qui tient déjà compte de l’échelle).',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `Circle GetBounds(Vector2 position, Sprite sprite)
{
    return new Circle(
        (int)(position.X + sprite.Width * 0.5f),
        (int)(position.Y + sprite.Height * 0.5f),
        (int)(sprite.Width * 0.5f)
    );
}

Circle slimeBounds = GetBounds(_slimePosition, _slime);
Circle batBounds = GetBounds(_batPosition, _bat);

if (slimeBounds.Intersects(batBounds))
{
    _score += 100;
    PositionBatAwayFromSlime();
}`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Utiliser la taille réelle',
      html: 'Si tu utilises <code>_slime.Width / 2</code> sans tenir compte de l’échelle, ton cercle sera trop petit. La propriété <code>Width</code> de <code>Sprite</code> inclut déjà le facteur d’échelle ; c’est justement pour cela qu’elle existe.',
    },
    { t: 'h2', text: 'Contenir le slime dans l’arène' },
    {
      t: 'p',
      html: 'Pas besoin d’un moteur physique pour empêcher un sprite de sortir de l’écran. On compare les bords du cercle à ceux de l’arène et on corrige la position. C’est une <strong>réponse par blocage</strong>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Rester dans les limites',
      code: `Rectangle room = new Rectangle(
    32, 32,
    GraphicsDevice.PresentationParameters.BackBufferWidth - 64,
    GraphicsDevice.PresentationParameters.BackBufferHeight - 64
);

Circle bounds = new Circle(
    (int)(_slimePosition.X + _slime.Width * 0.5f),
    (int)(_slimePosition.Y + _slime.Height * 0.5f),
    (int)(_slime.Width * 0.5f)
);

if (bounds.Left < room.Left)
    _slimePosition.X = room.Left;
else if (bounds.Right > room.Right)
    _slimePosition.X = room.Right - _slime.Width;

if (bounds.Top < room.Top)
    _slimePosition.Y = room.Top;
else if (bounds.Bottom > room.Bottom)
    _slimePosition.Y = room.Bottom - _slime.Height;`,
    },
    { t: 'h2', text: 'Répondre : bloquer, collecter ou rebondir' },
    {
      t: 'list',
      items: [
        '<strong>Bloquer</strong> : remettre l’objet à l’intérieur de la limite (murs, bords de l’écran).',
        '<strong>Collecter</strong> : supprimer l’objet, incrémenter le score, jouer un son, réapparaître ailleurs.',
        '<strong>Rebondir</strong> : inverser la vitesse selon la normale de la surface. C’est ce que fait la chauve-souris sur les bords du donjon.',
        '<strong>Terminer</strong> : collision entre la tête du serpent et son corps → game over.',
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Rebondir sur un bord avec Vector2.Reflect',
      code: `Vector2 normal = Vector2.Zero;

if (batBounds.Left < room.Left)
{
    normal = Vector2.UnitX;
    newBatPosition.X = room.Left;
}
else if (batBounds.Right > room.Right)
{
    normal = -Vector2.UnitX;
    newBatPosition.X = room.Right - _bat.Width;
}

if (normal != Vector2.Zero)
{
    _batVelocity = Vector2.Reflect(_batVelocity, normal);
}`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Le piège du tunneling',
      html: 'Si un objet se déplace plus vite que sa taille, il peut traverser un mur entre deux frames. Pour un jeu rapide, découpe le déplacement en sous-étapes ou utilise un raycast. Pour Dungeon Slime, les vitesses restent modestes.',
    },
    { t: 'h2', text: 'Performance : ne teste pas tout' },
    {
      t: 'p',
      html: 'Avec 10 000 objets, tester toutes les paires coûte 50 millions de vérifications. En pratique, on limite les tests aux objets proches grâce à une grille spatiale ou à un quad tree. Pour notre jeu, une poignée d’objets suffit : la simplicité prime.',
    },
    {
      t: 'p',
      html: 'Tu sais détecter et répondre. Le prochain chapitre construit le décor : un donjon en tuiles, dessiné à partir d’un tileset et d’une carte.',
    },
  ],
  quiz: [
    {
      question: 'Pourquoi compare-t-on les distances au carré ?',
      options: [
        'Pour éviter une racine carrée coûteuse',
        'Parce que les cercles n’ont pas de rayon',
        'Pour obtenir une collision pixel-perfect',
        'Parce que Vector2.Distance n’existe pas',
      ],
      correct: 0,
      explanation: 'Comparer d² < (r1+r2)² donne le même résultat que d < r1+r2, sans calculer la racine carrée.',
    },
    {
      question: 'Quelle est la différence entre détection et réponse ?',
      options: [
        'Aucune, ce sont des synonymes',
        'La détection constate le chevauchement ; la réponse décide de l’effet',
        'La réponse est plus rapide',
        'La détection ne concerne que les rectangles',
      ],
      correct: 1,
      explanation:
        'Détecter répond à « est-ce que ça touche ? ». Répondre choisit l’action : bloquer, collecter, rebondir, terminer.',
    },
    {
      question: 'Où se trouve le centre d’un cercle de collision calculé depuis un sprite ?',
      options: [
        'À la position du sprite',
        'À position + taille / 2',
        'À position + taille',
        'À l’origine de la texture',
      ],
      correct: 1,
      explanation:
        'La position est le coin supérieur gauche. Le centre est décalé de la moitié de la largeur et de la hauteur réelles.',
    },
    {
      question: 'Quel est le risque si un objet va très vite ?',
      options: [
        'Il change de couleur',
        'Il peut traverser un mur entre deux frames (tunneling)',
        'Il ne peut plus être dessiné',
        'Il perd son animation',
      ],
      correct: 1,
      explanation:
        'La collision n’est testée qu’à des instants discrets. Un déplacement trop grand peut sauter par-dessus l’obstacle. On découpe alors le mouvement ou on utilise un raycast.',
    },
  ],
  exercises: [
    {
      title: 'Tester deux cercles',
      level: 'Facile',
      prompt:
        'Écris une fonction qui prend deux cercles (x, y, rayon) et retourne vrai s’ils se touchent. Utilise les carrés des distances.',
      hint: 'dx = x1 - x2 ; dy = y1 - y2 ; compare dx² + dy² à (r1 + r2)².',
      solution: `public static bool CirclesIntersect(float x1, float y1, float r1, float x2, float y2, float r2)
{
    float dx = x1 - x2;
    float dy = y1 - y2;
    float radii = r1 + r2;
    return dx * dx + dy * dy < radii * radii;
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Collecter la chauve-souris',
      level: 'Intermédiaire',
      prompt:
        'Quand le slime touche la chauve-souris, augmente le score de 100 et replace la chauve-souris à une position aléatoire dans l’arène, sans qu’elle réapparaisse sur le slime.',
      hint: 'Utilise Random.Shared.Next pour choisir une colonne et une ligne, puis vérifie la distance avec le slime.',
      solution: `if (slimeBounds.Intersects(batBounds))
{
    _score += 100;

    do
    {
        int column = Random.Shared.Next(1, _tilemap.Columns - 1);
        int row = Random.Shared.Next(1, _tilemap.Rows - 1);
        _batPosition = new Vector2(column * _bat.Width, row * _bat.Height);
    }
    while (Vector2.Distance(_batPosition, _slimePosition) < 100f);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'AABB simple',
      level: 'Défi',
      prompt:
        'Écris une fonction <code>Intersects(Rectangle a, Rectangle b)</code> sans utiliser <code>Rectangle.Intersects</code>, puis compare avec l’implémentation de MonoGame.',
      hint: 'Deux rectangles se chevauchent si a.Left < b.Right, a.Right > b.Left, a.Top < b.Bottom et a.Bottom > b.Top.',
      solution: `public static bool Intersects(Rectangle a, Rectangle b)
{
    return a.Left < b.Right
        && a.Right > b.Left
        && a.Top < b.Bottom
        && a.Bottom > b.Top;
}`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 12 officiel — Collision Detection',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/12_collision_detection/index.html',
    },
  ],
};

export default lesson;
