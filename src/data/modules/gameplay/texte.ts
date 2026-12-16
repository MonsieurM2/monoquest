import type { Lesson } from '../../types';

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
      t: 'p',
      html: 'Dans le MGCB Editor, ajoute un dossier <code>fonts</code>, puis <em>Add → New File…</em> et choisis <strong>SpriteFont Description</strong>. Nomme-le <code>04B_30.spritefont</code> et place le fichier <code>04B_30.ttf</code> à côté.',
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
      html: 'La plage 32–126 couvre l’ASCII imprimable. Si tu affiches des accents français, ajoute les plages Unicode nécessaires (par exemple 160–255) ou une région par caractère. Sans cela, les lettres accentuées seront remplacées par un caractère manquant.',
    },
    {
      t: 'p',
      html: 'Le pipeline génère une texture et un fichier <code>.xnb</code>. Pour un rendu pixel art net, désactive le lissage dans les propriétés de la police ou utilise <code>SamplerState.PointClamp</code> au dessin.',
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
    { t: 'h2', text: 'Un titre en deux polices' },
    {
      t: 'p',
      html: 'Le tutoriel crée deux descriptions : <code>04B_30.spritefont</code> pour le texte courant et <code>04B_30_5x.spritefont</code> pour le titre, avec une taille cinq fois plus grande. Deux assets, deux styles, un seul rendu SpriteBatch.',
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
      solution: `// Une texture blanche 1×1, créée une fois dans LoadContent.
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
