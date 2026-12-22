import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'texte',
  chapter: 14,
  module: 'gameplay',
  title: 'Afficher du texte avec SpriteFont',
  navTitle: 'Le texte et les polices',
  description:
    'Crée une police bitmap, charge-la et dessine un score, un titre et des instructions parfaitement alignés.',
  duration: 30,
  objectives: [
    'Créer et configurer un fichier .spritefont',
    'Charger une SpriteFont avec le Content Pipeline',
    'Dessiner et mesurer du texte',
    'Centrer et ombrer un texte',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un <code>SpriteFont</code> n’est pas une police vectorielle lue à l’exécution : c’est un atlas de glyphes généré par le Content Pipeline. Chaque caractère est une petite texture, avec ses métriques. Le rendu est rapide et identique sur toutes les plateformes.',
    },
    { t: 'h2', text: 'Créer la description de police' },
    {
      t: 'steps',
      items: [
        {
          title: 'Récupérer la police',
          html: 'Télécharge <a href="https://raw.githubusercontent.com/MonoGame/MonoGame.Samples/72b2024e752f9a8f19bb46f06a833c5c6cd9e218/Tutorials/learn-monogame-2d/src/16-Working-With-SpriteFonts/DungeonSlime/Content/fonts/04B_30.ttf" target="_blank" rel="noreferrer">04B_30.ttf</a> (police du tutoriel officiel) et place-le dans <code>Content/fonts/</code>.',
        },
        {
          title: 'Créer la description',
          html: 'Dans le MGCB Editor, ajoute un dossier <code>fonts</code>, fais un clic droit dessus, choisis <em>Add → New Item…</em> puis <strong>SpriteFont Description</strong>. Nomme le fichier <code>04B_30.spritefont</code>.',
        },
        {
          title: 'Régler la taille',
          html: 'Ouvre le fichier <code>.spritefont</code> dans ton éditeur de code et remplace son contenu par le XML ci-dessous (taille 17,5, plage ASCII 32–126).',
        },
      ],
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/fonts/04B_30.spritefont',
      code: `<?xml version="1.0" encoding="utf-8"?>
<XnaContent xmlns:Graphics="Microsoft.Xna.Framework.Content.Pipeline.Graphics">
  <Asset Type="Graphics:FontDescription">
    <FontName>04B_30.ttf</FontName>
    <Size>17.5</Size>
    <Spacing>0</Spacing>
    <UseKerning>true</UseKerning>
    <Style>Regular</Style>
    <CharacterRegions>
      <CharacterRegion>
        <Start>&#32;</Start>
        <End>&#126;</End>
      </CharacterRegion>
    </CharacterRegions>
  </Asset>
</XnaContent>`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Les CharacterRegions',
      html: 'La plage 32–126 couvre l’ASCII imprimable. Attention : le fichier <code>04B_30.ttf</code> ne contient que des glyphes ASCII (pas de <code>é</code>, <code>à</code> ou <code>ç</code>). Ajouter la plage 160–255 ne créera pas ces lettres. Pour afficher des accents français, il faut une police qui les contient (par exemple Roboto, utilisée par le tutoriel officiel) avec les plages 32–126 et 160–255.',
    },
    {
      t: 'p',
      html: 'Le pipeline génère une texture et un fichier <code>.xnb</code>. Le lissage ne se règle pas dans le fichier <code>.spritefont</code> : pour un rendu pixel art net, utilise <code>SamplerState.PointClamp</code> dans <code>SpriteBatch.Begin</code> au moment du dessin (les <code>.spritefont</code> ne proposent que <em>PremultiplyAlpha</em> et <em>TextureFormat</em>).',
    },
    { t: 'h2', text: 'Charger et dessiner' },
    {
      t: 'code',
      lang: 'csharp',
      code: `private SpriteFont _font;

protected override void LoadContent()
{
    _font = Content.Load<SpriteFont>("fonts/04B_30");
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);
    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    SpriteBatch.DrawString(_font, "SCORE: 001500", new Vector2(20, 20), Color.White);

    SpriteBatch.End();
    base.Draw(gameTime);
}`,
    },
    { t: 'h2', text: 'Mesurer, centrer, ombrer' },
    {
      t: 'code',
      lang: 'csharp',
      code: `Vector2 size = _font.MeasureString("Dungeon Slime");
Vector2 position = new Vector2(
    (GraphicsDevice.PresentationParameters.BackBufferWidth - size.X) / 2f,
    (GraphicsDevice.PresentationParameters.BackBufferHeight - size.Y) / 2f
);

// Ombre portée : même texte, décalé, en noir semi-transparent.
SpriteBatch.DrawString(_font, "Dungeon Slime", position + new Vector2(4, 4), Color.Black * 0.5f);
SpriteBatch.DrawString(_font, "Dungeon Slime", position, Color.White);`,
    },
    {
      t: 'p',
      html: 'Comme pour les textures, tu peux faire tourner, mettre à l’échelle et teinter un texte avec la surcharge complète de <code>DrawString</code>. L’origine fonctionne de la même façon : <code>size * 0.5f</code> pour tourner autour du centre.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Un texte net en pixel art',
      html: 'Utilise une taille de police alignée sur la grille de pixels (multiples de 8 ou de la taille native), et <code>PointClamp</code>. Un texte flou vient presque toujours d’un échantillonnage linéaire ou d’une taille non entière.',
    },
    { t: 'h2', text: 'Afficher le score dans Game1' },
    {
      t: 'p',
      html: 'Pour que le texte serve vraiment dans le jeu, ajoute la police, le score et son élément d’affichage à <code>Game1</code>, comme dans le chapitre 16 officiel. Le score augmente de 100 à chaque chauve-bat collectée, est positionné au bord gauche de la pièce et dessiné après les sprites.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs',
      code: code.game1_16,
    },
    {
      t: 'p',
      html: 'Les ajouts tiennent en quatre blocs : les champs <code>_font</code>, <code>_score</code>, <code>_scoreTextPosition</code> et <code>_scoreTextOrigin</code> ; le chargement <code>_font = Content.Load&lt;SpriteFont&gt;("fonts/04B_30")</code> dans <code>LoadContent</code> ; le calcul de la position et de l’origine dans <code>Initialize</code> ; puis <code>_score += 100</code> à la collecte et le <code>SpriteBatch.DrawString</code> dans <code>Draw</code>.',
    },
    { t: 'h2', text: 'Un titre en deux polices' },
    {
      t: 'p',
      html: 'Le tutoriel crée deux descriptions : <code>04B_30.spritefont</code> pour le texte courant et <code>04B_30_5x.spritefont</code> pour le grand titre de l’écran-titre (taille 87,5, soit cinq fois 17,5). Crée le second fichier dans le MGCB Editor (<em>Add → New Item… → SpriteFont Description</em>, nom <code>04B_30_5x.spritefont</code>) et remplace son contenu par le même XML avec <code>&lt;Size&gt;87.5&lt;/Size&gt;</code> et la même plage 32–126. Deux assets, deux styles, un seul rendu SpriteBatch.',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/fonts/04B_30_5x.spritefont',
      code: `<?xml version="1.0" encoding="utf-8"?>
<XnaContent xmlns:Graphics="Microsoft.Xna.Framework.Content.Pipeline.Graphics">
  <Asset Type="Graphics:FontDescription">
    <FontName>04B_30.ttf</FontName>
    <Size>87.5</Size>
    <Spacing>0</Spacing>
    <UseKerning>true</UseKerning>
    <Style>Regular</Style>
    <CharacterRegions>
      <CharacterRegion>
        <Start>&#32;</Start>
        <End>&#126;</End>
      </CharacterRegion>
    </CharacterRegions>
  </Asset>
</XnaContent>`,
    },
    {
      t: 'p',
      html: 'Tu peux maintenant afficher le score, les instructions et les menus. Le prochain chapitre organise tout cela en scènes, pour passer d’un écran-titre au jeu sans mélanger le code.',
    },
  ],
  quiz: [
    {
      question: 'Qu’est-ce qu’un SpriteFont dans MonoGame ?',
      options: [
        'Une police vectorielle chargée à l’exécution',
        'Un atlas de glyphes compilé par le Content Pipeline',
        'Un fichier audio',
        'Un type de texture 3D',
      ],
      correct: 1,
      explanation:
        'Le pipeline transforme la police et ses métriques en texture + données de rendu, optimisées pour SpriteBatch.',
    },
    {
      question: 'Que fait MeasureString ?',
      options: [
        'Il dessine le texte',
        'Il retourne la taille du texte en pixels',
        'Il charge la police',
        'Il centre automatiquement le texte',
      ],
      correct: 1,
      explanation:
        'MeasureString renvoie un Vector2 (largeur, hauteur) utilisé pour centrer, aligner ou dimensionner un élément.',
    },
    {
      question: 'Pourquoi ajouter des CharacterRegions ?',
      options: [
        'Pour définir quels caractères sont inclus dans la police compilée',
        'Pour choisir la couleur du texte',
        'Pour accélérer le rendu',
        'Pour activer les collisions',
      ],
      correct: 0,
      explanation:
        'Seuls les caractères des régions déclarées sont générés. Sans la plage accentuée, les lettres comme é ou à manquent.',
    },
    {
      question: 'Comment obtenir un texte net en pixel art ?',
      options: [
        'Utiliser LinearClamp et une taille quelconque',
        'Utiliser PointClamp et une taille alignée sur la grille',
        'Désactiver SpriteBatch',
        'Dessiner le texte en 3D',
      ],
      correct: 1,
      explanation:
        'PointClamp évite l’interpolation ; une taille entière et cohérente avec le pixel art conserve des glyphes nets.',
    },
  ],
  exercises: [
    {
      title: 'Afficher le score',
      level: 'Facile',
      prompt: 'Affiche le score courant en haut à gauche, avec un fond semi-transparent derrière le texte.',
      hint: 'Mesure le texte, dessine un Rectangle rempli avec une texture blanche 1×1 (ou un SpriteBatch.Draw d’une texture unie), puis le texte.',
      solution: `// Champs à ajouter dans la classe (Game1.cs ou GameScene.cs) :
private Texture2D _pixel;
private SpriteFont _font;
private int _score;

// Une texture blanche 1×1, créée une fois dans LoadContent.
// Dans Game1.cs, GraphicsDevice existe directement ; dans GameScene.cs, utilise Core.GraphicsDevice.
_pixel = new Texture2D(GraphicsDevice, 1, 1);
_pixel.SetData(new[] { Color.White });

Vector2 textSize = _font.MeasureString($"SCORE: {_score:000000}");
Rectangle background = new Rectangle(12, 12, (int)textSize.X + 16, (int)textSize.Y + 8);

SpriteBatch.Draw(_pixel, background, Color.Black * 0.5f);
SpriteBatch.DrawString(_font, $"SCORE: {_score:000000}", new Vector2(20, 16), Color.White);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Centrer le titre',
      level: 'Intermédiaire',
      prompt:
        'Centre le texte « DUNGEON SLIME » horizontalement et verticalement dans une fenêtre 1280 × 720, puis décale-le de 10 pixels vers le haut.',
      hint: 'MeasureString donne la taille ; la position est (largeur écran - taille) / 2.',
      solution: `Vector2 size = _font.MeasureString("DUNGEON SLIME");
Vector2 position = new Vector2((1280 - size.X) / 2f, (720 - size.Y) / 2f - 10f);
SpriteBatch.DrawString(_font, "DUNGEON SLIME", position, Color.White);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Effet de machine à écrire',
      level: 'Défi',
      prompt: 'Affiche le texte « PRESS ENTER » caractère par caractère, à raison d’un caractère toutes les 80 ms.',
      hint: 'Utilise une sous-chaîne dont la longueur dépend du temps écoulé.',
      solution: `string text = "PRESS ENTER";
int visible = Math.Min(text.Length, (int)(gameTime.TotalGameTime.TotalMilliseconds / 80));
SpriteBatch.DrawString(_font, text[..visible], position, Color.White);`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 16 officiel — Working with SpriteFonts',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/16_working_with_spritefonts/index.html',
    },
    {
      label: 'Documentation SpriteFont',
      url: 'https://docs.monogame.net/api/Microsoft.Xna.Framework.Graphics.SpriteFont.html',
    },
  ],
};

export default lesson;
