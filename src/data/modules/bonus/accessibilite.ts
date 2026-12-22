import type { Lesson } from '../../types';

const lesson: Lesson = {
  slug: 'accessibilite',
  chapter: 25,
  module: 'bonus',
  bonus: true,
  title: 'Accessibilité et options',
  navTitle: 'Accessibilité et options',
  description:
    'Rends ton jeu jouable par le plus grand nombre : contrôles remappables, réduction des effets, interface lisible, sous-titres et options sauvegardées.',
  duration: 30,
  objectives: [
    'Proposer plusieurs moyens de jouer et remapper les contrôles',
    'Réduire les effets visuels et respecter le confort du joueur',
    'Concevoir une interface lisible et compréhensible',
    'Appliquer et sauvegarder les options du joueur',
  ],
  blocks: [
    {
      t: 'p',
      html: 'L’accessibilité n’est pas un mode réservé à quelques joueurs : c’est un ensemble de bons choix par défaut qui rendent ton jeu plus agréable pour tout le monde. Un joueur sur un clavier AZERTY, un joueur manette, un joueur sensible aux flashs ou un joueur malvoyant doivent pouvoir profiter de Dungeon Slime.',
    },
    { t: 'h2', text: 'Des contrôles souples' },
    {
      t: 'list',
      items: [
        'Supporte le clavier, la souris et la manette quand c’est possible.',
        'Permets de <strong>remapper</strong> les actions : les claviers AZERTY, QWERTY et les habitudes varient.',
        'Affiche les contrôles dans un écran dédié, accessible depuis le menu pause.',
        'Évite les actions qui demandent de marteler une touche ou de réagir en moins d’une seconde.',
        'Mets le jeu en pause quand la fenêtre perd le focus.',
      ],
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameSettings.cs — actions remappables',
      code: `using System.Collections.Generic;
using Microsoft.Xna.Framework.Input;

namespace DungeonSlime;

public sealed class GameSettings
{
    // Instance unique, partagée par les scènes et GameController.
    public static GameSettings Current { get; } = new();

    public Dictionary<string, Keys> Bindings { get; set; } = new()
    {
        ["MoveUp"] = Keys.Up,
        ["MoveDown"] = Keys.Down,
        ["MoveLeft"] = Keys.Left,
        ["MoveRight"] = Keys.Right,
        ["Pause"] = Keys.Escape,
    };

    public bool ReduceMotion { get; set; }
    public bool ScreenShake { get; set; } = true;
    public bool Subtitles { get; set; } = true;
}`,
    },
    {
      t: 'p',
      html: 'Le mapping des actions ne vit pas dans <code>InputManager</code> (qui lit seulement l’état brut du clavier, de la souris et des manettes), mais dans <code>GameController.cs</code>. Remplace les touches codées en dur par <code>GameSettings.Current.Bindings</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameController.cs — touches remappables',
      code: `public static bool MoveUp()
{
    Keys key = GameSettings.Current.Bindings["MoveUp"];
    return s_keyboard.WasKeyJustPressed(key) ||
           s_gamePad.WasButtonJustPressed(Buttons.DPadUp) ||
           s_gamePad.WasButtonJustPressed(Buttons.LeftThumbstickUp);
}

public static bool Pause()
{
    Keys key = GameSettings.Current.Bindings["Pause"];
    return s_keyboard.WasKeyJustPressed(key) ||
           s_gamePad.WasButtonJustPressed(Buttons.Start);
}`,
    },
    {
      t: 'p',
      html: 'Attention à <code>Core.ExitOnEscape</code> : <code>Core.Update</code> ferme le jeu quand <code>Keys.Escape</code> est pressée si cette propriété vaut <code>true</code>. Pour un remappage complet, teste la touche « Pause » dans <code>Core.Update</code> à la place de <code>Keys.Escape</code>, ou désactive <code>Core.ExitOnEscape</code> dans les scènes où Échap doit mettre en pause au lieu de quitter.',
    },
    { t: 'h2', text: 'Effets et mouvement' },
    {
      t: 'p',
      html: 'Les secousses d’écran, les flashs, le défilement rapide et les particules peuvent gêner, voire provoquer un malaise. Propose une option <strong>« réduire les effets »</strong> qui coupe ou atténue ces éléments, et une option distincte pour les secousses d’écran.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — secousse conditionnelle (optionnel)',
      code: `// Champs à ajouter dans GameScene (si ce n’est pas déjà fait).
private readonly GameSettings _settings = GameSettings.Current;
private float _shakeTime;
private float _shakeStrength;

private void ShakeScreen(float strength)
{
    if (!_settings.ScreenShake || _settings.ReduceMotion)
    {
        return;
    }

    _shakeStrength = strength;
    _shakeTime = 0.25f;
}

// Dans Update(GameTime gameTime)
if (_shakeTime > 0f)
{
    _shakeTime -= (float)gameTime.ElapsedGameTime.TotalSeconds;
}

// Dans Draw(GameTime gameTime), remplace le Begin existant par celui-ci :
Vector2 shake = Vector2.Zero;
if (_shakeTime > 0f && _shakeStrength > 0f)
{
    shake = new Vector2(
        (float)(Random.Shared.NextDouble() * 2 - 1),
        (float)(Random.Shared.NextDouble() * 2 - 1)) * _shakeStrength;
}

Core.SpriteBatch.Begin(
    samplerState: SamplerState.PointClamp,
    transformMatrix: Matrix.CreateTranslation(shake.X, shake.Y, 0f));`,
    },
    {
      t: 'p',
      html: 'Dungeon Slime n’a pas de secousse d’écran par défaut : ce bloc montre comment en ajouter une proprement, sans déplacer l’interface Gum (le décalage ne s’applique qu’au monde dessiné dans le <code>SpriteBatch</code>).',
    },
    {
      t: 'callout',
      tone: 'key',
      title: 'Jamais une seule couleur',
      html: 'Ne transmets jamais une information importante par la couleur seule : un dégât, un bonus ou un danger doit aussi avoir une forme, une icône, un texte ou un son. Pense aux joueurs daltoniens et aux écrans de mauvaise qualité.',
    },
    { t: 'h2', text: 'Une interface lisible' },
    {
      t: 'list',
      items: [
        'Contraste suffisant entre le texte et le fond ; évite le gris clair sur fond clair.',
        'Taille de texte réglable ou généreuse par défaut, police simple à lire.',
        'Focus visible au clavier et à la manette : on doit toujours savoir quel bouton est sélectionné.',
        'Ordre de tabulation logique et libellés explicites (« Reprendre la partie », pas « OK »).',
        'Pas de texte clignotant, pas de délai imposé pour lire un message.',
      ],
    },
    { t: 'h2', text: 'Sous-titres et retours' },
    {
      t: 'p',
      html: 'Si un son porte une information (une chauve-souris qui approche, un piège qui s’arme), double-le par un retour visuel ou un sous-titre. Sépare les volumes musique et effets, et propose une option pour couper les deux. Un bon retour est à la fois visuel et sonore.',
    },
    { t: 'h2', text: 'Appliquer et sauvegarder les options' },
    {
      t: 'p',
      html: 'Les options doivent être chargées au démarrage et appliquées immédiatement quand le joueur les change. Réutilise <code>SaveSystem</code> du chapitre 21. Ajoute d’abord les <code>using</code> <code>System.Collections.Generic</code> et <code>Microsoft.Xna.Framework.Input</code> en tête de <code>SaveSystem.cs</code>, puis les champs manquants à <code>SaveData</code> (<code>Subtitles</code> existe déjà) :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Options — application et sauvegarde',
      code: `// Dans SaveSystem.cs — using manquants en tête de fichier :
// using System.Collections.Generic;
// using Microsoft.Xna.Framework.Input;

// Dans SaveData (chapitre 21) : Subtitles existe déjà.
public bool ReduceMotion { get; set; }
public bool ScreenShake { get; set; } = true;
public Dictionary<string, Keys> Bindings { get; set; } = new();

// Dans TitleScene : un seul SaveData partagé et le raccourci vers les réglages.
private readonly GameSettings _settings = GameSettings.Current;
private SaveData _save;

public override void LoadContent()
{
    // ... le chargement existant (polices, fond) ...
    _save = SaveSystem.Load();
    Core.Audio.SongVolume = _save.MusicVolume;
    Core.Audio.SoundEffectVolume = _save.SoundVolume;
    _settings.ReduceMotion = _save.ReduceMotion;
    _settings.ScreenShake = _save.ScreenShake;
    _settings.Subtitles = _save.Subtitles;
    if (_save.Bindings.Count > 0)
    {
        _settings.Bindings = _save.Bindings;
    }
}

private void PersistSettings()
{
    _save.MusicVolume = Core.Audio.SongVolume;
    _save.SoundVolume = Core.Audio.SoundEffectVolume;
    _save.ReduceMotion = _settings.ReduceMotion;
    _save.ScreenShake = _settings.ScreenShake;
    _save.Subtitles = _settings.Subtitles;
    _save.Bindings = new Dictionary<string, Keys>(_settings.Bindings);
    SaveSystem.Save(_save);
}

// Quand un slider change (ValueChangeCompleted) :
musicSlider.ValueChangeCompleted += (_, _) =>
{
    Core.Audio.SongVolume = (float)musicSlider.Value;
    PersistSettings();
};`,
    },
    {
      t: 'p',
      html: 'Charge la sauvegarde une seule fois et partage la même instance <code>_save</code> entre les scènes (ou recharge juste avant chaque <code>Save</code>) : sinon, une scène qui sauvegarde une ancienne copie peut écraser les options modifiées ailleurs. Dans chaque scène qui lit les options, déclare le raccourci <code>private readonly GameSettings _settings = GameSettings.Current;</code>.',
    },
    {
      t: 'callout',
      tone: 'tip',
      title: 'Teste tes options',
      html: 'Joue une partie complète avec chaque option activée : réduction des effets, sous-titres, remappage, volume à zéro. C’est le meilleur moyen de repérer un effet oublié ou un texte illisible.',
    },
    {
      t: 'p',
      html: 'Tu as maintenant toutes les briques pour transformer Dungeon Slime en jeu terminé, testé, publiable et accessible. La suite t’appartient : reprends la fiche de révision pour consolider, puis lance-toi sur ton propre jeu.',
    },
  ],
  quiz: [
    {
      question: 'Pourquoi ne faut-il pas transmettre une information uniquement par la couleur ?',
      options: [
        'Parce que les écrans ne savent pas afficher toutes les couleurs',
        'Parce que certains joueurs ne distinguent pas certaines couleurs',
        'Parce que MonoGame limite le nombre de couleurs',
        'Parce que cela ralentit le jeu',
      ],
      correct: 1,
      explanation:
        'Environ un homme sur douze distingue mal certaines couleurs. Ajoute toujours une forme, une icône, un texte ou un son.',
    },
    {
      question: 'À quoi sert l’option « réduire les effets » ?',
      options: [
        'À baisser la résolution de la fenêtre',
        'À couper ou atténuer secousses, flashs et mouvements pour le confort du joueur',
        'À désactiver le son',
        'À supprimer les quiz',
      ],
      correct: 1,
      explanation:
        'Cette option limite les effets visuels qui peuvent gêner ou provoquer un malaise, sans changer les règles du jeu.',
    },
    {
      question: 'Pourquoi proposer le remappage des touches ?',
      options: [
        'Pour compliquer le menu d’options',
        'Pour s’adapter aux claviers, aux habitudes et aux besoins moteurs de chaque joueur',
        'Parce que MonoGame l’impose',
        'Pour supprimer la manette',
      ],
      correct: 1,
      explanation:
        'Les claviers varient (AZERTY, QWERTY) et tous les joueurs n’ont pas les mêmes mains ni les mêmes habitudes.',
    },
    {
      question: 'Quand faut-il sauvegarder les options du joueur ?',
      options: [
        'À chaque image',
        'Uniquement à la fermeture du jeu',
        'Quand elles changent, puis les recharger au démarrage',
        'Jamais : les options restent en mémoire',
      ],
      correct: 2,
      explanation:
        'On applique et on sauvegarde au changement (par exemple ValueChangeCompleted), puis on recharge au démarrage pour que le choix soit conservé.',
    },
  ],
  exercises: [
    {
      title: 'Réduire les animations',
      level: 'Facile',
      prompt:
        'Ajoute une option <code>ReduceMotion</code> qui arrête le défilement du fond de l’écran-titre. Si ton jeu ajoute des particules, ne les mets pas à jour et ne les dessine pas quand elle est active.',
      hint: 'Dans <code>TitleScene.Update</code>, le défilement est calculé avec <code>_scrollSpeed</code> et <code>_backgroundOffset</code> (un <code>Vector2</code>). Mets la vitesse à zéro quand l’option est active.',
      solution: `// Dans TitleScene : champ
private readonly GameSettings _settings = GameSettings.Current;

// Dans TitleScene.Update(GameTime gameTime)
float scrollSpeed = _settings.ReduceMotion ? 0f : _scrollSpeed;
float offset = scrollSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;
_backgroundOffset.X -= offset;
_backgroundOffset.Y -= offset;

// Si tu ajoutes des particules dans GameScene :
// ne les mets à jour et ne les dessine que si !_settings.ReduceMotion.`,
      solutionLang: 'csharp',
    },
    {
      title: 'Remapper une action',
      level: 'Intermédiaire',
      prompt:
        'Dans l’écran d’options, ajoute un bouton « Modifier » pour l’action <code>Pause</code>. Quand on clique, capture la prochaine nouvelle touche pressée, mets à jour <code>Bindings["Pause"]</code>, puis sauvegarde. Échap annule la capture.',
      hint: 'Utilise un booléen <code>_waitingForKey</code>, l’état clavier précédent et <code>GetPressedKeys()</code> dans <code>TitleScene.Update</code>. Ajoute <code>using Microsoft.Xna.Framework.Input;</code> et <code>using System.Collections.Generic;</code> dans TitleScene.',
      solution: `// Dans TitleScene : champs (en plus de _save et _settings vus plus haut)
private bool _waitingForKey;
private KeyboardState _previousKeyboard;

private void OnRebindPauseClicked(object sender, EventArgs e)
{
    _waitingForKey = true;
    _previousKeyboard = Keyboard.GetState();
    Core.ExitOnEscape = false; // Échap ne doit pas fermer le jeu pendant la capture.
}

protected override void Update(GameTime gameTime)
{
    if (_waitingForKey)
    {
        KeyboardState current = Keyboard.GetState();
        foreach (Keys key in current.GetPressedKeys())
        {
            // Ignore les touches déjà maintenues (celle qui vient de valider le bouton)
            // et les modificateurs.
            if (_previousKeyboard.IsKeyDown(key) || IsModifier(key))
            {
                continue;
            }

            if (key == Keys.Escape)
            {
                // Échap annule la capture sans changer le binding.
                _waitingForKey = false;
                Core.ExitOnEscape = true;
                break;
            }

            _settings.Bindings["Pause"] = key;
            _save.Bindings = new Dictionary<string, Keys>(_settings.Bindings);
            SaveSystem.Save(_save);
            _waitingForKey = false;
            Core.ExitOnEscape = true;
            break;
        }

        _previousKeyboard = current;
    }

    // ... le reste de TitleScene.Update (défilement du fond, Gum.GumService.Default.Update).
}

private static bool IsModifier(Keys key) =>
    key is Keys.LeftShift or Keys.RightShift or Keys.LeftControl or Keys.RightControl
        or Keys.LeftAlt or Keys.RightAlt;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Audit d’accessibilité',
      level: 'Défi',
      prompt:
        'Passe Dungeon Slime en revue et liste cinq améliorations concrètes : une pour les contrôles, une pour le mouvement, une pour la lisibilité, une pour le son et une pour la sauvegarde des options.',
      hint: 'Appuie-toi sur les listes du chapitre et sur les recommandations des Game Accessibility Guidelines.',
      solution: `1. Contrôles : écran de remappage clavier + affichage des contrôles dans le menu pause.
2. Mouvement : option « réduire les effets » qui coupe secousses et particules.
3. Lisibilité : taille de texte réglable et contraste renforcé sur les panneaux Gum.
4. Son : sous-titres pour les sons importants + volumes musique/effets séparés.
5. Options : sauvegarde immédiate au changement et rechargement au démarrage.`,
    },
  ],
  sources: [
    {
      label: 'Game Accessibility Guidelines',
      url: 'https://gameaccessibilityguidelines.com/',
    },
    {
      label: 'Gum UI — Documentation',
      url: 'https://docs.flatredball.com/gum/code/about',
    },
    {
      label: 'MonoGame — Documentation',
      url: 'https://docs.monogame.net/',
    },
  ],
};

export default lesson;
