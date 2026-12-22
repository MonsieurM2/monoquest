import type { Lesson } from '../../types';
import { code } from './shared';

const lesson: Lesson = {
  slug: 'input-manager',
  chapter: 10,
  module: 'fondations',
  title: 'Un InputManager robuste',
  navTitle: 'Le système d’entrées',
  description:
    'Centralise clavier, souris et quatre manettes dans une bibliothèque réutilisable, avec états précédents, impulsions et abstraction des actions.',
  duration: 40,
  objectives: [
    'Concevoir une classe InputManager réutilisable',
    'Suivre les états courant et précédent de chaque périphérique',
    'Exposer des actions de jeu plutôt que des touches',
    'Brancher le système dans la classe Core',
  ],
  blocks: [
    {
      t: 'p',
      html: 'Répéter <code>Keyboard.GetState()</code> et comparer des états précédents dans chaque scène devient vite ingérable. L’<strong>InputManager</strong> centralise cette logique une bonne fois pour toutes, puis expose des méthodes simples : <code>IsKeyDown</code>, <code>WasKeyJustPressed</code>, <code>LeftThumbStick</code>…',
    },
    { t: 'h2', text: 'L’architecture' },
    {
      t: 'list',
      items: [
        '<code>KeyboardInfo</code> : états courant/précédent, méthodes <code>IsKeyDown</code>, <code>IsKeyUp</code>, <code>WasKeyJustPressed</code>, <code>WasKeyJustReleased</code>.',
        '<code>MouseButton</code> et <code>MouseInfo</code> : un enum pour les boutons, puis position, boutons et molette avec le même suivi d’état.',
        '<code>GamePadInfo</code> : boutons, sticks, gâchettes et vibration. La deadzone par défaut de MonoGame s’applique dans <code>GamePad.GetState</code> ; la classe ne la recalcule pas.',
        '<code>InputManager</code> : un keyboard, un mouse, un tableau de quatre gamepads, et une méthode <code>Update</code>.',
        '<code>GameController</code> (chapitre 18 de ce parcours) : traduit les entrées en actions du jeu (<code>MoveUp</code>, <code>Pause</code>…).',
      ],
    },
    {
      t: 'p',
      html: 'Crée un dossier <code>Input</code> dans <code>MonoGameLibrary</code>, puis ajoute les cinq fichiers ci-dessous, dans cet ordre.',
    },
    {
      t: 'p',
      html: '<strong>KeyboardInfo.cs</strong> — mémorise l’état précédent et l’état courant du clavier, puis expose les tests de touche et d’impulsion :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Input/KeyboardInfo.cs',
      code: code.keyboardInfo,
    },
    {
      t: 'p',
      html: '<strong>MouseButton.cs</strong> — un enum pour désigner les boutons de la souris avec une API proche de celle du clavier :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Input/MouseButton.cs',
      code: code.mouseButton,
    },
    {
      t: 'p',
      html: '<strong>MouseInfo.cs</strong> — même principe pour la souris : position, molette, état des boutons et déplacement forcé du curseur :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Input/MouseInfo.cs',
      code: code.mouseInfo,
    },
    {
      t: 'p',
      html: '<strong>GamePadInfo.cs</strong> — représente une manette : connexion, sticks, gâchettes, boutons, vibration temporisée et suivi des états précédent/courant :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Input/GamePadInfo.cs',
      code: code.gamePadInfo,
    },
    {
      t: 'p',
      html: '<strong>InputManager.cs</strong> — regroupe le clavier, la souris et quatre manettes, et met tout le monde à jour à chaque frame :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'MonoGameLibrary/Input/InputManager.cs',
      code: code.inputManager,
    },
    { t: 'h2', text: 'Le suivi des états' },
    {
      t: 'p',
      html: 'Le cœur du système tient dans deux lignes de <code>KeyboardInfo.Update</code> : <code>PreviousState = CurrentState;</code> puis <code>CurrentState = Keyboard.GetState();</code>. Toutes les détections d’impulsion en découlent : <code>WasKeyJustPressed</code> vérifie que la touche est enfoncée maintenant et ne l’était pas avant.',
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'Mettre à jour avant de lire',
      html: 'Core doit appeler <code>Input.Update(gameTime)</code> au début de son <code>Update</code>, avant les scènes. Sinon, une scène lit l’état de la frame précédente et les impulsions sont décalées d’une frame.',
    },
    { t: 'h2', text: 'Brancher l’InputManager dans Core' },
    {
      t: 'p',
      html: 'Ajoute une propriété statique <code>Input</code>, instancie-la dans <code>Initialize</code>, puis mets-la à jour et transmets la logique aux scènes.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Extraits de Core.cs',
      code: `// Ajoute en tête de Core.cs :
using MonoGameLibrary.Input;

// Dans la classe Core :
public static InputManager Input { get; private set; }

protected override void Initialize()
{
    base.Initialize();
    GraphicsDevice = base.GraphicsDevice;
    SpriteBatch = new SpriteBatch(GraphicsDevice);
    Input = new InputManager();
}

protected override void Update(GameTime gameTime)
{
    Input.Update(gameTime);
    base.Update(gameTime);
}`,
    },
    {
      t: 'p',
      html: 'Dans le jeu, tu peux maintenant écrire <code>Core.Input.Keyboard.WasKeyJustPressed(Keys.Space)</code>. C’est déjà mieux, mais les scènes ne devraient pas connaître les touches : elles devraient connaître les <strong>actions</strong>. Ce sera le rôle de <code>GameController</code>, que tu écriras au chapitre 18. En voici un aperçu pour comprendre l’idée ; tu n’as pas besoin de créer la classe maintenant :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameController.cs — aperçu (chapitre 18)',
      code: `using Microsoft.Xna.Framework.Input;
using MonoGameLibrary;
using MonoGameLibrary.Input;

namespace DungeonSlime;

public static class GameController
{
    private static KeyboardInfo s_keyboard => Core.Input.Keyboard;
    private static GamePadInfo s_gamePad => Core.Input.GamePads[(int)PlayerIndex.One];

    public static bool MoveUp()
    {
        return s_keyboard.WasKeyJustPressed(Keys.Up) ||
               s_keyboard.WasKeyJustPressed(Keys.W) ||
               s_gamePad.WasButtonJustPressed(Buttons.DPadUp) ||
               s_gamePad.WasButtonJustPressed(Buttons.LeftThumbstickUp);
    }

    // MoveDown, MoveLeft et MoveRight suivent le même modèle.
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Une couche d’abstraction, pas une usine',
      html: 'Pour un petit jeu, un <code>GameController</code> statique suffit. Pour un jeu avec plusieurs joueurs ou des remappages de touches, tu voudras une table d’actions configurable. L’important est la séparation : les scènes demandent « avancer », pas « touche W ».',
    },
    {
      t: 'p',
      html: 'Tu as maintenant une base solide : assets, sprites, animations et entrées. Le module suivant s’attaque au monde du jeu : collisions, tilemaps, audio, texte et scènes.',
    },
  ],
  quiz: [
    {
      question: 'Quel est le rôle d’InputManager ?',
      options: [
        'Dessiner les sprites',
        'Centraliser et mettre à jour l’état des périphériques',
        'Charger les textures',
        'Gérer les scènes',
      ],
      correct: 1,
      explanation:
        'Il possède les objets KeyboardInfo, MouseInfo et GamePadInfo, et met à jour leurs états une fois par frame.',
    },
    {
      question: 'Comment KeyboardInfo détecte-t-il un appui unique ?',
      options: [
        'En appelant Keyboard.GetState() deux fois dans la même frame',
        'En comparant CurrentState et PreviousState',
        'En utilisant un timer de 1 seconde',
        'En écoutant un événement système',
      ],
      correct: 1,
      explanation: 'WasKeyJustPressed vérifie que la touche est enfoncée maintenant et ne l’était pas avant.',
    },
    {
      question: 'Pourquoi éviter que les scènes comparent directement des touches ?',
      options: [
        'Parce que le clavier est obsolète',
        'Pour découpler les actions du jeu des périphériques et faciliter les remappages',
        'Parce que cela ralentit le rendu',
        'Parce que MonoGame l’interdit',
      ],
      correct: 1,
      explanation:
        'Une couche d’actions (GameController) permet de changer les touches, d’ajouter une manette ou de gérer plusieurs joueurs sans toucher aux scènes.',
    },
    {
      question: 'Combien de manettes l’InputManager du tutoriel suit-il ?',
      options: ['Une', 'Deux', 'Quatre', 'Huit'],
      correct: 2,
      explanation: 'GamePads est un tableau de quatre GamePadInfo, un par PlayerIndex.',
    },
  ],
  exercises: [
    {
      title: 'Ajouter le mouvement souris',
      level: 'Facile',
      prompt:
        'Utilise <code>Core.Input.Mouse.Position</code> pour placer le centre du slime sous le curseur de la souris, puis borne sa position dans la fenêtre.',
      hint: 'Mouse.Position renvoie déjà un Point. Déclare private Vector2 _slimePosition = Vector2.One; (comme au chapitre 9), soustrais la moitié de la largeur et de la hauteur du slime (déjà mises à l’échelle), puis dessine _slime.Draw(SpriteBatch, _slimePosition).',
      solution: `// Champ de Game1 :
private Vector2 _slimePosition = Vector2.One;

// Dans Update :
Point mouse = Core.Input.Mouse.Position;
_slimePosition = new Vector2(
    mouse.X - _slime.Width / 2f,
    mouse.Y - _slime.Height / 2f
);

_slimePosition.X = MathHelper.Clamp(_slimePosition.X, 0, GraphicsDevice.PresentationParameters.BackBufferWidth - _slime.Width);
_slimePosition.Y = MathHelper.Clamp(_slimePosition.Y, 0, GraphicsDevice.PresentationParameters.BackBufferHeight - _slime.Height);

// Dans Draw :
_slime.Draw(SpriteBatch, _slimePosition);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Créer l’action Pause',
      level: 'Intermédiaire',
      prompt:
        'Dans le <code>GameController</code> présenté plus haut (ou dans un fichier <code>GameController.cs</code> minimal qui reprend ses champs <code>s_keyboard</code> et <code>s_gamePad</code>), ajoute une méthode <code>Pause()</code> qui réagit à Échap et au bouton Start de la manette.',
      hint: 'GamePadInfo possède WasButtonJustPressed(Buttons.Start).',
      solution: `// Avec les champs s_keyboard et s_gamePad de l’aperçu :
public static bool Pause()
{
    return s_keyboard.WasKeyJustPressed(Keys.Escape) ||
           s_gamePad.WasButtonJustPressed(Buttons.Start);
}`,
      solutionLang: 'csharp',
    },
    {
      title: 'Support de deux joueurs',
      level: 'Défi',
      prompt:
        'Décris les changements nécessaires pour que deux joueurs utilisent chacun une manette. Quelles parties du système doivent changer, et lesquelles peuvent rester identiques ?',
      hint: 'Pense à PlayerIndex, à GameController et à l’état du jeu.',
      solution:
        'InputManager suit déjà quatre manettes : il n’a pas besoin de changer. GameController doit devenir une instance par joueur (ou prendre un PlayerIndex en paramètre). Le Slime et la scène doivent stocker un joueur associé et interroger la bonne instance. Les classes de sprite, de tilemap et d’audio restent inchangées : la séparation des responsabilités paie.',
    },
  ],
  sources: [
    {
      label: 'Chapitre 11 officiel — Input Management',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/11_input_management/index.html',
    },
  ],
};

export default lesson;
