import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'atlas',
  chapter: 7,
  module: 'fondations',
  title: 'Atlas de textures et TextureRegion',
  navTitle: 'Atlas de textures',
  description:
    'Réduis les changements de texture et organise tes images : construis un atlas, une classe TextureRegion et un chargeur XML réutilisable.',
  duration: 35,
  objectives: [
    'Expliquer ce qu’est un texture swap et pourquoi il coûte cher',
    'Décrire un atlas de textures et ses régions',
    'Lire une définition d’atlas depuis un fichier XML',
    'Dessiner une région avec TextureRegion',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Chaque fois que <code>SpriteBatch.Draw</code> change de texture, le GPU doit délier la texture courante et en lier une nouvelle : c’est un <strong>texture swap</strong>. Un swap isolé est négligeable ; des centaines par frame deviennent un vrai problème.',
    },
    {
      t: 'p',
      html: 'La solution classique est l’<strong>atlas de textures</strong> : une seule grande image qui contient plusieurs sprites. On dessine une sous-zone grâce à <code>sourceRectangle</code>. Plus de swap entre le slime et la chauve-souris, moins de mémoire, un seul asset à gérer.',
    },
    {
      t: 'image',
      src: '/images/atlas.png',
      alt: 'Atlas de textures contenant les sprites du slime et de la chauve-souris',
      caption:
        'L’atlas du tutoriel : slime et chauve-souris dans une seule texture de 64 × 64 pixels (les zones utiles occupent 60 × 40 pixels).',
      wide: false,
    },
    {
      t: 'image',
      src: '/images/pong-atlas.png',
      alt: 'Exemple d’atlas Pong avec la raquette et la balle',
      caption: 'Un atlas Pong : deux sprites, une seule texture. Image : tutoriel officiel.',
    },
    {
      t: 'image',
      src: '/images/atlas-de-textures.svg',
      alt: 'Schéma animé d’un atlas de textures : une seule texture contient trois frames de slime et trois frames de chauve-souris ; un rectangle source sélectionne chaque frame et le GPU ne change pas de texture entre les sprites.',
      caption:
        'Un atlas, plusieurs sprites : le rectangle source choisit la région à dessiner. Schéma original MonoQuest. <a href="/images/atlas-de-textures.svg" target="_blank" rel="noreferrer">Ouvrir le schéma en grand</a>.',
      wide: true,
    },
    { t: 'h2', text: 'Ajouter l’atlas au projet' },
    {
      t: 'p',
      html: 'L’atlas et sa définition XML sont deux fichiers distincts. L’image doit être <strong>compilée</strong> par le pipeline ; le XML doit seulement être <strong>copié</strong> à côté, car le jeu le lit directement avec <code>TitleContainer.OpenStream</code> et <code>XDocument.Load</code>.',
    },
    {
      t: 'steps',
      items: [
        {
          title: 'Télécharger l’atlas',
          html: 'Enregistre l’image de ce chapitre (<a href="/images/atlas.png" target="_blank" rel="noreferrer">atlas.png</a>, 64 × 64 px) sous <code>Content/images/atlas.png</code>.',
        },
        {
          title: 'L’ajouter au Content.mgcb',
          html: 'Dans l’éditeur MGCB, clic droit sur le dossier <code>images</code> → <em>Add → Existing Item…</em>, choisis <code>atlas.png</code> et réponds <em>Copy the file to the directory</em>. Laisse l’action <em>Build</em> : le pipeline produit <code>images/atlas.xnb</code>.',
        },
        {
          title: 'Créer la définition XML',
          html: 'Dans <code>Content/images</code>, crée <code>atlas-definition.xml</code> avec <em>Add → New Item… → XML Content</em> (ou crée le fichier dans VS Code) et colle le XML ci-dessous. Dans l’éditeur MGCB, sélectionne ce fichier et règle <em>Build Action</em> sur <em>Copy</em> (et non <em>Build</em>) : le XML sera copié tel quel dans le dossier de sortie.',
        },
        {
          title: 'Enregistrer',
          html: 'Sauvegarde le projet de contenu (<kbd>Ctrl</kbd>+<kbd>S</kbd>). Le fichier <code>Content.mgcb</code> doit alors contenir <code>/build:images/atlas.png</code> et <code>/copy:images/atlas-definition.xml</code>.',
        },
      ],
    },
    { t: 'h2', text: 'Décrire les régions en XML' },
    {
      t: 'p',
      html: 'Le tutoriel stocke la description de l’atlas dans un fichier XML, chargé au démarrage. Chaque région a un nom et un rectangle source. Les animations seront ajoutées dans le chapitre suivant.',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/images/atlas-definition.xml',
      code: `<?xml version="1.0" encoding="utf-8"?>
<TextureAtlas>
    <Texture>images/atlas</Texture>
    <Regions>
        <Region name="slime" x="0" y="0" width="20" height="20" />
        <Region name="bat" x="20" y="0" width="20" height="20" />
    </Regions>
</TextureAtlas>`,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi du XML ?',
      html: 'Ce format est lisible, éditable à la main et facile à parser avec <code>System.Xml.Linq</code>. Il sépare les données de niveau de la logique du jeu. Pour un gros projet, un éditeur d’atlas génère ce fichier automatiquement.',
    },
    { t: 'h2', text: 'La classe TextureRegion' },
    {
      t: 'p',
      html: 'Une région, c’est une texture + un rectangle source + des méthodes de dessin pratiques. Ajoute <code>TextureRegion.cs</code> dans le dossier <code>Graphics</code> de <code>MonoGameLibrary</code>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/TextureRegion.cs',
      code: code.textureRegion,
    },
    {
      t: 'p',
      html: 'Les propriétés <code>Width</code> et <code>Height</code> sont calculées depuis <code>SourceRectangle</code>. Les trois surcharges de <code>Draw</code> fournissent des valeurs par défaut, puis délèguent toutes à l’appel complet de <code>SpriteBatch.Draw</code>. C’est un bon exemple de surcharge utilitaire : simple par défaut, précis si besoin.',
    },
    { t: 'h2', text: 'La classe TextureAtlas' },
    {
      t: 'p',
      html: 'Le chargeur lit le XML, charge la texture une seule fois, puis construit un dictionnaire de régions. Il expose <code>GetRegion(name)</code> ; les sprites et les animations seront ajoutés à cette classe au chapitre suivant. Ajoute <code>TextureAtlas.cs</code> dans le dossier <code>Graphics</code> de <code>MonoGameLibrary</code>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/TextureAtlas.cs',
      code: code.textureAtlas,
    },
    {
      t: 'p',
      html: 'Dans le jeu, l’utilisation devient très courte :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — extrait',
      code: `private TextureRegion _slime;
private TextureRegion _bat;

protected override void LoadContent()
{
    TextureAtlas atlas = TextureAtlas.FromFile(Content, "images/atlas-definition.xml");
    _slime = atlas.GetRegion("slime");
    _bat = atlas.GetRegion("bat");
}

protected override void Draw(GameTime gameTime)
{
    GraphicsDevice.Clear(Color.CornflowerBlue);
    SpriteBatch.Begin(samplerState: SamplerState.PointClamp);

    _slime.Draw(SpriteBatch, Vector2.Zero, Color.White, 0.0f, Vector2.One, 4.0f, SpriteEffects.None, 0.0f);
    _bat.Draw(SpriteBatch, new Vector2(_slime.Width * 4.0f + 10, 0), Color.White, 0.0f, Vector2.One, 4.0f, SpriteEffects.None, 1.0f);

    SpriteBatch.End();
    base.Draw(gameTime);
}`,
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'L’atlas ne fait pas tout',
      html: 'Un atlas réduit les swaps, mais si tes sprites viennent de plusieurs atlas, tu retrouveras le problème. Regroupe les éléments dessinés ensemble (personnage, ennemis, tuiles) dans une même texture.',
    },
  ],
  quiz: [
    {
      question: 'Qu’est-ce qu’un texture swap ?',
      options: [
        'Un échange de fichiers entre deux dossiers',
        'Le remplacement de la texture liée au GPU lors d’un draw',
        'Une compression de texture',
        'Un changement de résolution',
      ],
      correct: 1,
      explanation:
        'Le GPU doit délier une texture et en lier une autre. Répété des centaines de fois par frame, cela coûte cher.',
    },
    {
      question: 'Quel est l’avantage principal d’un atlas ?',
      options: [
        'Il augmente la résolution',
        'Il réduit les swaps et simplifie la gestion des assets',
        'Il remplace le Content Pipeline',
        'Il supprime le besoin de SpriteBatch',
      ],
      correct: 1,
      explanation:
        'Une seule texture est liée pour plusieurs sprites, ce qui réduit les changements d’état et la mémoire.',
    },
    {
      question: 'Que contient une TextureRegion ?',
      options: [
        'Une texture et un rectangle source',
        'Uniquement une position',
        'Une animation complète',
        'Un fichier XML',
      ],
      correct: 0,
      explanation: 'TextureRegion encapsule la texture et la zone à dessiner, plus des méthodes de dessin.',
    },
    {
      question: 'Pourquoi le chemin de texture dans le XML est-il « images/atlas » ?',
      options: [
        'Parce que c’est un chemin relatif au dossier Content, sans extension',
        'Parce que le XML ne supporte pas les extensions',
        'Parce que le fichier est dans le dossier du projet',
        'Parce que MonoGame ajoute automatiquement .png',
      ],
      correct: 0,
      explanation: 'Le ContentManager résout les chemins relativement à Content et ajoute l’extension compilée .xnb.',
    },
  ],
  exercises: [
    {
      title: 'Ajouter une région',
      level: 'Facile',
      prompt:
        'Ajoute une région <code>slime-alt</code> dans le XML qui pointe vers la seconde frame du slime (x=0, y=20, 20×20), puis dessine-la à côté de la première.',
      hint: 'Une ligne XML suffit ; récupère ensuite la région avec GetRegion.',
      solution: `<Region name="slime-alt" x="0" y="20" width="20" height="20" />

// C# :
TextureRegion slimeAlt = atlas.GetRegion("slime-alt");
slimeAlt.Draw(SpriteBatch, new Vector2(100, 0), Color.White);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Calculer une région',
      level: 'Intermédiaire',
      prompt:
        'Tu as une grille de 4 colonnes et 3 lignes de tuiles de 32 × 32 pixels. Écris une fonction qui retourne le rectangle source de la tuile (colonne, ligne).',
      hint: 'x = colonne × largeur, y = ligne × hauteur.',
      solution: `public static Rectangle GetTileRegion(int column, int row, int tileSize = 32)
{
    return new Rectangle(column * tileSize, row * tileSize, tileSize, tileSize);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Mesurer l’intérêt',
      level: 'Défi',
      prompt:
        'Tu dessines 1 000 sprites alternant entre 5 textures séparées. Combien de texture swaps au maximum ? Combien avec un atlas unique ? Explique la différence.',
      hint: 'Un swap a lieu quand la texture change par rapport au draw précédent.',
      solution:
        'Sans atlas, l’alternance peut provoquer jusqu’à 999 swaps (presque un par draw). Avec un atlas unique, il y a un seul liage de texture pour tout le lot, donc zéro swap entre les sprites. C’est pour cela que l’ordre de dessin et le regroupement des assets comptent.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 07 officiel — Optimizing Texture Rendering',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/07_optimizing_texture_rendering/index.html',
    },
  ],
};

export default lesson;
