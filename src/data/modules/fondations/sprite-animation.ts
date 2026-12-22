import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'sprite-animation',
  chapter: 8,
  module: 'fondations',
  title: 'Sprite et AnimatedSprite',
  navTitle: 'Sprite et animation',
  description:
    'Encapsule texture, position, rotation et échelle dans une classe Sprite, puis ajoute des animations image par image avec AnimatedSprite.',
  duration: 40,
  objectives: [
    'Créer une classe Sprite réutilisable',
    'Comprendre les propriétés de rendu propres à chaque sprite',
    'Animer une suite de frames avec un délai',
    'Créer des sprites et animations depuis un atlas',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Jusqu’ici, tu dessinais des régions avec des paramètres éparpillés. Un sprite, c’est la même idée, mais regroupée : une région + une position + une couleur + une rotation + une origine + une échelle + des effets + une profondeur. Une seule classe, des dizaines d’instances.',
    },
    { t: 'h2', text: 'La classe Sprite' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/Sprite.cs',
      code: code.sprite,
    },
    {
      t: 'p',
      html: 'Les propriétés reprennent les paramètres de <code>SpriteBatch.Draw</code> avec les mêmes valeurs par défaut : <code>Color.White</code>, rotation 0, origine <code>Vector2.Zero</code>, échelle <code>Vector2.One</code>, aucun effet, profondeur 0. <code>Width</code> et <code>Height</code> tiennent compte de l’échelle, ce qui évite de recalculer à la main.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Pourquoi Width tient compte de l’échelle ?',
      html: 'Parce que <code>_region.Width * Scale.X</code> donne la taille réelle à l’écran. Cela simplifie le positionnement, les collisions et le centrage : on manipule une seule valeur, déjà mise à l’échelle.',
    },
    { t: 'h2', text: 'Animation : frames et délai' },
    {
      t: 'p',
      html: 'Une animation est une liste ordonnée de régions et un délai entre chaque frame. Le délai est un <code>TimeSpan</code>, ce qui permet de l’exprimer en millisecondes. Ajoute <code>Animation.cs</code> et <code>AnimatedSprite.cs</code> dans le dossier <code>Graphics</code> de <code>MonoGameLibrary</code>.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/Animation.cs',
      code: code.animation,
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/AnimatedSprite.cs',
      code: code.animatedSprite,
    },
    {
      t: 'p',
      html: '<code>AnimatedSprite</code> dérive de <code>Sprite</code> et remplace sa région à chaque frame. Le minuteur accumule le temps écoulé ; quand il dépasse le délai, on avance d’une frame et on reboucle à zéro. C’est une animation indépendante du framerate : elle utilise le <code>GameTime</code>, pas un compteur de frames.',
    },
    { t: 'h2', text: 'Définir les animations dans l’atlas' },
    {
      t: 'p',
      html: '<strong>Remplace</strong> le contenu de <code>Content/images/atlas-definition.xml</code> par ce XML (ne le complète pas) : les régions <code>slime</code> et <code>bat</code> du chapitre 7 disparaissent au profit des régions numérotées, et une section <code>&lt;Animations&gt;</code> est ajoutée.',
    },
    {
      t: 'code',
      lang: 'xml',
      title: 'Content/images/atlas-definition.xml — régions et animations',
      code: `<TextureAtlas>
    <Texture>images/atlas</Texture>
    <Regions>
        <Region name="slime-1" x="0"  y="0"  width="20" height="20" />
        <Region name="slime-2" x="0"  y="20" width="20" height="20" />
        <Region name="bat-1"   x="20" y="0"  width="20" height="20" />
        <Region name="bat-2"   x="20" y="20" width="20" height="20" />
        <Region name="bat-3"   x="40" y="0"  width="20" height="20" />
    </Regions>
    <Animations>
        <Animation name="slime-animation" delay="200">
            <Frame region="slime-1" />
            <Frame region="slime-2" />
        </Animation>
        <Animation name="bat-animation" delay="200">
            <Frame region="bat-1" />
            <Frame region="bat-2" />
            <Frame region="bat-1" />
            <Frame region="bat-3" />
        </Animation>
    </Animations>
</TextureAtlas>`,
    },
    {
      t: 'image',
      src: '/images/bat-animation-example.gif',
      alt: 'Animation de la chauve-souris du tutoriel MonoGame',
      caption: 'La chauve-souris : quatre frames, un délai de 200 ms. Image : tutoriel officiel.',
    },
    { t: 'h2', text: 'Mettre à jour TextureAtlas' },
    {
      t: 'p',
      html: 'La classe <code>TextureAtlas</code> doit maintenant lire la section <code>&lt;Animations&gt;</code> et savoir créer des sprites. Elle stocke les animations dans un dictionnaire (<code>AddAnimation</code>, <code>GetAnimation</code>, <code>RemoveAnimation</code>) et expose deux méthodes pratiques : <code>CreateSprite(name)</code> et <code>CreateAnimatedSprite(name)</code>.',
    },
    {
      t: 'p',
      html: '<strong>Remplace entièrement</strong> ta version du chapitre 7 par celle-ci :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Graphics/TextureAtlas.cs — version mise à jour',
      code: code.textureAtlas09,
    },
    { t: 'h2', text: 'Utiliser les classes dans le jeu' },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/Game1.cs — version du chapitre 8',
      code: code.game1_09,
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Un seul sprite, plusieurs instances',
      html: 'Une <code>AnimatedSprite</code> décrit comment dessiner <em>un</em> objet. Pour dix slimes, crée dix instances et partage la même <code>Animation</code> et les mêmes <code>TextureRegion</code> : les données de texture restent communes, l’état d’animation est propre à chaque instance.',
    },
    {
      t: 'p',
      html: 'Le slime et la chauve-souris s’animent maintenant. Dans le prochain chapitre, tu prends le contrôle : clavier, souris et manette.',
    },
  ],
  quiz: [
    {
      question: 'Que contient une Animation ?',
      options: [
        'Une liste de frames et un délai',
        'Une texture et une position',
        'Un SpriteBatch et un GraphicsDevice',
        'Un fichier XML uniquement',
      ],
      correct: 0,
      explanation:
        'Animation.Frames est la liste ordonnée des TextureRegion, Animation.Delay le temps entre deux frames.',
    },
    {
      question: 'Pourquoi AnimatedSprite utilise-t-il gameTime.ElapsedGameTime ?',
      options: [
        'Pour connaître la position de la souris',
        'Pour que l’animation avance en temps réel, indépendamment du framerate',
        'Pour limiter le jeu à 60 FPS',
        'Pour charger les textures',
      ],
      correct: 1,
      explanation:
        'Le temps écoulé permet de déclencher les frames à intervalle régulier, même si le nombre de frames par seconde varie.',
    },
    {
      question: 'Que fait la propriété Width d’un Sprite ?',
      options: [
        'Elle retourne la largeur de la région sans échelle',
        'Elle retourne la largeur de la région multipliée par l’échelle',
        'Elle retourne la largeur de la fenêtre',
        'Elle dessine le sprite',
      ],
      correct: 1,
      explanation:
        'Width vaut _region.Width * Scale.X. C’est la largeur réelle à l’écran, utile pour le positionnement et les collisions.',
    },
    {
      question: 'Comment partager une animation entre plusieurs ennemis ?',
      options: [
        'Créer une animation différente pour chaque ennemi',
        'Partager la même Animation et créer plusieurs AnimatedSprite',
        'Utiliser un seul sprite pour tous les ennemis',
        'Recharger l’atlas pour chaque ennemi',
      ],
      correct: 1,
      explanation:
        'L’Animation et les régions sont des données immuables partageables. Chaque AnimatedSprite conserve sa propre frame courante et son propre minuteur.',
    },
  ],
  exercises: [
    {
      title: 'Créer un sprite statique',
      level: 'Facile',
      prompt:
        'Charge la région <code>slime-1</code> depuis l’atlas, crée un <code>Sprite</code>, place-le au centre de l’écran et dessine-le à l’échelle 4.',
      hint: 'atlas.CreateSprite("slime-1") (atlas est l’instance retournée par TextureAtlas.FromFile) ou new Sprite(atlas.GetRegion("slime-1")).',
      solution: `Sprite slime = atlas.CreateSprite("slime-1");
slime.Scale = new Vector2(4f, 4f);
slime.Position = new Vector2(
    (GraphicsDevice.PresentationParameters.BackBufferWidth - slime.Width) / 2f,
    (GraphicsDevice.PresentationParameters.BackBufferHeight - slime.Height) / 2f
);

// Dans Draw :
SpriteBatch.Begin(samplerState: SamplerState.PointClamp);
slime.Draw(SpriteBatch);
SpriteBatch.End();`,
      solutionLang: 'csharp',
    },
    {
      title: 'Accélérer une animation',
      level: 'Intermédiaire',
      prompt: 'Modifie le délai de l’animation du slime pour qu’elle tourne deux fois plus vite, sans changer le XML.',
      hint: 'Animation.Delay est une propriété publique en lecture/écriture.',
      solution: `AnimatedSprite slime = atlas.CreateAnimatedSprite("slime-animation");
slime.Animation.Delay = System.TimeSpan.FromMilliseconds(100);
// ou ajoute « using System; » en tête de Game1.cs et écris TimeSpan.FromMilliseconds(100).`,
      solutionLang: 'csharp',
    },
    {
      title: 'Animation en ping-pong',
      level: 'Défi',
      prompt:
        'Modifie AnimatedSprite pour que l’animation fasse l’aller-retour (1, 2, 3, 2, 1…) au lieu de reboucler brutalement.',
      hint: 'Ajoute une variable de direction (_direction = 1 ou -1) et inverse-la aux extrémités.',
      solution: `private int _direction = 1;

public void Update(GameTime gameTime)
{
    _elapsed += gameTime.ElapsedGameTime;
    if (_elapsed < _animation.Delay) return;

    _elapsed -= _animation.Delay;
    _currentFrame += _direction;

    if (_currentFrame >= _animation.Frames.Count - 1)
    {
        _currentFrame = _animation.Frames.Count - 1;
        _direction = -1;
    }
    else if (_currentFrame <= 0)
    {
        _currentFrame = 0;
        _direction = 1;
    }

    Region = _animation.Frames[_currentFrame];
}`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 08 officiel — The Sprite Class',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/08_the_sprite_class/index.html',
    },
    {
      label: 'Chapitre 09 officiel — The AnimatedSprite Class',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/09_the_animatedsprite_class/index.html',
    },
  ],
};

export default lesson;
