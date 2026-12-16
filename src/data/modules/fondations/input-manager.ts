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
        '<code>KeyboardInfo</code> : états courant/précédent, méthodes <code>IsKeyDown</code>, <code>WasKeyJustPressed</code>, <code>WasKeyJustReleased</code>.',
        '<code>MouseInfo</code> : position, boutons, molette, avec le même suivi d’état.',
        '<code>GamePadInfo</code> : boutons, sticks, gâchettes, vibration, avec une deadzone.',
        '<code>InputManager</code> : un keyboard, un mouse, un tableau de quatre gamepads, et une méthode <code>Update</code>.',
        '<code>GameController</code> (chapitre 22 du tutoriel officiel) : traduit les entrées en actions du jeu (<code>MoveUp</code>, <code>Pause</code>…).',
      ],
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
      html: 'Le cœur du système tient dans deux lignes de <code>KeyboardInfo.Update</code> : l’état courant devient l’état précédent, puis on lit le nouvel état. Toutes les détections d’impulsion en découlent.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Extrait de KeyboardInfo.cs',
      code: `public KeyboardState PreviousState { get; private set; }
public KeyboardState CurrentState { get; private set; }

public void Update()
{
    PreviousState = CurrentState;
    CurrentState = Keyboard.GetState();
}

public bool IsKeyDown(Keys key)
{
    return CurrentState.IsKeyDown(key);
}

public bool WasKeyJustPressed(Keys key)
{
    return CurrentState.IsKeyDown(key) && PreviousState.IsKeyUp(key);
}

public bool WasKeyJustReleased(Keys key)
{
    return CurrentState.IsKeyUp(key) && PreviousState.IsKeyDown(key);
}`,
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
      code: `public static InputManager Input { get; private set; }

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
      html: 'Dans le jeu, tu peux maintenant écrire <code>Core.Input.Keyboard.WasKeyJustPressed(Keys.Space)</code>. C’est déjà mieux, mais les scènes ne devraient pas connaître les touches : elles devraient connaître les <strong>actions</strong>. C’est le rôle de <code>GameController</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'DungeonSlime/GameController.cs — extrait',
      code: `public static bool MoveUp()
{
    return s_keyboard.WasKeyJustPressed(Keys.Up) ||
           s_keyboard.WasKeyJustPressed(Keys.W) ||
           s_gamePad.WasButtonJustPressed(Buttons.DPadUp) ||
           s_gamePad.WasButtonJustPressed(Buttons.LeftThumbstickUp);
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
        'Ajoute à InputManager un accès direct à la position de la souris et utilise-la pour placer le slime au centre du curseur.',
      hint: 'Input.Mouse.Position renvoie déjà un Point.',
      solution: `// Dans la scène :
Point mouse = Core.Input.Mouse.Position;
_slimePosition = new Vector2(mouse.X, mouse.Y);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Créer l’action Pause',
      level: 'Intermédiaire',
      prompt:
        'Ajoute une méthode <code>Pause()</code> dans GameController qui réagit à Échap et au bouton Start de la manette.',
      hint: 'GamePadInfo possède WasButtonJustPressed(Buttons.Start).',
      solution: `public static bool Pause()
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
