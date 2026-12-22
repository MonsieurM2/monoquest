import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'textures',
  chapter: 6,
  module: 'fondations',
  title: 'Afficher et transformer des textures',
  navTitle: 'Afficher des textures',
  description:
    'Position, rotation, origine, échelle, miroir, teinte, transparence et découpe : maîtrise les neuf paramètres de SpriteBatch.Draw.',
  duration: 30,
  objectives: [
    'Dessiner une texture avec SpriteBatch',
    'Comprendre l’origine et la rotation en radians',
    'Appliquer une échelle, une teinte et un effet miroir',
    'Découper une zone avec sourceRectangle',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Dans le chapitre précédent, tu as affiché un logo à une position fixe. <code>SpriteBatch.Draw</code> accepte bien plus de paramètres : de quoi faire pivoter, redimensionner, retourner, teinter ou découper un sprite sans modifier l’image source.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'La surcharge complète de SpriteBatch.Draw',
      code: `SpriteBatch.Draw(
    texture,             // Texture2D
    position,            // Vector2 : position à l'écran
    sourceRectangle,     // Rectangle? : zone de la texture (null = tout)
    color,               // Color : teinte et transparence
    rotation,            // float : angle en radians
    origin,              // Vector2 : pivot local
    scale,               // Vector2 ou float
    effects,             // SpriteEffects.None / FlipHorizontally / FlipVertically
    layerDepth           // float : profondeur (avec FrontToBack, une valeur plus haute passe devant)
);`,
    },
    { t: 'h2', text: 'La rotation et l’origine' },
    {
      t: 'p',
      html: 'La rotation est exprimée en <strong>radians</strong>, pas en degrés. Utilise <code>MathHelper.ToRadians(45)</code> pour rester lisible. L’<code>origin</code> est le point autour duquel le sprite tourne et se redimensionne ; il est exprimé dans les coordonnées locales de la texture.',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `// Tourner autour du centre du sprite.
Vector2 origin = new Vector2(_logo.Width / 2f, _logo.Height / 2f);

SpriteBatch.Draw(
    _logo,
    new Vector2(640, 360),
    null,
    Color.White,
    MathHelper.ToRadians(45),
    origin,
    1f,
    SpriteEffects.None,
    0f
);`,
    },
    {
      t: 'p',
      html: 'Avec <code>origin = Vector2.Zero</code>, la rotation se fait autour du coin supérieur gauche et le sprite semble se déplacer. Avec l’origine au centre, il tourne sur lui-même. C’est l’erreur numéro un des débutants en 2D.',
    },
    {
      t: 'gallery',
      items: [
        {
          src: '/images/logo-rotated-centered.png',
          alt: 'Logo MonoGame tourné autour de son centre',
          caption: 'Origine au centre : rotation propre.',
        },
        {
          src: '/images/logo-texture-regions.png',
          alt: 'Découpage du logo MonoGame en régions',
          caption: 'Découpage avec sourceRectangle.',
        },
      ],
    },
    { t: 'h2', text: 'Échelle, miroir et profondeur' },
    {
      t: 'list',
      items: [
        '<strong>Échelle</strong> : <code>1f</code> = taille originale, <code>2f</code> = deux fois plus grand. Un <code>Vector2</code> permet d’étirer horizontalement et verticalement différemment.',
        '<strong>Miroir</strong> : <code>SpriteEffects.FlipHorizontally</code> ou <code>FlipVertically</code>. Les deux se combinent avec l’opérateur <code>|</code>.',
        '<strong>Profondeur</strong> : <code>layerDepth</code> n’a d’effet qu’avec <code>SpriteSortMode.FrontToBack</code> ou <code>BackToFront</code> dans <code>Begin</code>. Avec <code>FrontToBack</code>, une valeur plus haute est dessinée devant ; avec <code>BackToFront</code>, c’est l’inverse. Sans mode de tri, l’ordre des appels décide.',
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Combiner les transformations',
      code: `SpriteBatch.Begin(
    sortMode: SpriteSortMode.FrontToBack,
    samplerState: SamplerState.PointClamp
);

// Grand, retourné horizontalement, teinté en vert, au premier plan.
SpriteBatch.Draw(
    _logo,
    new Vector2(200, 300),
    null,
    Color.LightGreen,
    0f,
    Vector2.Zero,
    new Vector2(2f, 2f),
    SpriteEffects.FlipHorizontally,
    0.1f
);

SpriteBatch.End();`,
    },
    { t: 'h2', text: 'Teinte et transparence' },
    {
      t: 'p',
      html: 'Le paramètre <code>color</code> multiplie chaque canal de la texture. <code>Color.White</code> ne change rien ; <code>Color.Red</code> ne garde que le canal rouge ; <code>Color.White * 0.5f</code> rend le sprite à moitié transparent. Attention : la multiplication assombrit aussi les zones déjà sombres.',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `// 50 % de transparence
Color halfTransparent = Color.White * 0.5f;

// Teinte verte
SpriteBatch.Draw(_logo, new Vector2(100, 100), Color.LightGreen);

// Fondu d’opaque à transparent, répété chaque seconde
float alpha = 1.0f - (float)gameTime.TotalGameTime.TotalSeconds % 1.0f;
SpriteBatch.Draw(_logo, new Vector2(100, 300), Color.White * alpha);`,
    },
    { t: 'h2', text: 'Découper une zone de la texture' },
    {
      t: 'p',
      html: 'Le <code>sourceRectangle</code> sélectionne une sous-zone de la texture. C’est la base des atlas et des animations : une seule image contient plusieurs sprites, et on dessine la région voulue. Le code ci-dessous reproduit l’exemple du tutoriel avec l’icône et le texte du logo, dessinés séparément depuis le même fichier.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Deux régions d’une même texture',
      code: `Rectangle iconRegion = new Rectangle(0, 0, 128, 128);
Rectangle wordmarkRegion = new Rectangle(150, 34, 458, 58);

SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

SpriteBatch.Draw(
    _logo,
    new Vector2(640, 280),
    iconRegion,
    Color.White,
    0f,
    new Vector2(iconRegion.Width / 2f, iconRegion.Height / 2f),
    1f,
    SpriteEffects.None,
    0f
);

SpriteBatch.Draw(
    _logo,
    new Vector2(640, 400),
    wordmarkRegion,
    Color.White,
    0f,
    new Vector2(wordmarkRegion.Width / 2f, wordmarkRegion.Height / 2f),
    1f,
    SpriteEffects.None,
    0f
);

SpriteBatch.End();`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Pixel art : PointClamp',
      html: 'Avec <code>SamplerState.LinearClamp</code>, les pixels sont interpolés et le pixel art devient flou. Utilise <code>SamplerState.PointClamp</code> pour un rendu net quand tu agrandis une texture.',
    },
    {
      t: 'p',
      html: 'Tu sais maintenant dessiner et transformer une texture. Mais gérer des dizaines de fichiers séparés provoque des changements de texture coûteux. Le prochain chapitre introduit l’atlas de textures.',
    },
  ],
  quiz: [
    {
      question: 'En quelles unités la rotation est-elle exprimée dans SpriteBatch.Draw ?',
      options: ['En degrés', 'En radians', 'En pixels', 'En pourcentage'],
      correct: 1,
      explanation: 'MonoGame attend des radians. MathHelper.ToRadians(degrees) effectue la conversion.',
    },
    {
      question: 'À quoi sert le paramètre origin ?',
      options: [
        'À positionner le sprite à l’écran',
        'À définir le point de pivot pour la rotation et l’échelle',
        'À choisir la zone de texture',
        'À définir la transparence',
      ],
      correct: 1,
      explanation:
        'Origin est le pivot local. Le placer au centre fait tourner le sprite sur lui-même ; le laisser à zéro fait tourner autour du coin supérieur gauche.',
    },
    {
      question: 'Quel effet produit Color.White * 0.5f ?',
      options: [
        'Un sprite deux fois plus grand',
        'Un sprite à moitié transparent',
        'Un sprite noir',
        'Un sprite retourné',
      ],
      correct: 1,
      explanation: 'La composante alpha est réduite à 50 %. La texture est dessinée à demi-transparence.',
    },
    {
      question: 'Quand layerDepth influence-t-il l’ordre de dessin ?',
      options: [
        'Toujours',
        'Avec SpriteSortMode.FrontToBack ou BackToFront',
        'Uniquement avec PointClamp',
        'Uniquement pour les textures supérieures à 128 px',
      ],
      correct: 1,
      explanation:
        'Sans mode de tri, les sprites sont dessinés dans l’ordre des appels. Le layerDepth n’est pris en compte qu’avec un SpriteSortMode adapté.',
    },
    {
      question: 'Que fait sourceRectangle ?',
      options: [
        'Il déplace le sprite',
        'Il sélectionne une sous-zone de la texture à dessiner',
        'Il applique une rotation',
        'Il crée une copie de la texture',
      ],
      correct: 1,
      explanation:
        'SourceRectangle limite le dessin à un rectangle de la texture. C’est le mécanisme utilisé par les atlas et les animations.',
    },
  ],
  exercises: [
    {
      title: 'Faire tourner le logo',
      level: 'Facile',
      prompt:
        'Fais tourner le logo de 30° autour de son centre, puis de 90°. Compare avec une origine à <code>Vector2.Zero</code>.',
      hint: 'MathHelper.ToRadians convertit les degrés. L’origine se calcule à partir de la taille de la texture.',
      solution: `Vector2 origin = new Vector2(_logo.Width / 2f, _logo.Height / 2f);

SpriteBatch.Draw(
    _logo,
    new Vector2(640, 360),
    null,
    Color.White,
    MathHelper.ToRadians(30),
    origin,
    1f,
    SpriteEffects.None,
    0f
);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Un miroir qui pulse',
      level: 'Intermédiaire',
      prompt:
        'Dessine le logo retourné horizontalement, avec une échelle qui oscille entre 0,8 et 1,2 en utilisant le temps de jeu.',
      hint: 'System.Math.Sin(gameTime.TotalGameTime.TotalSeconds) oscille entre -1 et 1. 1 + 0,2 × sin donne donc une échelle entre 0,8 et 1,2. Game1.cs n’a pas de using System : écris System.Math.Sin (ou ajoute using System;).',
      solution: `float pulse = 1.0f + 0.2f * (float)System.Math.Sin(gameTime.TotalGameTime.TotalSeconds);

SpriteBatch.Draw(
    _logo,
    new Vector2(640, 360),
    null,
    Color.White,
    0f,
    new Vector2(_logo.Width / 2f, _logo.Height / 2f),
    pulse,
    SpriteEffects.FlipHorizontally,
    0f
);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Un fondu au démarrage',
      level: 'Défi',
      prompt:
        'Fais apparaître le logo progressivement pendant les deux premières secondes du jeu, puis maintiens-le opaque.',
      hint: 'TotalGameTime.TotalSeconds divisé par 2, limité à 1 avec MathHelper.Clamp.',
      solution: `float alpha = MathHelper.Clamp((float)gameTime.TotalGameTime.TotalSeconds / 2f, 0f, 1f);
SpriteBatch.Draw(_logo, new Vector2(100, 100), Color.White * alpha);`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 06 officiel — Working with Textures',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/06_working_with_textures/index.html',
    },
    {
      label: 'Référence SpriteBatch.Draw',
      url: 'https://docs.monogame.net/api/Microsoft.Xna.Framework.Graphics.SpriteBatch.html',
    },
  ],
};

export default lesson;
