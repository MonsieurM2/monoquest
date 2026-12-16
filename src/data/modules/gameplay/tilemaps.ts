import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'tilemaps',
  chapter: 12,
  module: 'gameplay',
  title: 'Construire un donjon en tilemaps',
  navTitle: 'Les tilemaps',
  description:
    'Assemble un niveau à partir d’un tileset et d’une grille d’indices, puis dessine-le en une seule passe.',
  duration: 40,
  objectives: [
    'Distinguer tileset et tilemap',
    'Découper un tileset en régions',
    'Charger une carte depuis un fichier XML',
    'Dessiner et faire évoluer une grille de tuiles',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un donjon n’est pas une immense image : c’est une grille. Chaque case contient un indice qui pointe vers une tuile d’un <strong>tileset</strong>. La <strong>tilemap</strong> ne stocke que des entiers, ce qui rend les niveaux petits, modifiables et faciles à générer.',
    },
    {
      t: 'table',
      head: ['Élément', 'Rôle'],
      rows: [
        ['Tileset', 'Une image découpée en tuiles de taille fixe (sol, mur, coin…)'],
        ['Tilemap', 'Une grille d’indices qui dit quelle tuile afficher à chaque case'],
        ['Index 0', 'Souvent une tuile vide ou le coin supérieur gauche du tileset'],
      ],
    },
    {
      t: 'image',
      src: '/images/tileset-to-tilemap-example.png',
      alt: 'Passage d’un tileset à une tilemap dans MonoGame',
      caption: 'Le tileset fournit les tuiles, la tilemap les place. Image : tutoriel officiel.',
      wide: true,
    },
    { t: 'h2', text: 'La classe Tileset' },
    {
      t: 'p',
      html: 'Le tileset prend une région de texture (par exemple une zone de l’atlas) et la découpe en une grille de tuiles. Il expose un index par colonne/ligne et des méthodes <code>GetTile</code>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/Tileset.cs',
      code: code.tileset,
    },
    { t: 'h2', text: 'La classe Tilemap' },
    {
      t: 'p',
      html: 'La tilemap stocke un tableau d’entiers de taille <code>Columns × Rows</code>. <code>SetTile</code> écrit un indice, <code>GetTile</code> renvoie la région correspondante, et <code>Draw</code> parcourt la grille.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Tilemap.cs — extraits essentiels',
      code: `public class Tilemap
{
    private readonly Tileset _tileset;
    private readonly int[] _tiles;

    public int Rows { get; }
    public int Columns { get; }
    public Vector2 Scale { get; set; } = Vector2.One;

    public float TileWidth => _tileset.TileWidth * Scale.X;
    public float TileHeight => _tileset.TileHeight * Scale.Y;

    public void SetTile(int column, int row, int tilesetID)
    {
        _tiles[ row * Columns + column ] = tilesetID;
    }

    public TextureRegion GetTile(int column, int row)
    {
        return _tileset.GetTile(_tiles[ row * Columns + column ]);
    }

    public void Draw(SpriteBatch spriteBatch)
    {
        for (int i = 0; i < _tiles.Length; i++)
        {
            int x = i % Columns;
            int y = i / Columns;
            Vector2 position = new Vector2(x * TileWidth, y * TileHeight);
            GetTile(x, y).Draw(spriteBatch, position, Color.White, 0f, Vector2.Zero, Scale, SpriteEffects.None, 1f);
        }
    }
}`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Index row-major',
      html: 'L’indice d’une case vaut <code>row * Columns + column</code>. C’est la convention des tableaux 2D aplatis, utilisée par la carte XML et par le dessin. Une erreur d’un facteur <code>Columns</code> décale toute la carte : vérifie cette formule en premier.',
    },
    { t: 'h2', text: 'Décrire la carte en XML' },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/images/tilemap-definition.xml',
      code: `<Tilemap>
    <Tileset region="0 40 80 80" tileWidth="20" tileHeight="20">images/atlas</Tileset>
    <Tiles>
        00 01 02 01 02 01 02 01 02 01 02 01 02 01 02 03
        04 05 05 06 05 05 06 05 05 06 05 05 06 05 05 07
        08 09 09 09 09 09 09 09 09 09 09 09 09 09 09 11
        04 09 09 09 09 09 09 09 10 09 09 09 09 10 09 07
        08 09 10 09 09 09 09 09 09 09 09 09 09 09 09 11
        04 09 09 09 09 09 09 09 09 09 09 09 09 09 09 07
        08 10 09 09 09 09 09 09 09 09 10 09 09 09 09 11
        04 09 09 09 09 09 10 09 09 09 09 09 09 09 09 07
        12 13 14 13 14 13 14 13 14 13 14 13 14 13 14 15
    </Tiles>
</Tilemap>`,
    },
    {
      t: 'p',
      html: 'La tuile 0 est le coin supérieur gauche du tileset, 1 la suivante sur la ligne, etc. Le nombre de lignes et de colonnes est déduit du contenu. Les valeurs sont en hexadécimal ou en décimal selon le parseur ; ici, les indices vont de 00 à 15, donc un tileset de 4 × 4 tuiles.',
    },
    { t: 'h2', text: 'Charger et dessiner la carte' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — extrait',
      code: `private Tilemap _tilemap;

protected override void LoadContent()
{
    _tilemap = Tilemap.FromFile(Content, "images/tilemap-definition.xml");
    _tilemap.Scale = new Vector2(4f, 4f);
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);
    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);
    _tilemap.Draw(SpriteBatch);
    _slime.Draw(SpriteBatch, _slimePosition);
    _bat.Draw(SpriteBatch, _batPosition);
    SpriteBatch.End();
    base.Draw(gameTime);
}`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Collisions avec les murs',
      html: 'Le tutoriel garde la carte purement visuelle et utilise une arène rectangulaire. Pour des murs solides, tu peux tester la tuile sous le sprite avec <code>GetTile(column, row)</code> et bloquer le déplacement. Commence simple : un niveau rectangulaire suffit pour apprendre.',
    },
    {
      t: 'p',
      html: 'Le donjon est en place. Il manque le son, le texte et l’organisation en scènes pour transformer cette démo en jeu.',
    },
  ],
  quiz: [
    {
      question: 'Quelle est la différence entre un tileset et une tilemap ?',
      options: [
        'Le tileset contient les tuiles, la tilemap les place sur une grille',
        'La tilemap contient les images, le tileset les indices',
        'Les deux sont identiques',
        'Le tileset gère les collisions, la tilemap les animations',
      ],
      correct: 0,
      explanation: 'Le tileset est la planche de tuiles. La tilemap est la grille d’indices qui compose le niveau.',
    },
    {
      question: 'Comment calcule-t-on l’indice d’une case (column, row) ?',
      options: ['column + row', 'row * Columns + column', 'column * Rows + row', 'row + Columns'],
      correct: 1,
      explanation: 'C’est la formule row-major d’un tableau 2D aplati : chaque ligne avance de Columns cases.',
    },
    {
      question: 'Que stocke principalement une tilemap ?',
      options: [
        'Des textures complètes',
        'Des indices de tuiles',
        'Des fichiers audio',
        'Des collisions pixel-perfect',
      ],
      correct: 1,
      explanation:
        'Un tableau d’entiers par case. Les textures restent dans le tileset, partagées par toutes les tuiles.',
    },
    {
      question: 'Pourquoi régler Tilemap.Scale plutôt que la taille de chaque tuile ?',
      options: [
        'Pour changer la résolution de la fenêtre',
        'Pour agrandir toute la carte d’un facteur sans dupliquer les assets',
        'Pour accélérer le chargement',
        'Pour activer les collisions',
      ],
      correct: 1,
      explanation:
        'Scale multiplie la taille de dessin et les distances entre cases. Le tileset source reste en petite résolution, ce qui économise de la mémoire.',
    },
  ],
  exercises: [
    {
      title: 'Changer une tuile',
      level: 'Facile',
      prompt:
        'Après avoir chargé la tilemap, remplace la tuile centrale par une autre tuile du tileset (par exemple l’indice 10).',
      hint: 'SetTile prend (column, row, tilesetID).',
      solution: `_tilemap.SetTile(_tilemap.Columns / 2, _tilemap.Rows / 2, 10);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Générer un sol',
      level: 'Intermédiaire',
      prompt:
        'Écris une boucle qui remplit toute la carte avec la tuile 9, puis place des murs (tuile 4) sur la première et la dernière colonne.',
      hint: 'Deux boucles imbriquées, puis deux boucles pour les colonnes de bord.',
      solution: `for (int row = 0; row < _tilemap.Rows; row++)
{
    for (int column = 0; column < _tilemap.Columns; column++)
    {
        _tilemap.SetTile(column, row, 9);
    }
}

for (int row = 0; row < _tilemap.Rows; row++)
{
    _tilemap.SetTile(0, row, 4);
    _tilemap.SetTile(_tilemap.Columns - 1, row, 4);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Collision avec les murs',
      level: 'Défi',
      prompt:
        'Décris un algorithme pour empêcher le slime de traverser une tuile solide, en utilisant GetTile et la position du sprite. Quelles cases faut-il tester ?',
      hint: 'Teste les quatre coins du rectangle du sprite, ou la case sous chaque coin après le déplacement.',
      solution:
        'On calcule la boîte du sprite après déplacement, puis on convertit ses quatre coins en coordonnées de tuiles : column = x / TileWidth, row = y / TileHeight. Si l’une des cases contient une tuile solide, on annule le déplacement sur l’axe concerné (ou on repousse le sprite au bord de la tuile). Tester les coins suffit pour des tuiles alignées sur la grille ; pour un sprite plus large qu’une tuile, il faut aussi tester les cases intermédiaires sur chaque bord.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 13 officiel — Working with Tilemaps',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/13_working_with_tilemaps/index.html',
    },
  ],
};

export default lesson;
