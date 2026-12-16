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

public sealed class GameSettings
{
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
      html: 'Dans <code>InputManager</code>, lis les touches depuis <code>Bindings</code> au lieu de coder <code>Keys.Up</code> en dur. Pour le remappage, capture la prochaine touche pressée dans l’écran d’options, remplace l’entrée du dictionnaire, puis sauvegarde.',
    },
    { t: 'h2', text: 'Effets et mouvement' },
    {
      t: 'p',
      html: 'Les secousses d’écran, les flashs, le défilement rapide et les particules peuvent gêner, voire provoquer un malaise. Propose une option <strong>« réduire les effets »</strong> qui coupe ou atténue ces éléments, et une option distincte pour les secousses d’écran.',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'GameScene.cs — secousse conditionnelle',
      code: `private void ShakeScreen(float strength)
{
    if (!_settings.ScreenShake || _settings.ReduceMotion)
    {
        return;
    }

    _shakeStrength = strength;
}`,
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
      html: 'Les options doivent être chargées au démarrage et appliquées immédiatement quand le joueur les change. Réutilise <code>SaveSystem</code> du chapitre 21 en ajoutant les champs d’options à <code>SaveData</code> :',
    },
    {
      t: 'code',
      lang: 'csharp',
      title: 'Options — application et sauvegarde',
      code: `// Dans SaveData (chapitre 21), ajoute les options :
public bool ReduceMotion { get; set; }
public bool Subtitles { get; set; } = true;
public Dictionary<string, Keys> Bindings { get; set; } = new();

// Au démarrage : charger les options avec la sauvegarde.
SaveData save = SaveSystem.Load();
Core.Audio.SongVolume = save.MusicVolume;
Core.Audio.SoundEffectVolume = save.SoundVolume;
_settings.ReduceMotion = save.ReduceMotion;
if (save.Bindings.Count > 0)
{
    _settings.Bindings = save.Bindings;
}

// Quand un slider change (ValueChangeCompleted) :
save.MusicVolume = (float)musicSlider.Value;
Core.Audio.SongVolume = save.MusicVolume;
SaveSystem.Save(save);`,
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
        'Ajoute une option <code>ReduceMotion</code> qui désactive le défilement du fond et les particules. Applique-la dans <code>Draw</code> et dans la mise à jour des particules.',
      hint: 'Teste le booléen avant de dessiner les particules et avant d’ajouter le décalage de défilement.',
      solution: `// Dans Draw
if (!_settings.ReduceMotion)
{
    _particles.Draw(Core.SpriteBatch);
}

// Dans Update
float scrollSpeed = _settings.ReduceMotion ? 0f : 20f;
_backgroundOffset += scrollSpeed * (float)gameTime.ElapsedGameTime.TotalSeconds;`,
      solutionLang: 'csharp',
    },
    {
      title: 'Remapper une action',
      level: 'Intermédiaire',
      prompt:
        'Dans l’écran d’options, ajoute un bouton « Modifier » pour l’action <code>Pause</code>. Quand on clique, capture la prochaine touche pressée, mets à jour <code>Bindings["Pause"]</code>, puis sauvegarde.',
      hint: 'Utilise un booléen <code>_waitingForKey</code> et <code>Keyboard.GetState().GetPressedKeys()</code> dans Update.',
      solution: `private bool _waitingForKey;

private void OnRebindPauseClicked(object sender, EventArgs e)
{
    _waitingForKey = true;
}

protected override void Update(GameTime gameTime)
{
    if (_waitingForKey)
    {
        Keys[] pressed = Keyboard.GetState().GetPressedKeys();
        if (pressed.Length > 0)
        {
            _settings.Bindings["Pause"] = pressed[0];
            _save.Bindings = _settings.Bindings;
            _waitingForKey = false;
            SaveSystem.Save(_save);
        }
    }

    base.Update(gameTime);
}`,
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
