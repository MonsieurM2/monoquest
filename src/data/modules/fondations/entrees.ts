import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'entrees',
  chapter: 9,
  module: 'fondations',
  title: 'Clavier, souris et manette',
  navTitle: 'Clavier, souris et manette',
  description:
    'Lire l’état des périphériques, distinguer un appui maintenu d’une impulsion, et concevoir un petit buffer pour ne rien rater.',
  duration: 35,
  objectives: [
    'Lire KeyboardState, MouseState et GamePadState',
    'Détecter un appui, un maintien et un relâchement',
    'Normaliser un déplacement diagonal',
    'Comprendre l’intérêt d’un buffer d’entrées',
  ],
  blocks: [
    {
      t: 'p',
      html: 'MonoGame n’envoie pas d’événements « touche pressée » à ton jeu. Tu interroges l’état des périphériques à chaque frame. Cette approche est simple et prévisible, mais elle a une conséquence : si tu ne compares pas l’état courant au précédent, tu ne peux pas distinguer un appui unique d’une touche maintenue.',
    },
    { t: 'h2', text: 'Clavier' },
    {
      t: 'code',
      lang: 'csharp',
      code: `KeyboardState keyboard = Keyboard.GetState();

if (keyboard.IsKeyDown(Keys.Space))
{
    // Vrai à chaque frame tant que la touche est enfoncée.
}

if (keyboard.IsKeyUp(Keys.Escape))
{
    // Vrai quand la touche n'est pas enfoncée.
}

Keys[] pressed = keyboard.GetPressedKeys();`,
    },
    {
      t: 'p',
      html: 'Pour détecter une impulsion, conserve l’état de la frame précédente :',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `private KeyboardState _previousKeyboard;

protected override void Update(GameTime gameTime)
{
    KeyboardState current = Keyboard.GetState();

    bool jumpPressed = current.IsKeyDown(Keys.Space)
                    && _previousKeyboard.IsKeyUp(Keys.Space);

    if (jumpPressed)
    {
        Jump();
    }

    _previousKeyboard = current;
    base.Update(gameTime);
}`,
    },
    {
      t: 'callout',
      tone: 'warn',
      title: 'L’ordre compte',
      html: 'Mets à jour <code>_previousKeyboard</code> à la fin de <code>Update</code>, après toutes tes vérifications. Si tu le fais au début, tu écrases l’état précédent avant de pouvoir le comparer.',
    },
    { t: 'h2', text: 'Souris' },
    {
      t: 'code',
      lang: 'csharp',
      code: `MouseState mouse = Mouse.GetState();

Point position = mouse.Position;
bool leftDown = mouse.LeftButton == ButtonState.Pressed;
bool rightClicked = mouse.RightButton == ButtonState.Pressed
                    && _previousMouse.RightButton == ButtonState.Released;
int wheel = mouse.ScrollWheelValue; // delta cumulé

_previousMouse = mouse;`,
    },
    {
      t: 'p',
      html: 'Pour dessiner un curseur personnalisé, masque celui du système avec <code>IsMouseVisible = false</code> dans le constructeur, puis dessine un sprite à <code>mouse.Position</code>. Pense à rétablir le curseur dans les menus si nécessaire.',
    },
    { t: 'h2', text: 'Manette' },
    {
      t: 'code',
      lang: 'csharp',
      code: `GamePadState gamePad = GamePad.GetState(PlayerIndex.One);

if (!gamePad.IsConnected)
{
    return;
}

if (gamePad.IsButtonDown(Buttons.A))
{
    // Bouton A maintenu.
}

Vector2 stick = gamePad.ThumbSticks.Left;
float trigger = gamePad.Triggers.Right;

// Retour haptique : moteur gauche et droit, de 0 à 1.
GamePad.SetVibration(PlayerIndex.One, 0.6f, 0.6f);`,
    },
    {
      t: 'p',
      html: 'Le stick gauche renvoie un <code>Vector2</code> analogique entre -1 et 1. Pour un déplacement, inverse l’axe Y si ton repère écran descend : <code>position.Y -= stick.Y * speed</code>. Applique un <strong>deadzone</strong> pour ignorer les petites valeurs parasites :',
    },
    {
      t: 'code',
      lang: 'csharp',
      code: `Vector2 stick = gamePad.ThumbSticks.Left;

if (stick.Length() < 0.2f)
{
    stick = Vector2.Zero;
}

if (stick != Vector2.Zero)
{
    stick.Normalize();
    _position += stick * speed * deltaTime;
}`,
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Normaliser le diagonal',
      html: 'Si tu ajoutes séparément X et Y pour les touches gauche/droite et haut/bas, un déplacement diagonal sera environ 1,41 fois plus rapide. Normalise le vecteur de direction avant de le multiplier par la vitesse.',
    },
    { t: 'h2', text: 'Le buffer d’entrées' },
    {
      t: 'p',
      html: 'Un buffer stocke les actions pressées récemment, avec une durée de vie. Il rend le jeu plus tolérant : si le joueur appuie sur « sauter » quelques millisecondes avant d’atterrir, l’action est mémorisée et déclenchée au bon moment. C’est un détail qui transforme le ressenti d’un jeu de plateforme.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Buffer d’entrées — extrait',
      code: `// En tête du fichier :
using System;
using System.Collections.Generic;
using Microsoft.Xna.Framework.Input;

// Dans la classe :
private readonly Queue<(Keys Key, TimeSpan Expires)> _buffer = new();

// Quand une touche vient d'être pressée :
_buffer.Enqueue((key, gameTime.TotalGameTime + TimeSpan.FromMilliseconds(120)));

// À chaque frame, retire les entrées expirées.
while (_buffer.Count > 0 && _buffer.Peek().Expires < gameTime.TotalGameTime)
{
    _buffer.Dequeue();
}

// Plus tard, au moment opportun :
if (_buffer.Count > 0 && canJump)
{
    _buffer.Dequeue();
    Jump();
}`,
    },
    {
      t: 'p',
      html: 'Le prochain chapitre transforme ces lectures dispersées en un <strong>InputManager</strong> réutilisable, avec un suivi propre des états précédents pour le clavier, la souris et quatre manettes.',
    },
  ],
  quiz: [
    {
      question: 'Pourquoi Keyboard.GetState() ne suffit-il pas pour détecter un appui unique ?',
      options: [
        'Il ne fonctionne pas avec les lettres',
        'Il ne renvoie que l’état instantané, sans historique',
        'Il est trop lent',
        'Il ne marche qu’en plein écran',
      ],
      correct: 1,
      explanation:
        'GetState donne l’état à l’instant présent. Pour savoir si une touche vient d’être enfoncée, il faut comparer avec l’état de la frame précédente.',
    },
    {
      question: 'Comment éviter un déplacement diagonal trop rapide ?',
      options: [
        'Diviser la vitesse par 2',
        'Normaliser le vecteur de direction',
        'Utiliser uniquement le clavier',
        'Désactiver les diagonales',
      ],
      correct: 1,
      explanation:
        'Un vecteur diagonal (1,1) a une longueur de √2. Normaliser ramène sa longueur à 1 avant de multiplier par la vitesse.',
    },
    {
      question: 'Que renvoie ThumbSticks.Left ?',
      options: [
        'Un booléen',
        'Un Vector2 analogique entre -1 et 1 par axe',
        'Une touche du clavier',
        'Une position en pixels',
      ],
      correct: 1,
      explanation:
        'Le stick analogique fournit une direction et une amplitude. La deadzone élimine les petites valeurs involontaires.',
    },
    {
      question: 'À quoi sert un buffer d’entrées ?',
      options: [
        'À stocker les textures',
        'À mémoriser brièvement une action pour ne pas la rater',
        'À accélérer le rendu',
        'À remplacer le clavier',
      ],
      correct: 1,
      explanation:
        'Le buffer garde une action pressée quelques dizaines de millisecondes et la consomme quand le contexte le permet. C’est très utilisé pour le saut et les combos.',
    },
  ],
  exercises: [
    {
      title: 'Déplacer le slime au clavier',
      level: 'Facile',
      prompt:
        'Ajoute un déplacement du slime avec les flèches et WASD, à une vitesse de 300 pixels par seconde (indépendante du framerate). Bloque-le aux bords de l’écran.',
      hint: 'Déclare le champ private Vector2 _slimePosition = Vector2.One; puis déplace-le dans Update avec la vitesse multipliée par (float)gameTime.ElapsedGameTime.TotalSeconds. Dessine ensuite _slime.Draw(SpriteBatch, _slimePosition) dans Draw. Borne X et Y entre 0 et la taille de la fenêtre moins la taille du sprite.',
      solution: `// Champ de Game1 (valeur initiale identique à Vector2.One du chapitre 8) :
private Vector2 _slimePosition = Vector2.One;

// Dans Update :
KeyboardState keyboard = Keyboard.GetState();
float speed = 300f * (float)gameTime.ElapsedGameTime.TotalSeconds;

if (keyboard.IsKeyDown(Keys.Left) || keyboard.IsKeyDown(Keys.A))
    _slimePosition.X -= speed;
if (keyboard.IsKeyDown(Keys.Right) || keyboard.IsKeyDown(Keys.D))
    _slimePosition.X += speed;
if (keyboard.IsKeyDown(Keys.Up) || keyboard.IsKeyDown(Keys.W))
    _slimePosition.Y -= speed;
if (keyboard.IsKeyDown(Keys.Down) || keyboard.IsKeyDown(Keys.S))
    _slimePosition.Y += speed;

_slimePosition.X = MathHelper.Clamp(_slimePosition.X, 0, GraphicsDevice.PresentationParameters.BackBufferWidth - _slime.Width);
_slimePosition.Y = MathHelper.Clamp(_slimePosition.Y, 0, GraphicsDevice.PresentationParameters.BackBufferHeight - _slime.Height);

// Dans Draw, à la place de _slime.Draw(SpriteBatch, Vector2.One) :
_slime.Draw(SpriteBatch, _slimePosition);`,
      solutionLang: 'csharp',
    },
    {
      title: 'Détecter un appui unique',
      level: 'Intermédiaire',
      prompt: 'Fais en sorte qu’appuyer sur Espace change la couleur du slime une seule fois, pas à chaque frame.',
      hint: 'Ajoute un champ private KeyboardState _previousKeyboard; et compare l’état courant à _previousKeyboard.',
      solution: `private KeyboardState _previousKeyboard;
private Color _slimeColor = Color.White;

// Dans Update :
KeyboardState keyboard = Keyboard.GetState();
if (keyboard.IsKeyDown(Keys.Space) && _previousKeyboard.IsKeyUp(Keys.Space))
{
    _slimeColor = _slimeColor == Color.White ? Color.LightGreen : Color.White;
}
_previousKeyboard = keyboard;

// Dans Draw :
_slime.Color = _slimeColor;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Deadzone configurable',
      level: 'Défi',
      prompt:
        'Écris une méthode qui prend un Vector2 de stick et un seuil, et retourne un vecteur normalisé ou Vector2.Zero si le stick est sous le seuil.',
      hint: 'Compare LengthSquared() au seuil au carré pour éviter une racine carrée.',
      solution: `public static Vector2 ApplyDeadzone(Vector2 stick, float deadzone)
{
    if (stick.LengthSquared() < deadzone * deadzone)
    {
        return Vector2.Zero;
    }

    stick.Normalize();
    return stick;
}`,
      solutionLang: 'csharp',
    },
  ],
  sources: [
    {
      label: 'Chapitre 10 officiel — Handling Input',
      url: 'https://docs.monogame.net/articles/tutorials/building_2d_games/10_handling_input/index.html',
    },
    {
      label: 'Référence KeyboardState',
      url: 'https://docs.monogame.net/api/Microsoft.Xna.Framework.Input.KeyboardState.html',
    },
  ],
};

export default lesson;
