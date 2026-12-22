import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'shaders',
  chapter: 19,
  module: 'pro',
  title: 'Des effets visuels avec les shaders',
  navTitle: 'Les shaders',
  description:
    'Écris ton premier pixel shader HLSL et applique un fondu en niveaux de gris au game over, directement sur le GPU.',
  duration: 35,
  objectives: [
    'Expliquer le rôle d’un vertex shader et d’un pixel shader',
    'Lire la structure d’un fichier .fx',
    'Charger un Effect et le passer à SpriteBatch',
    'Moduler un effet avec un paramètre',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Un shader est un petit programme exécuté sur le GPU. Au lieu de calculer la couleur d’un pixel en C#, tu délègues ce travail à la carte graphique, pour chaque pixel, en parallèle. C’est ce qui permet les effets de lumière, de distortion, de saturation ou de brouillard à coût maîtrisé.',
    },
    {
      t: 'image',
      src: '/images/shader-pipeline.png',
      alt: 'Schéma du pipeline de shaders : vertex shader, rasterisation, pixel shader',
      caption: 'Le pipeline graphique simplifié. Image : tutoriel officiel.',
      wide: true,
    },
    { t: 'h2', text: 'Vertex shader et pixel shader' },
    {
      t: 'table',
      head: ['Type', 'Entrée', 'Rôle'],
      rows: [
        [
          'Vertex shader',
          'Sommets (position, couleur, UV)',
          'Transforme les sommets et prépare les données pour la rasterisation',
        ],
        ['Pixel shader', 'Fragments interpolés', 'Calcule la couleur finale de chaque pixel'],
      ],
    },
    {
      t: 'p',
      html: 'MonoGame compile les fichiers <code>.fx</code> en bytecode via le Content Pipeline, puis les traduit pour DirectX, OpenGL ou Vulkan selon la plateforme. Le langage source est HLSL, mais MonoGame gère la portabilité via MojoShader sur OpenGL.',
    },
    { t: 'h2', text: 'La structure d’un fichier .fx' },
    {
      t: 'p',
      html: 'Crée le dossier <code>Content/effects</code> et le fichier <code>grayscaleEffect.fx</code> dans l’éditeur MGCB : clic droit sur <code>Content</code> → <em>Add &gt; New Folder…</em>, nomme le dossier <code>effects</code> ; clic droit sur <code>effects</code> → <em>Add &gt; New Item…</em> → <strong>Sprite Effect (.fx)</strong>, nomme-le <code>grayscaleEffect</code>. Remplace ensuite son contenu par le code ci-dessous, puis sauvegarde. L’éditeur ajoute cette entrée à <code>Content.mgcb</code> :',
    },
    {
      t: 'code',
      lang: 'ini',
      title: 'Content/Content.mgcb',
      code: `#begin effects/grayscaleEffect.fx
/importer:EffectImporter
/processor:EffectProcessor
/processorParam:DebugMode=Auto
/build:effects/grayscaleEffect.fx`,
    },
    {
      t: 'code',
      lang: 'glsl',
      title: 'Content/effects/grayscaleEffect.fx',
      code: code.grayscaleEffect,
    },
    {
      t: 'p',
      html: 'Le fichier déclare une texture, un sampler, un paramètre <code>Saturation</code>, une structure de sortie de vertex shader, puis une fonction <code>MainPS</code>. Avec <code>Saturation = 1</code>, l’image garde ses couleurs ; avec <code>0</code>, elle est entièrement en niveaux de gris. La <code>technique</code> indique quel pixel shader compiler pour la passe <code>P0</code>. MonoGame ne se sert que du pixel shader ici : le vertex shader par défaut de SpriteBatch fait le reste.',
    },
    {
      t: 'callout',
      tone: 'info',
      title: 'Pourquoi les macros OPENGL ?',
      html: 'DirectX et OpenGL n’utilisent pas les mêmes noms de sémantiques et de modèles de shader. Les <code>#define</code> en tête du fichier permettent au même code source de compiler sur les deux backends.',
    },
    { t: 'h2', text: 'Charger et appliquer l’effet' },
    {
      t: 'p',
      html: 'Ajoute d’abord ces champs dans <code>GameScene</code>, juste après <code>private GameState _state;</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — champs à ajouter',
      code: `// The grayscale shader effect.
private Effect _grayscaleEffect;

// The amount of saturation to provide the grayscale shader effect.
private float _saturation = 1.0f;

// The speed of the fade to grayscale effect.
private const float FADE_SPEED = 0.02f;`,
    },
    {
      t: 'p',
      html: 'Dans <code>LoadContent</code>, ajoute le chargement de l’effet à la fin de la méthode (ne remplace pas le reste de <code>LoadContent</code>) :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — dans LoadContent',
      code: `// Load the grayscale effect.
_grayscaleEffect = Content.Load<Effect>("effects/grayscaleEffect");`,
    },
    {
      t: 'p',
      html: 'Remplace ensuite <code>Update</code> par la version complète : elle diminue <code>_saturation</code> à chaque frame quand la partie est en pause ou en game over, tout en continuant à mettre à jour l’UI. Sans cette décroissance, le paramètre resterait à 1 et l’écran ne deviendrait jamais gris.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — Update',
      code: `public override void Update(GameTime gameTime)
{
    // Ensure the UI is always updated.
    _ui.Update(gameTime);

    if (_state != GameState.Playing)
    {
        // The game is in either a paused or game over state, so
        // gradually decrease the saturation to create the fading grayscale.
        _saturation = Math.Max(0.0f, _saturation - FADE_SPEED);

        // If its just a game over state, return back.
        if (_state == GameState.GameOver)
        {
            return;
        }
    }

    // If the pause button is pressed, toggle the pause state.
    if (GameController.Pause())
    {
        TogglePause();
    }

    // At this point, if the game is paused, just return back early.
    if (_state == GameState.Paused)
    {
        return;
    }

    // Update the slime.
    _slime.Update(gameTime);

    // Update the bat.
    _bat.Update(gameTime);

    // Perform collision checks.
    CollisionChecks();
}`,
    },
    {
      t: 'p',
      html: 'Pour que le jeu réapparaisse en couleurs après une reprise ou une nouvelle partie, remets <code>_saturation</code> à <code>1.0f</code> dans <code>TogglePause</code> (branche pause) et dans <code>GameOver</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — TogglePause et GameOver',
      code: `private void TogglePause()
{
    if (_state == GameState.Paused)
    {
        // We're now unpausing the game, so hide the pause panel.
        _ui.HidePausePanel();

        // And set the state back to playing.
        _state = GameState.Playing;
    }
    else
    {
        // We're now pausing the game, so show the pause panel.
        _ui.ShowPausePanel();

        // And set the state to paused.
        _state = GameState.Paused;

        // Set the grayscale effect saturation to 1.0f.
        _saturation = 1.0f;
    }
}

private void GameOver()
{
    // Show the game over panel.
    _ui.ShowGameOverPanel();

    // Set the game state to game over.
    _state = GameState.GameOver;

    // Set the grayscale effect saturation to 1.0f.
    _saturation = 1.0f;
}`,
    },
    {
      t: 'p',
      html: 'Enfin, remplace <code>Draw</code> pour passer l’effet au <code>SpriteBatch</code> quand la partie n’est pas en cours de jeu :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — Draw',
      code: `public override void Draw(GameTime gameTime)
{
    // Clear the back buffer.
    Core.GraphicsDevice.Clear(Color.CornflowerBlue);

    if (_state != GameState.Playing)
    {
        // We are in a game over state, so apply the saturation parameter.
        _grayscaleEffect.Parameters["Saturation"].SetValue(_saturation);

        // And begin the sprite batch using the grayscale effect.
        Core.SpriteBatch.Begin(samplerState: SamplerState.PointClamp, effect: _grayscaleEffect);
    }
    else
    {
        // Otherwise, just begin the sprite batch as normal.
        Core.SpriteBatch.Begin(samplerState: SamplerState.PointClamp);
    }

    // Draw the tilemap.
    _tilemap.Draw(Core.SpriteBatch);

    // Draw the slime.
    _slime.Draw();

    // Draw the bat.
    _bat.Draw();

    // Always end the sprite batch when finished.
    Core.SpriteBatch.End();

    // Draw the UI.
    _ui.Draw();
}`,
    },
    {
      t: 'p',
      html: 'Le paramètre <code>Saturation</code> vaut 1 en jeu normal et descend vers 0 pour désaturer l’écran. L’effet est appliqué à tout ce que dessine le <code>SpriteBatch</code> entre <code>Begin</code> et <code>End</code>, sauf l’UI dessinée après, avec un autre batch.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Le shader ne remplace pas le design',
      html: 'Un effet doit servir le feedback : game over, dégâts, transition, état altéré. Si l’effet rend le jeu illisible ou provoque un inconfort, il dessert le joueur. Prévois toujours une option pour le réduire ou le désactiver.',
    },
    { t: 'h2', text: 'Aller plus loin' },
    {
      t: 'list',
      items: [
        'Ajouter un paramètre <code>Intensity</code> pour doser l’effet sans réécrire le shader.',
        'Combiner plusieurs textures pour un effet de dissolution.',
        'Utiliser le temps comme paramètre pour animer une vague ou un flash.',
        'Toujours tester sur les backends ciblés : un shader qui compile sur DirectX peut échouer sur OpenGL.',
      ],
    },
    {
      t: 'p',
      html: 'Dernière étape : transformer ton projet en binaire distribuable, puis le publier. C’est le chapitre suivant.',
    },
  ],
  quiz: [
    {
      question: 'Quel shader calcule la couleur d’un pixel ?',
      options: ['Le vertex shader', 'Le pixel shader', 'Le geometry shader', 'Le compute shader'],
      correct: 1,
      explanation: 'Le pixel shader (ou fragment shader) s’exécute par fragment et retourne la couleur finale.',
    },
    {
      question: 'Que déclare une technique dans un fichier .fx ?',
      options: [
        'La résolution de la fenêtre',
        'Les passes et les shaders à compiler',
        'Les textures du jeu',
        'Les contrôles clavier',
      ],
      correct: 1,
      explanation:
        'Une technique regroupe une ou plusieurs passes ; chaque passe indique quel vertex/pixel shader compiler.',
    },
    {
      question: 'Comment passer une valeur à un shader ?',
      options: [
        'En modifiant le fichier .fx à l’exécution',
        'Via Effect.Parameters["Nom"].SetValue(...)',
        'En changeant la résolution',
        'En recréant le SpriteBatch',
      ],
      correct: 1,
      explanation:
        'Les paramètres déclarés dans le shader sont accessibles par nom et mis à jour avant le Begin ou le Draw.',
    },
    {
      question: 'Pourquoi l’UI est-elle dessinée après le batch avec effet ?',
      options: [
        'Pour qu’elle reste nette et non désaturée',
        'Parce que Gum ne supporte pas les shaders',
        'Pour accélérer le rendu',
        'Parce que SpriteBatch ne peut pas changer d’effet',
      ],
      correct: 0,
      explanation:
        'L’effet s’applique à tout le batch. Dessiner l’UI dans un second batch sans effet la garde lisible et colorée.',
    },
  ],
  exercises: [
    {
      title: 'Paramètre d’intensité',
      level: 'Facile',
      prompt:
        'Renomme <code>Saturation</code> en <code>Intensity</code> dans le shader et le C#, puis fais varier la valeur de 1 à 0 sur 0,5 seconde au game over.',
      hint: 'Renomme le champ _intensity en _saturation dans GameScene, puis diminue _intensity avec le delta time dans le bloc if (_state != GameState.Playing) de Update, avant le return du GameOver.',
      solution: `// Shader :
float Intensity = 1.0f;
float3 finalColor = lerp(grayscale, color.rgb, Intensity);

// C# dans GameScene : renommer le champ _saturation en _intensity.
// Dans Update, dans le bloc if (_state != GameState.Playing), avant le return GameOver :
_intensity = MathHelper.Max(0f, _intensity - (float)gameTime.ElapsedGameTime.TotalSeconds * 2f);

// Dans Draw :
_grayscaleEffect.Parameters["Intensity"].SetValue(_intensity);

// Dans TogglePause (branche pause) et GameOver :
_intensity = 1f;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Teinte de dégâts',
      level: 'Intermédiaire',
      prompt:
        'Écris un shader qui ajoute une teinte rouge quand un paramètre Damage vaut 1, sans supprimer les couleurs d’origine.',
      hint: 'Mélange la couleur d’origine avec du rouge en utilisant Damage comme facteur.',
      solution: `float Damage = 0.0f;

float4 MainPS(VertexShaderOutput input) : COLOR
{
    float4 color = tex2D(SpriteTextureSampler, input.TextureCoordinates) * input.Color;
    float3 damaged = lerp(color.rgb, float3(1.0, 0.1, 0.1), Damage * 0.5);
    return float4(damaged, color.a);
}`,
      solutionLang: 'glsl',
    },
    {
      title: 'Coût d’un shader',
      level: 'Défi',
      prompt:
        'Pourquoi un pixel shader peut-il coûter plus cher qu’un calcul C# équivalent ? Dans quels cas faut-il l’éviter ?',
      hint: 'Pense au nombre de pixels, à la parallélisation, à la bande passante et aux plateformes mobiles.',
      solution:
        'Un pixel shader s’exécute pour chaque pixel couvert, plusieurs millions de fois par frame. Il est massivement parallèle, mais chaque instruction compte, surtout en remplissage (overdraw) et sur mobile. Il faut éviter les effets coûteux sur des surfaces plein écran, les branches complexes et les textures supplémentaires inutiles. À l’inverse, un calcul C# par objet est souvent moins coûteux qu’un shader par pixel.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 24 officiel — Shaders',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/24_shaders/index.html',
    },
    {
      label: 'Documentation HLSL',
      url: 'https://learn.microsoft.com/windows/win32/direct3dhlsl/dx-graphics-hlsl',
    },
  ],
};

export default lesson;
